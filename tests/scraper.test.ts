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

test("Chaque montant garde sa valeur et sa propre périodicité", () => {
  const prices = extractPrices("2025\n500 FCFA\n15990000 XOF\n120 €/an ou 15 €/mois\n$1,299.50\n1.299,50 €");
  assert.deepEqual(prices.map(p => [p.amount, p.currency, p.billingPeriod]), [
    [500, "FCFA", null], [15990000, "XOF", null], [120, "EUR", "annuel"],
    [15, "EUR", "mensuel"], [1299.5, "USD", null], [1299.5, "EUR", null],
  ]);
  assert.deepEqual(extractPrices("1000000001 XOF"), []);
});

test("Une offre structurée ne crée pas de formule anonyme ni de doublon du prix visible", async () => {
  const schema = ["Pro", "Équipe"].map(name => ({
    "@type": "Product", name, offers: { "@type": "Offer", price: 29, priceCurrency: "EUR" },
  }));
  pages(new Response(`<h2>Pro</h2><p>29 €/mois</p>
    <script type="application/ld+json">${JSON.stringify(schema)}</script>`));
  const r = await scrapeUrl("https://example.org/plans");
  assert.deepEqual(r.offers.map(o => [o.name, o.priceAmount, o.billingPeriod]), [
    ["Pro", 29, "mensuel"], ["Équipe", 29, null],
  ]);
  assert.equal(r.prices.length, 2);
});

test("Une ligne de taxe et les rappels HT/TTC identiques ne deviennent pas des offres", async () => {
  pages(new Response(`<h1>Un livre</h1><p>£51.77</p><table>
    <tr><th>Price (excl. tax)</th><td>£51.77</td></tr>
    <tr><th>Price (incl. tax)</th><td>£51.77</td></tr>
    <tr><th>Tax</th><td>£0.00</td></tr></table>`));
  const r = await scrapeUrl("https://example.org/book");
  assert.deepEqual(r.prices.map(p => p.amount), [51.77]);
  assert.deepEqual(r.offers.map(o => o.name), ["Un livre"]);
  assert.match(r.cleanedText, /Tax/);
});

test("Les prix courts et les anciens prix barrés en ligne sont distingués", async () => {
  pages(new Response('<h2>Pro</h2><span style="text-decoration: line-through">9 €</span> <b>5 €</b>'));
  const r = await scrapeUrl("https://example.org/promo");
  assert.deepEqual(r.prices.map(p => p.amount), [5]);
});

test("Une réponse binaire, HTTP 500 ou trop lourde ne produit aucune offre", async () => {
  pages(new Response("Tarif 10 €", { headers: { "Content-Type": "application/pdf" } }),
    new Response("Tarif 10 €", { status: 500 }), new Response("x".repeat(2_500_001)));
  for (let i = 0; i < 3; i++) {
    const r = await scrapeUrl("https://example.org/pricing");
    assert.equal(r.status, "error");
    assert.deepEqual(r.offers, []);
    assert.deepEqual(r.prices, []);
  }
});

test("Les suggestions variables d’une fiche Chariow ne créent pas d’alerte tarifaire", async () => {
  const page = (suggestion: string) => new Response(`
    <script type="application/ld+json">{"@type":"Product","name":"Livre","offers":{"price":3500,"priceCurrency":"XOF"}}</script>
    <div><h1>Livre</h1>${suggestion}<span>3 500 F CFA</span></div>`);
  pages(page(""), page(`<div><div>Autres produits qui pourraient vous intéresser</div>
    <a href="/prd_autre"><span>5 000 F CFA</span></a></div>`));
  const first = await scrapeUrl("https://example.mychariow.shop/prd_livre");
  const second = await scrapeUrl(first.url);
  assert.equal(first.contentHash, second.contentHash);
  assert.deepEqual(second.prices.map(p => p.amount), [3500]);
});
