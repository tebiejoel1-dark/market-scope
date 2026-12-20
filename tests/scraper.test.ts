import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import dns from "node:dns/promises";
import { cleanHtmlText, extractPrices, scrapeUrl, validateScrapeUrl } from "../lib/scraper";

// Fixtures réservées aux tests. Aucune requête réseau et aucune écriture en base.
function pages(...responses: Response[]) {
  mock.method(dns, "lookup", async () => [{address:"93.184.216.34", family:4}]);
  return mock.method(globalThis, "fetch", async () => {
    const next = responses.shift();
    assert.ok(next, "Requête inattendue");
    return next;
  });
}
afterEach(() => mock.restoreAll());

test("Les balises, prix barrés, sélecteurs et scripts ne polluent pas le texte", () => {
  assert.equal(cleanHtmlText(`<div class="box"><h2 data-label="Prix">Abonnement</h2>
    <s>40 €</s><span>19,90 €</span> / mois<select><option>500 €</option></select>
    <script>const foo = '500 €'</script></div>`), "Abonnement\n19,90 € / mois");
  assert.equal(extractPrices("19,90 € / mois")[0].billingPeriod, "mensuel");
  assert.equal(cleanHtmlText("<span>Pro</span><span>15 €</span>"), "Pro 15 €");
  assert.equal(extractPrices("1 250 000 F CFA")[0].amount, 1250000);
});

test("Une variation JSON-LD seule modifie la capture", async () => {
  const product = (price: number) => new Response(`<title>Tarifs</title>
    <p>Consultez les offres disponibles auprès de nos partenaires.</p>
    <script type="application/ld+json">{"@type":"Product","name":"Pro","offers":{"@type":"Offer","price":${price},"priceCurrency":"EUR"}}</script>`);
  pages(product(29), product(36));
  const first = await scrapeUrl("https://example.org/pricing");
  const second = await scrapeUrl("https://example.org/pricing");
  assert.equal(first.status, "ok");
  assert.notEqual(first.contentHash, second.contentHash);
  assert.equal(second.prices[0].amount, 36);
  assert.equal(second.offers[0].name, "Pro");
});

test("Chariow privilégie le prix remisé visible sur le prix catalogue JSON-LD", async () => {
  pages(new Response(`<script type="application/ld+json">{"@type":"Product","name":"Cours","offers":{"@type":"Offer","price":"6 500 F CFA","priceCurrency":"XOF"}}</script>
    <div class="line-through">6 500 F CFA</div><div>3 500 F CFA</div>`));
  const r = await scrapeUrl("https://example.mychariow.shop/prd_test");
  assert.equal(r.status, "ok");
  assert.deepEqual(r.prices.map(p => [p.amount,p.currency]), [[3500,"XOF"]]);
  assert.equal(r.offers[0].name, "Cours");
});

test("Les offres de même prix sur une boutique restent distinctes", async () => {
  pages(new Response(["Guide","Cours"].map(name => `
    <a href="/${name}"><div>${name}</div></a>
    <a href="/${name}"><span class="line-through">18 000 F CFA</span><span>12 000 F CFA</span></a>
  `).join("")));
  const r = await scrapeUrl("https://example.mychariow.shop");
  assert.deepEqual(r.offers.map(o => [o.name, o.priceAmount]), [["Guide",12000],["Cours",12000]]);
});

test("Vidéo TikTok publique, texte, auteur et date de publication", async () => {
  const video = {id: "123", author: {uniqueId: "createur"}, desc: "Nouvelle collection", createTime: 1700000000};
  const data = {__DEFAULT_SCOPE__: {"webapp.video-detail": {itemInfo: {itemStruct: video}}}};
  pages(new Response(`<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">${JSON.stringify(data)}</script>`));
  const r = await scrapeUrl("https://www.tiktok.com/@createur/video/123");
  assert.equal(r.status, "ok");
  assert.equal(r.title, "@createur");
  assert.equal(r.metaDescription, video.desc);
  assert.equal(r.publishedAt, "2023-11-14T22:13:20.000Z");
});

test("Un profil limité à oEmbed est signalé comme partiel et ne transmet pas les paramètres partagés", async () => {
  const fetch = pages(new Response("<html></html>"), Response.json({provider_name:"TikTok",title:"Profil public"}));
  const r = await scrapeUrl("https://www.tiktok.com/@createur?tracking=private");
  assert.equal(r.status, "partial");
  assert.equal(fetch.mock.calls.length, 2);
  assert.doesNotMatch(String(fetch.mock.calls[1].arguments[0]), /tracking/);
});

test("Les blocages et pages vides ne sont pas des collectes réussies", async () => {
  pages(new Response("Interdit",{status:403}),new Response("<html><head><title>App</title></head><body></body></html>"));
  assert.equal((await scrapeUrl("https://example.org")).status, "blocked");
  assert.equal((await scrapeUrl("https://example.org")).status, "error");
});

test("Les destinations locales, y compris après redirection, restent interdites", async () => {
  assert.equal(validateScrapeUrl("https://[::ffff:127.0.0.1]/").valid, false);
  const fetch = pages(new Response("",{status:302,headers:{location:"http://127.0.0.1/"}}));
  assert.equal((await scrapeUrl("https://example.org")).status,"error");
  assert.equal(fetch.mock.calls.length,1);
});
