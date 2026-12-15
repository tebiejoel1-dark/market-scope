"use client";

import { useState, useEffect, useCallback } from "react";
import { BarChart3, ArrowRight, Download, BookmarkPlus, FolderClock } from "lucide-react";
import { useSupabase } from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardSkeleton } from "@/components/ui/page-loader";

const PRIORITY_LABELS: Record<string, string> = {
  basse: "Basse",
  moyenne: "Moyenne",
  haute: "Haute",
  critique: "Critique",
};

const changeColors: Record<string, string> = {
  hausse_prix: "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25",
  baisse_prix: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
  creation: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/25",
  stable: "text-dyvox-muted bg-dyvox-dark border-dyvox-border",
};

export default function ComparisonPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [priceHistory, setPriceHistory] = useState<any[]>([]);
  const [changes, setChanges] = useState<any[]>([]);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [savingComp, setSavingComp] = useState(false);
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setCompetitors([]);
      setOffers([]);
      setPriceHistory([]);
      setChanges([]);
      setAnalyses([]);
      setSavedComparisons([]);
      setIsLoading(false);
      return;
    }

    const [compRes, offerRes, histRes, chgRes, analysisRes, savedRes] = await Promise.all([
      supabase.from("competitors").select("*").eq("workspace_id", id).eq("is_active", true).order("name", { ascending: true }),
      supabase.from("offer_records").select("*").eq("workspace_id", id).order("last_observed_at", { ascending: false }),
      supabase.from("offer_price_history").select("*").eq("workspace_id", id).order("observed_at", { ascending: false }),
      supabase.from("change_events").select("*").eq("workspace_id", id).order("detected_at", { ascending: false }).limit(40),
      supabase
        .from("ai_analyses")
        .select("*, change_events(title, competitor_id, summary, detected_at, importance)")
        .eq("workspace_id", id)
        .order("created_at", { ascending: false })
        .limit(20),
      supabase.from("competitor_comparisons").select("*").eq("workspace_id", id).order("created_at", { ascending: false }).limit(10),
    ]);

    setCompetitors(compRes.error ? [] : compRes.data ?? []);
    setOffers(offerRes.error ? [] : offerRes.data ?? []);
    setPriceHistory(histRes.error ? [] : histRes.data ?? []);
    setChanges(chgRes.error ? [] : chgRes.data ?? []);
    setAnalyses(analysisRes.error ? [] : analysisRes.data ?? []);
    setSavedComparisons(savedRes.error ? [] : savedRes.data ?? []);
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  const toggleCompetitor = (id: string) => {
    setFeedback("");
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedCompetitors = competitors.filter((c) => selectedIds.includes(c.id));
  const selectedOffers = offers.filter((o) => selectedIds.includes(o.competitor_id));
  const selectedChanges = changes.filter((ch) => selectedIds.includes(ch.competitor_id));
  const selectedAnalyses = analyses.filter((a) =>
    selectedIds.includes(a.change_events?.competitor_id)
  );

  // Caractéristiques communes / manquantes
  const commonSectors = Array.from(
    new Set(selectedCompetitors.map((c) => c.sector).filter(Boolean))
  );
  const missingOfferCompetitors = selectedCompetitors.filter(
    (c) => !selectedOffers.some((o) => o.competitor_id === c.id)
  );

  const handleSaveComparison = async () => {
    if (!supabase || !workspaceId || selectedIds.length < 2) return;
    setSavingComp(true);
    setFeedback("");
    const { data: userRes } = await supabase.auth.getUser();
    const userId = userRes?.user?.id;
    if (!userId) {
      setSavingComp(false);
      return;
    }

    const title = `Comparatif : ${selectedCompetitors.map((c) => c.name).join(" vs ")}`;
    const { data, error } = await supabase
      .from("competitor_comparisons")
      .insert({
        workspace_id: workspaceId,
        created_by: userId,
        title,
        competitor_ids: selectedIds,
        criteria: ["offres", "prix", "secteur", "marche", "nouveautes"],
        summary_notes: `${selectedOffers.length} offre(s) comparée(s), ${selectedChanges.length} changement(s) récent(s).`,
      })
      .select()
      .single();

    if (!error && data) {
      setSavedComparisons((prev) => [data, ...prev]);
      setFeedback("Comparatif enregistré dans votre espace.");
    }
    setSavingComp(false);
  };

  const handleExportCsv = () => {
    const headers = ["Critère", ...selectedCompetitors.map((c) => c.name)];
    const rows: string[][] = [
      ["Secteur", ...selectedCompetitors.map((c) => c.sector || "—")],
      ["Marché principal", ...selectedCompetitors.map((c) => c.main_market || "—")],
      [
        "Offre principale",
        ...selectedCompetitors.map(
          (c) => selectedOffers.find((o) => o.competitor_id === c.id)?.offer_name || "Indisponible"
        ),
      ],
      [
        "Prix observé",
        ...selectedCompetitors.map((c) => {
          const o = selectedOffers.find((of) => of.competitor_id === c.id);
          return o && o.price_amount !== null ? `${o.price_amount} ${o.currency || ""}` : "Indisponible";
        }),
      ],
      [
        "Changements récents",
        ...selectedCompetitors.map(
          (c) => String(selectedChanges.filter((ch) => ch.competitor_id === c.id).length)
        ),
      ],
    ];
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "comparatif-concurrents.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement du comparateur…" cards={3} />;
  }

  if (!workspaceId) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun workspace</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Comparateur de concurrents</h1>
            <p className="text-sm text-dyvox-muted">
              Comparez produits, tarifs, positionnements, lacunes et nouveautés récentes côte à côte.
            </p>
          </div>
        </div>
        {selectedIds.length >= 2 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleSaveComparison} disabled={savingComp}>
              <BookmarkPlus className="w-4 h-4" />
              {savingComp ? "Sauvegarde…" : "Enregistrer ce comparatif"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="w-4 h-4" /> Exporter CSV
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
              <ArrowRight className="w-4 h-4" /> Réinitialiser
            </Button>
          </div>
        )}
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {feedback}
        </div>
      )}

      {savedComparisons.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <FolderClock className="w-4 h-4 text-dyvox-yellow" />
            <span className="text-xs font-mono uppercase tracking-wider text-dyvox-muted">
              Comparatifs enregistrés
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {savedComparisons.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedIds(sc.competitor_ids ?? [])}
                className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 px-3 py-1.5 text-xs font-medium text-dyvox-text hover:border-dyvox-yellow/45 transition-colors"
              >
                {sc.title}
              </button>
            ))}
          </div>
        </Card>
      )}

      {competitors.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-11 h-11 mx-auto mb-4 rounded-xl bg-dyvox-dark flex items-center justify-center text-dyvox-yellow border border-dyvox-border">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-dyvox-text">Aucun concurrent</h3>
          <p className="text-sm text-dyvox-muted mt-1">
            Ajoutez des concurrents depuis la page &quot;Concurrents&quot; pour commencer à les comparer.
          </p>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Sélectionner les concurrents à comparer</CardTitle>
              <CardDescription>
                Choisissez deux concurrents ou plus pour afficher le comparatif côte à côte.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {competitors.map((c) => {
                const isSelected = selectedIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCompetitor(c.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      isSelected
                        ? "border-dyvox-yellow bg-dyvox-yellow/10 ring-1 ring-dyvox-yellow/35"
                        : "border-dyvox-border bg-dyvox-dark hover:border-dyvox-yellow/35"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-8 h-8 rounded-xl bg-dyvox-panel flex items-center justify-center text-dyvox-yellow font-bold border border-dyvox-border">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-dyvox-brand text-dyvox-ink flex items-center justify-center text-xs font-bold">
                          ✓
                        </span>
                      )}
                    </div>
                    <h4 className="font-semibold text-dyvox-text truncate">{c.name}</h4>
                    <p className="text-xs text-dyvox-muted mt-0.5 truncate">
                      {c.sector || "—"} • {PRIORITY_LABELS[c.priority] || c.priority}
                    </p>
                    {(c.groups ?? []).length > 0 && (
                      <p className="text-xs text-dyvox-yellow mt-1 truncate">{c.groups.join(", ")}</p>
                    )}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {selectedIds.length < 2 ? (
            <Card className="p-10 text-center">
              <p className="text-sm text-dyvox-muted">
                Sélectionnez au moins deux concurrents pour afficher le comparatif.
              </p>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Synthèse points communs / écarts / informations manquantes */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="p-5 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-dyvox-yellow">Secteurs &amp; Positionnement</p>
                  <p className="text-sm font-semibold text-dyvox-text">
                    {commonSectors.length === 1
                      ? `Même secteur : ${commonSectors[0]}`
                      : commonSectors.length > 1
                      ? `${commonSectors.length} positionnements (${commonSectors.join(", ")})`
                      : "Secteurs non renseignés"}
                  </p>
                  <p className="text-xs text-dyvox-muted">
                    {selectedCompetitors.length} acteurs sélectionnés pour comparaison directe.
                  </p>
                </Card>
                <Card className="p-5 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-500">Nouveautés récentes</p>
                  <p className="text-sm font-semibold text-dyvox-text">
                    {selectedChanges.length} évolution(s) détectée(s)
                  </p>
                  <p className="text-xs text-dyvox-muted">
                    {selectedChanges[0] ? `Dernière : ${selectedChanges[0].title}` : "Aucun changement relevé"}
                  </p>
                </Card>
                <Card className="p-5 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-amber-500">Informations manquantes</p>
                  <p className="text-sm font-semibold text-dyvox-text">
                    {missingOfferCompetitors.length === 0
                      ? "Couverture tarifaire complète"
                      : `${missingOfferCompetitors.length} acteur(s) sans offre collectée`}
                  </p>
                  <p className="text-xs text-dyvox-muted">
                    {missingOfferCompetitors.length > 0
                      ? `Manquant : ${missingOfferCompetitors.map((c) => c.name).join(", ")}`
                      : "Toutes les entités disposent d'au moins une offre observée."}
                  </p>
                </Card>
              </div>

              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>Positionnement, produits, offres et tarifs</CardTitle>
                  <CardDescription>Comparatif multi-critères côte à côte.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-dyvox-dark/40">
                        <tr className="border-b border-dyvox-border">
                          <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Critère</th>
                          {selectedCompetitors.map((c) => (
                            <th key={c.id} className="px-5 py-3 text-center font-semibold text-dyvox-text border-l border-dyvox-border">
                              {c.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dyvox-border">
                        {[
                          { key: "sector", label: "Secteur" },
                          { key: "main_market", label: "Marché couvert" },
                          { key: "products_to_watch", label: "Produits surveillés" },
                          { key: "offer_name", label: "Offre principale" },
                          { key: "price_amount", label: "Prix affiché" },
                          { key: "billing_period", label: "Période" },
                          { key: "features", label: "Fonctionnalités" },
                          { key: "promotion_text", label: "Promotion" },
                          { key: "recent_changes", label: "Dernier changement" },
                        ].map((row) => (
                          <tr key={row.key} className="hover:bg-dyvox-panelHover/60 transition-colors">
                            <td className="px-5 py-3.5 font-medium text-dyvox-text w-48">{row.label}</td>
                            {selectedCompetitors.map((c) => {
                              const latest = selectedOffers.find((o) => o.competitor_id === c.id);
                              const lastChg = selectedChanges.find((ch) => ch.competitor_id === c.id);
                              let value = "Non disponible";
                              let colorClass = "text-dyvox-muted";

                              if (row.key === "sector") {
                                value = c.sector || "Non renseigné";
                              } else if (row.key === "main_market") {
                                value = c.main_market || "Non renseigné";
                              } else if (row.key === "products_to_watch") {
                                value = (c.products_to_watch ?? []).join(", ") || "—";
                              } else if (row.key === "recent_changes") {
                                value = lastChg ? lastChg.title : "Aucun changement détecté";
                                if (lastChg) colorClass = "text-dyvox-text text-xs";
                              } else if (latest) {
                                if (row.key === "price_amount") {
                                  value = latest.price_amount !== null ? `${latest.price_amount} ${latest.currency || ""}` : "Non confirmé";
                                  colorClass = "text-dyvox-text font-mono font-semibold";
                                } else if (row.key === "billing_period") {
                                  value = latest.billing_period || "—";
                                } else if (row.key === "features") {
                                  value = latest.features && latest.features.length > 0 ? latest.features.join(" • ") : "—";
                                } else if (row.key === "promotion_text") {
                                  value = latest.promotion_text || "—";
                                } else {
                                  value = latest.offer_name || "—";
                                  colorClass = "text-dyvox-text font-medium";
                                }
                              }

                              return (
                                <td key={`${c.id}-${row.key}`} className={`px-5 py-3.5 text-center border-l border-dyvox-border ${colorClass}`}>
                                  {value}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>Évolution des prix</CardTitle>
                  <CardDescription>Hausses et baisses enregistrées dans l&apos;historique tarifaire.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-dyvox-dark/40">
                        <tr className="border-b border-dyvox-border">
                          <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Concurrent</th>
                          <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Offre</th>
                          <th className="px-5 py-3 text-center font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Variation</th>
                          <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Observé le</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dyvox-border">
                        {selectedCompetitors.map((c) => {
                          const compOffers = selectedOffers.filter((o) => o.competitor_id === c.id);
                          const offerIds = new Set(compOffers.map((o) => o.id));
                          const latestHist = priceHistory.find((h) => offerIds.has(h.offer_record_id));
                          const linkedOffer = latestHist
                            ? compOffers.find((o) => o.id === latestHist.offer_record_id)
                            : compOffers[0];
                          const changeType = latestHist?.change_type || "stable";
                          return (
                            <tr key={c.id} className="hover:bg-dyvox-panelHover/60 transition-colors">
                              <td className="px-5 py-3.5 font-semibold text-dyvox-text">{c.name}</td>
                              <td className="px-5 py-3.5 text-dyvox-text text-xs truncate max-w-[180px]">
                                {linkedOffer?.offer_name || "—"}
                              </td>
                              <td className="px-5 py-3.5 text-center">
                                <Badge
                                  variant="outline"
                                  className={changeColors[changeType] ?? changeColors.stable}
                                >
                                  {changeType === "hausse_prix"
                                    ? `Hausse (${latestHist.previous_price ?? "?"} → ${latestHist.new_price})`
                                    : changeType === "baisse_prix"
                                    ? `Baisse (${latestHist.previous_price ?? "?"} → ${latestHist.new_price})`
                                    : changeType === "creation"
                                    ? "Nouvelle offre"
                                    : "Stable"}
                                </Badge>
                              </td>
                              <td className="px-5 py-3.5 text-right font-mono text-xs text-dyvox-muted">
                                {latestHist?.observed_at
                                  ? new Date(latestHist.observed_at).toLocaleDateString("fr-FR")
                                  : linkedOffer?.last_observed_at
                                  ? new Date(linkedOffer.last_observed_at).toLocaleDateString("fr-FR")
                                  : "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Analyses IA récentes</CardTitle>
                  <CardDescription>Synthèses générées à partir des changements détectés.</CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedAnalyses.length === 0 ? (
                    <p className="text-sm text-dyvox-muted text-center py-6">
                      Aucune analyse IA disponible pour les concurrents sélectionnés.
                    </p>
                  ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                      {selectedAnalyses.map((a) => (
                        <div key={a.id} className="rounded-xl border border-dyvox-border bg-dyvox-dark/40 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-dyvox-text truncate">
                              {a.change_events?.title || "Analyse"}
                            </h4>
                            <span className="font-mono text-[11px] font-bold text-dyvox-yellow uppercase">
                              {a.change_events?.importance || "moyenne"}
                            </span>
                          </div>
                          <p className="text-xs text-dyvox-muted">{a.change_events?.summary || ""}</p>
                          {a.observed_facts && a.observed_facts.length > 0 && (
                            <div className="space-y-1">
                              <p className="font-mono text-[10px] font-bold uppercase text-dyvox-yellow">Faits observés</p>
                              {a.observed_facts.slice(0, 3).map((f: string, i: number) => (
                                <p key={i} className="text-dyvox-text text-xs leading-snug">• {f}</p>
                              ))}
                            </div>
                          )}
                          {a.recommendations && a.recommendations.length > 0 && (
                            <div className="space-y-1">
                              <p className="font-mono text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">Recommandations</p>
                              {a.recommendations.slice(0, 2).map((r: string, i: number) => (
                                <p key={i} className="text-dyvox-text text-xs leading-snug">• {r}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
