import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import dns from "node:dns/promises";
import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";
import { processMonitoredSourceScan } from "../lib/scrape-processor";

// Le client Supabase réel interroge un stockage en mémoire limité aux requêtes du collecteur.
function scenario() {
  const tables: Record<string, Record<string, any>[]> = {
    monitored_sources: [{ id: "source", workspace_id: "workspace" }],
    source_snapshots: [], change_events: [], ai_analyses: [], alerts: [],
    offer_records: [], offer_price_history: [],
  };
  let failOnce = "";
  const db = createClient("https://db.example.org", "test", {
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { transport: WebSocket as unknown as typeof globalThis.WebSocket },
    global: {
      fetch: async (input, init) => {
        const url = new URL(String(input));
        const table = url.pathname.split("/").pop()!;
        const rows = tables[table];
        const params = url.searchParams;
        const matches = rows.filter(row => Array.from(params).every(([field, value]) => {
          if (value.startsWith("eq.")) return row[field] === value.slice(3);
          if (value.startsWith("in.(")) return value.slice(4, -1).split(",").includes(row[field]);
          return true;
        }));
        if (init?.method === "GET") {
          if (table === "source_snapshots") return Response.json(matches.slice(-1));
          if (table === "change_events") {
            return Response.json(matches.map(row => ({
              ...row,
              ai_analyses: tables.ai_analyses.find(a => a.change_event_id === row.id) ?? null,
              alerts: tables.alerts.filter(a => a.change_event_id === row.id),
            })));
          }
          if (table === "offer_records") {
            return Response.json(matches.map(row => ({
              ...row,
              offer_price_history: tables.offer_price_history.filter(h => h.offer_record_id === row.id).slice(-1),
            })));
          }
          throw new Error("Lecture imprévue");
        }
        if (failOnce === table) {
          failOnce = "";
          return Response.json({ message: "Écriture refusée" }, { status: 400 });
        }
        const body = JSON.parse(String(init?.body));
        if (init?.method === "PATCH") {
          for (const row of matches) Object.assign(row, body);
        } else {
          assert.equal(init?.method, "POST");
          for (const row of [body].flat()) {
            const current = row.id && rows.find(r => r.id === row.id);
            if (current) Object.assign(current, row);
            else rows.push(row);
          }
        }
        return new Response(null, { status: 204 });
      },
    },
  });
  let html = "";
  mock.method(dns, "lookup", async () => [{ address: "93.184.216.34", family: 4 }]);
  const fetch = mock.method(globalThis, "fetch", async () => new Response(html, { status: html ? 200 : 403 }));
  function scan(content: string, id = "source") {
    html = content;
    return processMonitoredSourceScan(db, "workspace", {
      id, competitor_id: "competitor", url: "https://example.org/" + id, page_type: "tarifs",
    });
  }
  return { scan, tables, fetch, fail: (table: string) => { failOnce = table; } };
}

afterEach(() => mock.restoreAll());

test("Capture, relecture, blocage, hausse puis retour au tarif initial", async () => {
  const { scan, tables } = scenario();
  const initial = "<h2>Pro</h2><p>5 €</p>";
  assert.equal((await scan(initial)).change_created, true);
  assert.equal((await scan(initial)).change_created, false);
  assert.equal((await scan("")).status, "blocked");
  assert.equal((await scan(initial.replace("5", "9"))).change_created, true);
  assert.equal((await scan(initial)).change_created, true);
  assert.equal(tables.source_snapshots.length, 5);
  assert.equal(tables.change_events.length, 3);
  assert.equal(tables.ai_analyses.length, 3);
  assert.equal(tables.alerts.length, 3);
  assert.equal(tables.offer_records.length, 1);
  assert.equal(tables.change_events[1].importance, "critique");
  assert.deepEqual(tables.offer_price_history.map(h => [h.change_type, h.previous_price, h.new_price]), [
    ["creation", null, 5], ["hausse_prix", 5, 9], ["baisse_prix", 9, 5],
  ]);
});

test("Les offres homonymes restent distinctes par source et par périodicité", async () => {
  const { scan, tables } = scenario();
  const html = "<p>Pro 120 €/an</p><p>Pro 15 €/mois</p>";
  await scan(html);
  await scan("<p>Pro 20 €/mois</p>", "autre");
  await scan(html.replace("15", "17"));
  assert.deepEqual(tables.offer_records.map(o => [o.monitored_source_id, o.billing_period, o.price_amount]), [
    ["source", "annuel", 120], ["source", "mensuel", 17], ["autre", "mensuel", 20],
  ]);
  assert.equal(tables.offer_price_history.length, 4);
});

test("Deux demandes simultanées pour une source partagent une seule lecture", async () => {
  const { scan, tables, fetch } = scenario();
  await Promise.all([scan("Pro 29 €"), scan("Pro 29 €")]);
  assert.equal(fetch.mock.calls.length, 1);
  assert.equal(tables.source_snapshots.length, 1);
  assert.equal(tables.change_events.length, 1);
});

for (const table of ["source_snapshots", "change_events", "ai_analyses", "alerts", "offer_records", "offer_price_history"]) {
  test("Échec signalé puis reprise sans doublon après erreur sur " + table, async () => {
    const { scan, fail, tables } = scenario();
    fail(table);
    assert.equal((await scan("Pro 29 €")).status, "error");
    assert.equal(tables.monitored_sources[0].status, "error");
    assert(!tables.source_snapshots.some(s => s.collection_status === "ok"));
    assert.equal((await scan("Pro 29 €")).status, "ok");
    assert.equal(tables.monitored_sources[0].status, "active");
    for (const name of ["change_events", "ai_analyses", "alerts", "offer_records", "offer_price_history"]) {
      assert.equal(tables[name].length, 1, name);
    }
  });
}
