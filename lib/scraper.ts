import { load } from "cheerio/slim";
import { createHash } from "crypto";
import { lookup } from "dns/promises";
import { isIP } from "net";
import { Agent } from "undici";

export type BillingPeriod = "mensuel" | "annuel" | "hebdomadaire" | "unique";

export interface ExtractedPrice {
  amount: number;
  currency: string;
  raw: string;
  billingPeriod?: BillingPeriod | null;
}

export interface ExtractedOffer {
  name: string | null;
  price: string | null;
  priceAmount?: number | null;
  currency?: string | null;
  billingPeriod?: BillingPeriod | null;
  promotionText?: string | null;
  features?: string[];
  raw: string;
}

export interface ScrapeResult {
  url: string;
  finalUrl?: string;
  status: "ok" | "error" | "blocked" | "partial";
  title: string | null;
  metaDescription?: string | null;
  publishedAt?: string | null;
  cleanedText: string;
  contentHash: string;
  prices: ExtractedPrice[];
  offers: ExtractedOffer[];
  errorMessage: string | null;
  collectedAt: string;
}

const AMOUNT_PATTERN =
  "(?<!\\d)(?:\\d{1,3}(?:[ \\u00a0\\u202f.,]\\d{3})+|\\d+)(?:[.,]\\d{1,2})?(?!\\d)";
const CURRENCY_PATTERN =
  "(?:€|\\$|£|(?:F[\\s.]*CFA|XOF|XAF|CFA|USD|EUR|GBP|CHF|CAD|MAD|TND)\\b)";

const PRICE_REGEX = new RegExp(
  `(?:(${AMOUNT_PATTERN})\\s*(${CURRENCY_PATTERN})|(${CURRENCY_PATTERN})\\s*(${AMOUNT_PATTERN}))`,
  "gi"
);

const SINGLE_PRICE_REGEX = new RegExp(
  `(?:(${AMOUNT_PATTERN})\\s*(${CURRENCY_PATTERN})|(${CURRENCY_PATTERN})\\s*(${AMOUNT_PATTERN}))`,
  "i"
);

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  rsquo: "'",
  lsquo: "'",
  rdquo: "\u201D",
  ldquo: "\u201C",
  euro: "€",
  pound: "£",
  yen: "¥",
  copy: "©",
  reg: "®",
  trade: "™",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  laquo: "«",
  raquo: "»",
  bull: "•",
  middot: "·",
  eacute: "é",
  egrave: "è",
  ecirc: "ê",
  euml: "ë",
  agrave: "à",
  acirc: "â",
  auml: "ä",
  ccedil: "ç",
  icirc: "î",
  iuml: "ï",
  ocirc: "ô",
  ouml: "ö",
  oelig: "œ",
  ugrave: "ù",
  ucirc: "û",
  uuml: "ü",
  Eacute: "É",
  Egrave: "È",
  Ecirc: "Ê",
  Agrave: "À",
  Ccedil: "Ç",
  OElig: "Œ",
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&([a-zA-Z]+);/g, (full, name) => NAMED_ENTITIES[name] ?? full)
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    });
}

const OLD_PRICES = 's, del, strike, .line-through, [style*="text-decoration" i][style*="line-through" i]';

function visibleText($: ReturnType<typeof load>): string {
  $('[hidden][id^="S:"]').removeAttr("hidden");
  $(OLD_PRICES).remove();
  $("head, title, select, script, style, noscript, svg, template, [hidden]").remove();
  $("br, p, div, li, tr, h1, h2, h3, h4, h5, h6, section, article, header, footer, blockquote, dt, dd")
    .before("\n").after("\n");
  $("td, th").after(" · ");
  $("span + span").before(" ");
  return $.root().text()
    .replace(/[\u200B\uFEFF\x00]/g, "")
    .split("\n")
    .map(line => line.replace(/\s+/g, " ").replace(/(?:\s*·\s*)+$/, "").trim())
    .filter(Boolean)
    .join("\n");
}

export function cleanHtmlText(html: string): string {
  return visibleText(load(html));
}

function meta($: ReturnType<typeof load>, key: string) {
  return $(`meta[name="${key}"], meta[property="${key}"]`).first()
    .attr("content")?.replace(/\s+/g, " ").trim() || null;
}

interface JsonLdOffer {
  name: string | null;
  priceAmount: number | null;
  currency: string | null;
  description: string | null;
}

interface JsonLdResult {
  offers: JsonLdOffer[];
  publishedAt: string | null;
}

function collectJsonLdNodes(
  node: unknown,
  acc: Record<string, unknown>[],
  parent?: Record<string, unknown>
): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdNodes(item, acc, parent);
    return;
  }
  const record = node as Record<string, unknown>;
  // L'offre imbriquée hérite du produit sans être comptée une seconde fois.
  const entry = parent ? {
    ...record,
    "@type": record["@type"] ?? "Offer",
    name: record.name || parent.name,
    description: record.description || parent.description,
    priceCurrency: record.priceCurrency || parent.priceCurrency,
  } : record;
  acc.push(entry);
  if (Array.isArray(record["@graph"])) {
    collectJsonLdNodes(record["@graph"], acc);
  }
  if (record.offers) {
    collectJsonLdNodes(record.offers, acc, entry);
  }
}

function extractJsonLdData(html: string): JsonLdResult {
  const offers: JsonLdOffer[] = [];
  let publishedAt: string | null = null;
  const scriptRegex =
    /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

  let m: RegExpExecArray | null;
  while ((m = scriptRegex.exec(html)) !== null) {
    const rawJson = m[1]?.trim();
    if (!rawJson) continue;
    try {
      const parsed = JSON.parse(rawJson);
      const nodes: Record<string, unknown>[] = [];
      collectJsonLdNodes(parsed, nodes);

      for (const node of nodes) {
        if (!publishedAt) {
          const candidate =
            typeof node.datePublished === "string"
              ? node.datePublished
              : typeof node.dateModified === "string"
              ? node.dateModified
              : null;
          if (candidate) {
            publishedAt = normalizeValidDate(candidate);
          }
        }

        const typeVal = Array.isArray(node["@type"])
          ? node["@type"].join(" ")
          : String(node["@type"] || "");

        if (/Offer|AggregateOffer|Product|SoftwareApplication|Service/i.test(typeVal)) {
          const nodeName =
            typeof node.name === "string" && node.name.trim()
              ? node.name.trim().slice(0, 80)
              : null;
          const nodeDesc =
            typeof node.description === "string" && node.description.trim()
              ? node.description.trim().slice(0, 200)
              : null;

          const rawPrice = node.price ?? node.lowPrice;
          const priceAmount =
            typeof rawPrice === "number" || typeof rawPrice === "string"
              ? parseAmount(String(rawPrice))
              : null;
          const currency =
            typeof node.priceCurrency === "string" && node.priceCurrency.trim()
              ? normalizeCurrency(node.priceCurrency)
              : null;

          if (priceAmount !== null) {
            offers.push({
              name: nodeName,
              priceAmount,
              currency,
              description: nodeDesc,
            });
          }
        }
      }
    } catch {
      // Ignorer un bloc JSON-LD invalide
    }
  }

  return { offers, publishedAt };
}

function normalizeValidDate(raw: string): string | null {
  const ts = Date.parse(raw.trim());
  if (Number.isNaN(ts)) return null;
  const minTs = Date.UTC(2000, 0, 1);
  const maxTs = Date.now() + 2 * 86400000;
  if (ts < minTs || ts > maxTs) return null;
  return new Date(ts).toISOString();
}

function extractPublishedAt($: ReturnType<typeof load>, jsonLdDate: string | null): string | null {
  if (jsonLdDate) return jsonLdDate;

  const metaCandidates = [
    meta($, "article:published_time"),
    meta($, "pubdate"),
    meta($, "publishdate"),
    meta($, "date"),
    meta($, "og:updated_time"),
  ];
  for (const c of metaCandidates) {
    if (c) {
      const normalized = normalizeValidDate(c);
      if (normalized) return normalized;
    }
  }

  const date = $("time[datetime]").first().attr("datetime");
  return date ? normalizeValidDate(date) : null;
}

export function normalizeCurrency(rawCur: string): string {
  const upper = rawCur.trim().toUpperCase();
  if (upper === "€") return "EUR";
  if (upper === "$") return "USD";
  if (upper === "£") return "GBP";
  if (upper === "CFA" || /^F[\s.]*CFA$/.test(upper)) return "FCFA";
  return upper;
}

/**
 * Parse un montant textuel en nombre en gérant séparateurs de milliers et décimales (FR/EN).
 */
export function parseAmount(raw: string): number | null {
  let s = raw.trim().replace(/^(?:[A-Z]{3}|[€$£])\s*|\s*(?:F[\s.]*CFA|[A-Z]{3}|[€$£])$/gi, "")
    .replace(/\s/g, "");
  if (!s) return null;

  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");

  if (lastDot > lastComma && lastComma !== -1) {
    // Les deux présents, "." en dernier => format EN (ex: 1,299.50)
    s = s.replace(/,/g, "");
  } else if (lastComma > lastDot && lastDot !== -1) {
    // Les deux présents, "," en dernier => format FR (ex: 1.299,50)
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (lastDot !== -1) {
    // Uniquement "." : ex. 1.299 (milliers) vs 29.99 (décimal)
    if (/^\d{1,3}(?:\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, "");
    }
  } else if (lastComma !== -1) {
    // Uniquement "," : ex. 1,299 (milliers EN) vs 19,99 (décimal FR)
    if (/^\d{1,3}(?:,\d{3})+$/.test(s)) {
      s = s.replace(/,/g, "");
    } else {
      s = s.replace(",", ".");
    }
  }

  if (!/^\d+(?:\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000_000) return null;
  return Math.round(n * 100) / 100;
}

export function detectBillingPeriod(text: string): BillingPeriod | null {
  if (
    /(?:\/\s*|\b(?:par|per)\s+)(?:mois|mo|month)\b|\bmensuel(?:le|s)?\b|\bmonthly\b/i.test(
      text
    )
  ) {
    return "mensuel";
  }
  if (
    /(?:\/\s*|\b(?:par|per)\s+)(?:an|ann[ée]e|yr|year)\b|\bannuel(?:le|s)?\b|\byearly\b|\bannually\b/i.test(
      text
    )
  ) {
    return "annuel";
  }
  if (
    /(?:\/\s*|\b(?:par|per)\s+)(?:semaine|wk|week)\b|\bhebdomadaire\b|\bweekly\b/i.test(
      text
    )
  ) {
    return "hebdomadaire";
  }
  if (/\b(?:paiement\s+unique|one[- ]time|[àa]\s+vie|lifetime)\b/i.test(text)) {
    return "unique";
  }
  return null;
}

export function extractPromoText(text: string): string | null {
  const promoPatterns = [
    /-\s*\d{1,2}\s*%(?:\s+(?:de\s+)?(?:r[ée]duction|remise|sur\s+l'ann[ée]e|off|annuel))?/i,
    /\d{1,2}\s*%\s+(?:de\s+)?(?:r[ée]duction|remise|discount|off)\b/i,
    /\bessai\s+gratuit(?:\s+(?:de\s+)?\d+\s+jours?)?/i,
    /\bfree\s+trial(?:\s+\d+\s+days?)?/i,
    /\b\d+\s+mois\s+offerts?\b/i,
    /\boffre\s+de\s+lancement\b/i,
    /\bpromotion\s+en\s+cours\b/i,
  ];
  for (const pat of promoPatterns) {
    const match = text.match(pat);
    if (match?.[0]) {
      return match[0].trim().slice(0, 80);
    }
  }
  return null;
}

// Conserver les taxes dans la capture sans en faire des prix de vente.
const TAX_LINE = /^(?:tax(?:es)?|tva|vat|sales tax)\s*(?:[·:–-]\s*)?(?=[\d€£$])/i;
const TAX_PRICE_LABEL = /^(?:price|prix)\s*\(?(?:(?:incl|excl)\.?\s*tax|ht|ttc)\)?\s*[·:–-]?$/i;

function priceLines(text: string) {
  return text.split(/\n+/).map(l => l.trim()).filter(l => l && !TAX_LINE.test(l));
}

function pricesOnLine(line: string, nextLine = "") {
  const matches = Array.from(line.matchAll(PRICE_REGEX));
  const prices: (ExtractedPrice & { index: number })[] = [];
  for (const [i, match] of matches.entries()) {
    const amount = parseAmount(match[1] || match[4]);
    if (amount === null) continue;
    const index = match.index!;
    const end = index + match[0].length;
    const suffix = line.slice(end, Math.min(end + 32, matches[i + 1]?.index ?? line.length));
    const billingPeriod = detectBillingPeriod(suffix) ||
      (matches.length === 1 ? detectBillingPeriod(line.slice(0, index)) : null) ||
      (i === matches.length - 1 && !SINGLE_PRICE_REGEX.test(nextLine) ? detectBillingPeriod(nextLine) : null);
    prices.push({ index, amount, currency: normalizeCurrency(match[2] || match[3]), raw: match[0].trim(), billingPeriod });
  }
  return prices;
}

export function extractPrices(text: string): ExtractedPrice[] {
  const prices: ExtractedPrice[] = [];
  const seen = new Set<string>();
  const lines = priceLines(text);
  for (const [i, line] of lines.entries()) {
    for (const { index, ...price } of pricesOnLine(line, lines[i + 1])) {
      const key = [price.amount, price.currency, price.billingPeriod].join("-");
      if (seen.has(key)) continue;
      seen.add(key);
      prices.push(price);
    }
  }
  return prices;
}

const NOISE_HEADING_REGEX =
  /^(?:choisir|s[ée]lectionner|commencer|d[ée]marrer|s'inscrire|acheter|voir\s+plus|en\s+savoir\s+plus|contacter|get\s+started|buy\s+now|choose\s+plan|subscribe|sign\s+up|populaire|recommand[ée]|best\s+value)$/i;

function sanitizeOfferName(candidate: string): string | null {
  const cleaned = candidate
    .replace(/^[-•·*>\s]+/, "")
    .replace(
      /\b(?:[àa]\s+partir\s+de|d[èe]s|starting\s+at|from|prix|tarif)\s*:?\s*$/i,
      ""
    )
    .replace(/[\s\-:|–—•·]+$/, "")
    .trim();

  if (!cleaned || cleaned.length < 2) return null;
  if (/^https?:\/\//i.test(cleaned)) return null;
  if (NOISE_HEADING_REGEX.test(cleaned)) return null;
  return cleaned.length > 65 ? cleaned.slice(0, 65) + "…" : cleaned;
}

export function extractOffers(
  text: string,
  jsonLdOffers: JsonLdOffer[] = []
): ExtractedOffer[] {
  const lines = priceLines(text);
  const offers: ExtractedOffer[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i];
    const nextLine = lines[i + 1] ?? "";
    const prevLine1 = lines[i - 1] ?? "";
    const prevLine2 = lines[i - 2] ?? "";
    const prices = pricesOnLine(trimmed, nextLine);
    if (!prices.length) continue;
    const priceIdx = prices[0].index;

    // 1. Déterminer le nom réel de l'offre
    let name: string | null = null;
    if (priceIdx > 0) {
      const beforePrice = trimmed.slice(0, priceIdx);
      name = sanitizeOfferName(beforePrice);
    }

    if (!name && prevLine1 && !SINGLE_PRICE_REGEX.test(prevLine1) && prevLine1.length <= 70) {
      name = sanitizeOfferName(prevLine1);
    }

    if (!name && prevLine2 && !SINGLE_PRICE_REGEX.test(prevLine2) && prevLine2.length <= 70) {
      name = sanitizeOfferName(prevLine2);
    }

    if (name && TAX_PRICE_LABEL.test(name) && offers.some(o =>
      o.priceAmount === prices[0].amount && o.currency === prices[0].currency
    )) continue;

    // 3. Promotion éventuelle autour de la formule (jamais le prix lui-même)
    const contextPromo = [prevLine1, trimmed, nextLine].filter(Boolean).join(" ");
    const promotionText = extractPromoText(contextPromo);

    // 4. Caractéristiques factuelles qui suivent (jusqu'à 5 lignes courtes sans autre prix)
    const features: string[] = [];
    for (let j = i + 1; j < Math.min(lines.length, i + 7); j++) {
      const featLine = lines[j];
      if (!featLine || SINGLE_PRICE_REGEX.test(featLine)) break;
      if (NOISE_HEADING_REGEX.test(featLine)) continue;
      if (
        featLine.length >= 4 &&
        featLine.length <= 95 &&
        !detectBillingPeriod(featLine)
      ) {
        features.push(featLine);
        if (features.length >= 5) break;
      }
    }

    for (const { raw, amount, currency, billingPeriod } of prices) {
      const label = name || `Formule ${amount} ${currency}${billingPeriod ? ` (${billingPeriod})` : ""}`;
      const key = [label.toLowerCase(), amount, currency, billingPeriod].join("::");
      if (seen.has(key)) continue;
      seen.add(key);

      offers.push({
        name: label, price: raw, priceAmount: amount, currency, billingPeriod,
        promotionText, features, raw: trimmed.slice(0, 220),
      });
    }
  }

  // Compléter avec d'éventuelles offres JSON-LD non déjà présentes
  for (const jOffer of jsonLdOffers) {
    if (jOffer.priceAmount === null) continue;
    const label = sanitizeOfferName(jOffer.name || "") || `Offre ${jOffer.priceAmount} ${jOffer.currency ?? ""}`.trim();
    const dedupKey = `${label.toLowerCase()}::${jOffer.priceAmount}::${jOffer.currency ?? ""}::`;
    const existing = offers.find(o =>
      o.priceAmount === jOffer.priceAmount && o.currency === jOffer.currency &&
      (!jOffer.name || o.name?.toLowerCase() === label.toLowerCase() || o.name?.startsWith("Formule " + o.priceAmount + " "))
    );
    if (existing && jOffer.name) existing.name = label;
    if (existing || seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    offers.push({
      name: label,
      price: `${jOffer.priceAmount} ${jOffer.currency ?? ""}`.trim(),
      priceAmount: jOffer.priceAmount,
      currency: jOffer.currency,
      billingPeriod: null,
      promotionText: null,
      features: jOffer.description ? [jOffer.description.slice(0, 95)] : [],
      raw: `${label} — ${jOffer.priceAmount} ${jOffer.currency ?? ""}`.trim(),
    });
  }

  return offers.slice(0, 20);
}

export function computeHash(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

// ── Protection SSRF : refuser les IP internes, localhost, métadonnées cloud ──
const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "[::1]",
  "::1",
  "::",
  "[::]",
  "metadata.google.internal",
  "169.254.169.254",
  "metadata",
]);

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split(".").map((n) => parseInt(n, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

export function isBlockedIp(ip: string): boolean {
  const cleaned = ip.replace(/^\[|\]$/g, "").toLowerCase();
  if (cleaned === "::1" || cleaned === "::") return true;
  if (cleaned.startsWith("::ffff:")) {
    const mapped = cleaned.slice("::ffff:".length);
    if (isIP(mapped) === 4) return isBlockedIpv4(mapped);
    const [hi, lo] = mapped.split(":").map(part => parseInt(part, 16));
    return isBlockedIpv4([hi >> 8, hi & 255, lo >> 8, lo & 255].join("."));
  }
  const version = isIP(cleaned);
  if (version === 4) return isBlockedIpv4(cleaned);
  if (version === 6) {
    if (cleaned.startsWith("fc") || cleaned.startsWith("fd")) return true;
    if (/^fe[89ab][0-9a-f]/i.test(cleaned)) return true;
  }
  return false;
}

export function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.has(lower)) return true;
  const unbracketed = lower.replace(/^\[|\]$/g, "");
  if (isIP(unbracketed) !== 0) return isBlockedIp(unbracketed);
  if (lower.endsWith(".local") || lower.endsWith(".internal")) return true;
  return false;
}

export function validateScrapeUrl(raw: string): { valid: boolean; parsed?: URL; error?: string } {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { valid: false, error: "Seuls les protocoles HTTP et HTTPS sont autorisés." };
    }
    if (parsed.username || parsed.password) {
      return { valid: false, error: "Les identifiants dans l'URL ne sont pas autorisés." };
    }
    if (isBlockedHost(parsed.hostname)) {
      return { valid: false, error: "URL cible non autorisée." };
    }
    if (parsed.port && !["80", "443", "8080", "8443"].includes(parsed.port)) {
      return { valid: false, error: "Port non autorisé." };
    }
    return { valid: true, parsed };
  } catch {
    return { valid: false, error: "URL invalide." };
  }
}

async function checkDnsSafety(hostname: string): Promise<boolean> {
  const cleanHost = hostname.replace(/^\[|\]$/g, "");
  if (isIP(cleanHost) !== 0) {
    return !isBlockedIp(cleanHost);
  }
  try {
    const records = await lookup(cleanHost, { all: true });
    for (const rec of records) {
      if (isBlockedIp(rec.address)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

function detectCharset(contentTypeHeader: string | null, bytes: Uint8Array): string {
  const headerMatch = contentTypeHeader?.match(/charset=([^;\s"']+)/i);
  if (headerMatch?.[1]) {
    return headerMatch[1].trim().toLowerCase();
  }
  const headAscii = new TextDecoder("ascii", { fatal: false }).decode(
    bytes.slice(0, Math.min(bytes.length, 2048))
  );
  const metaMatch = headAscii.match(/charset=["']?\s*([a-zA-Z0-9_-]+)/i);
  if (metaMatch?.[1]) {
    return metaMatch[1].trim().toLowerCase();
  }
  return "utf-8";
}

function normalizeWindows1252Controls(decoded: string): string {
  return decoded
    .replace(/\u0080/g, "€")
    .replace(/\u0085/g, "…")
    .replace(/[\u0091\u0092]/g, "'")
    .replace(/[\u0093\u0094]/g, '"')
    .replace(/\u0096/g, "–")
    .replace(/\u0097/g, "—");
}

function decodeHtmlBuffer(bytes: Uint8Array, contentTypeHeader: string | null): string {
  const charset = detectCharset(contentTypeHeader, bytes);
  try {
    const text = new TextDecoder(charset).decode(bytes);
    if (/^(?:iso-8859-1|latin1|windows-1252|cp1252)$/i.test(charset)) {
      return normalizeWindows1252Controls(text);
    }
    return text;
  } catch {
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  }
}

function isBotOrCaptchaBlock(httpStatus: number, html: string, cleanedText: string): boolean {
  if (httpStatus === 401 || httpStatus === 403 || httpStatus === 429 || httpStatus === 451 || httpStatus === 407) {
    return true;
  }
  const loweredHtml = html.slice(0, 12000).toLowerCase();
  const hasChallengeMarker =
    loweredHtml.includes("cf-browser-verification") ||
    loweredHtml.includes("attention required! | cloudflare") ||
    loweredHtml.includes("just a moment...") ||
    loweredHtml.includes("captcha-delivery") ||
    loweredHtml.includes("please verify you are a human") ||
    loweredHtml.includes("enable javascript and cookies to continue") ||
    loweredHtml.includes("access to this page has been denied");

  if (hasChallengeMarker && cleanedText.length < 1500) {
    return true;
  }
  return false;
}

const MAX_BODY_BYTES = 2_500_000;
const MAX_REDIRECTS = 5;
// Sur une liaison lente, laisser à chaque adresse le temps de répondre.
// Ce réglage reste propre au collecteur, sous la limite globale de 15 secondes.
const scrapeAgent = new Agent({ autoSelectFamily: true, autoSelectFamilyAttemptTimeout: 2200 });

async function fetchHtmlWithGuards(startUrl: string): Promise<{
  ok: boolean;
  finalUrl: string;
  httpStatus: number;
  contentType: string | null;
  html: string;
  blocked?: boolean;
  error?: string;
}> {
  let currentUrl = startUrl;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const urlCheck = validateScrapeUrl(currentUrl);
      if (!urlCheck.valid || !urlCheck.parsed) {
        return {
          ok: false,
          finalUrl: currentUrl,
          httpStatus: 0,
          contentType: null,
          html: "",
          error: urlCheck.error || "URL cible non autorisée.",
        };
      }

      const dnsSafe = await checkDnsSafety(urlCheck.parsed.hostname);
      if (!dnsSafe) {
        return {
          ok: false,
          finalUrl: currentUrl,
          httpStatus: 0,
          contentType: null,
          html: "",
          error: "Adresse de destination introuvable ou non autorisée.",
        };
      }

      const options: RequestInit & { dispatcher: Agent } = {
        dispatcher: scrapeAgent,
        cache: "no-store",
        signal: controller.signal,
        redirect: "manual",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; MarketScopeMonitor/1.0; +https://codorah.com/fr)",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
          "Cache-Control": "no-cache",
        },
      };
      const response = await fetch(currentUrl, options);

      if (response.status >= 300 && response.status < 400) {
        await response.body?.cancel();
        const location = response.headers.get("location");
        if (!location) {
          return {
            ok: false,
            finalUrl: currentUrl,
            httpStatus: response.status,
            contentType: response.headers.get("content-type"),
            html: "",
            error: `Redirection HTTP ${response.status} invalide.`,
          };
        }
        currentUrl = new URL(location, currentUrl).toString();
        continue;
      }

      const contentType = response.headers.get("content-type");
      if (
        contentType &&
        !/(?:text\/|html|xhtml|xml|json)/i.test(contentType)
      ) {
        await response.body?.cancel();
        return {
          ok: false,
          finalUrl: currentUrl,
          httpStatus: response.status,
          contentType,
          html: "",
          error: `Format non pris en charge (${contentType.split(";")[0].trim()}).`,
        };
      }

      const reader = response.body?.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;
      while (reader) {
        const {done, value} = await reader.read();
        if (done) break;
        if (size + value.length > MAX_BODY_BYTES) {
          await reader.cancel();
          return { ok: false, finalUrl: currentUrl, httpStatus: response.status, contentType,
            html: "", error: "Page trop volumineuse pour une collecte fiable (limite de 2,5 Mo)." };
        }
        chunks.push(value);
        size += value.length;
      }
      const html = decodeHtmlBuffer(Buffer.concat(chunks), contentType);

      return {
        ok: response.ok,
        finalUrl: currentUrl,
        httpStatus: response.status,
        contentType,
        html,
      };
    }

    return {
      ok: false,
      finalUrl: currentUrl,
      httpStatus: 0,
      contentType: null,
      html: "",
      error: "Trop de redirections consécutives.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

// Les boutiques affichent le tarif remisé à côté du tarif barré.
// Le JSON-LD peut encore contenir le prix avant remise.
function chariowOffers($: ReturnType<typeof load>, structured: JsonLdOffer[]): ExtractedOffer[] {
  const offers: ExtractedOffer[] = [];
  const productName = structured.find(o => o.name)?.name;
  const activePrice = (text: string, name: string, promo?: string) => {
    const p = extractPrices(text)[0];
    if (!p || !name) return;
    const currency = p.currency === "FCFA"
      ? structured.find(o => o.currency === "XOF" || o.currency === "XAF")?.currency ?? p.currency
      : p.currency;
    offers.push({
      name, price: p.raw, priceAmount: p.amount, currency, raw: name + " — " + p.raw,
      promotionText: promo || null,
    });
  };
  $(OLD_PRICES).remove();
  if (productName) {
    // Les recommandations tournent indépendamment de la fiche et de son tarif.
    $("div, p, h2, h3").filter((_, el) => {
      const node = $(el);
      return !node.children().length &&
        /^(?:Autres produits qui pourraient vous intéresser|Other products you (?:may|might) like)$/i.test(node.text().trim());
    }).each((_, el) => {
      const block = $(el).parent();
      if (block.find('a[href*="/prd_"]').length && !block.find("h1").length) block.remove();
    });
    const price = $("div, span").filter((_, el) => {
      const node = $(el);
      const text = node.text().trim();
      return !node.children().length && text.length < 45 && text.match(SINGLE_PRICE_REGEX)?.[0] === text;
    }).first().text();
    activePrice(price, productName);
    if (!offers.length) return extractOffers("", structured);
  } else {
    const cards = new Map<string, {name: string; price: string; promo: string}>();
    $("a[href]").each((_, a) => {
      const href = $(a).attr("href")!;
      const text = $(a).text().replace(/\s+/g, " ").trim();
      if (!text || href.endsWith("/checkout")) return;
      const entry = cards.get(href) ?? { name: "", price: "", promo: "" };
      if ($(a).find("figure").length) entry.promo = extractPromoText(text) ?? "";
      else if (text.match(SINGLE_PRICE_REGEX)?.[0] === text) entry.price = text;
      else if (!entry.name) entry.name = $(a).children().first().text().trim() || text;
      cards.set(href, entry);
    });
    cards.forEach(card => activePrice(card.price, card.name, card.promo));
  }
  return offers.slice(0, 20);
}

function tikTokPage(url: URL, $: ReturnType<typeof load>) {
  const script = $("#__UNIVERSAL_DATA_FOR_REHYDRATION__").text();
  try {
    const data = JSON.parse(script)?.__DEFAULT_SCOPE__;
    const video = data?.["webapp.video-detail"]?.itemInfo?.itemStruct;
    const user = data?.["webapp.user-detail"]?.userInfo?.user;
    const author = video?.author ?? user;
    if (!author?.uniqueId || author.privateAccount) return null;
    const path = url.pathname.split("/");
    if (path[1]?.toLowerCase() !== "@" + author.uniqueId.toLowerCase()) return null;
    if (path[2] && (!video || String(video.id) !== path[3])) return null;
    const title = [author.nickname, "@" + author.uniqueId].filter(Boolean).join(" · ");
    const description = video ? video.desc : user.signature;
    const date = new Date(Number(video?.createTime) * 1000);
    return {
      title, description: typeof description === "string" ? description : null,
      date: Number.isFinite(date.getTime()) ? normalizeValidDate(date.toISOString()) : null,
    };
  } catch {
    return null;
  }
}

async function tikTokEmbed(url: URL) {
  // Ne transmettre que le chemin public, jamais les paramètres d'un lien partagé.
  const target = "https://www.tiktok.com" + url.pathname.replace(/\/$/, "");
  try {
    const response = await fetchHtmlWithGuards("https://www.tiktok.com/oembed?url=" + encodeURIComponent(target));
    if (!response.ok) return null;
    const { title, author_name, provider_name } = JSON.parse(response.html);
    if (provider_name !== "TikTok" || typeof title !== "string" || !title.trim()) return null;
    return { title, description: typeof author_name === "string" ? author_name : null, date: null };
  } catch {
    return null;
  }
}

export async function scrapeUrl(url: string): Promise<ScrapeResult> {
  const collectedAt = new Date().toISOString();

  const urlCheck = validateScrapeUrl(url);
  if (!urlCheck.valid) {
    return {
      url,
      status: "error",
      title: null,
      metaDescription: null,
      publishedAt: null,
      cleanedText: "",
      contentHash: "",
      prices: [],
      offers: [],
      errorMessage: urlCheck.error || "URL non autorisée.",
      collectedAt,
    };
  }

  try {
    const res = await fetchHtmlWithGuards(url);
    if (res.error) {
      return {
        url,
        finalUrl: res.finalUrl,
        status: "error",
        title: null,
        metaDescription: null,
        publishedAt: null,
        cleanedText: "",
        contentHash: "",
        prices: [],
        offers: [],
        errorMessage: res.error,
        collectedAt,
      };
    }

    const final = new URL(res.finalUrl);
    const $ = load(res.html);
    const tiktok = /(^|\.)tiktok\.com$/i.test(final.hostname);
    const isShop = /(^|\.)(mychariow\.shop|chariow\.com)$/i.test(final.hostname);
    let title = ($("title").first().text().trim() || meta($, "og:title"))?.slice(0, 220) || null;
    let metaDescription = meta($, "description") || meta($, "og:description");
    const jsonLd = extractJsonLdData(res.html);
    let publishedAt = extractPublishedAt($, jsonLd.publishedAt);
    const shopOffers = isShop ? chariowOffers($, jsonLd.offers) : [];
    const tikContent = tiktok ? tikTokPage(final, $) : null;
    let cleanedText = visibleText($);

    if (isBotOrCaptchaBlock(res.httpStatus, res.html, cleanedText)) {
      return {
        url,
        finalUrl: res.finalUrl,
        status: "blocked",
        title,
        metaDescription,
        publishedAt,
        cleanedText: "",
        contentHash: "",
        prices: [],
        offers: [],
        errorMessage:
          res.httpStatus >= 400
            ? `Accès bloqué par le site cible (HTTP ${res.httpStatus}).`
            : "Vérification anti-bot détectée sur le site cible (collecte bloquée).",
        collectedAt,
      };
    }

    if (!res.ok) {
      return {
        url,
        finalUrl: res.finalUrl,
        status: "error",
        title,
        metaDescription,
        publishedAt,
        cleanedText: "",
        contentHash: "",
        prices: [],
        offers: [],
        errorMessage: `Page inaccessible (HTTP ${res.httpStatus}).`,
        collectedAt,
      };
    }

    let warning: string | null = null;
    let supplemental: string[] = [];
    if (tiktok) {
      const validPath = /^\/@[\w.-]+(?:\/(?:video|photo)\/\d+)?\/?$/.test(final.pathname);
      const content = tikContent || (validPath ? await tikTokEmbed(final) : null);
      if (!content) {
        return {url, finalUrl: res.finalUrl, status: "blocked", title: null, cleanedText: "",
          prices: [], offers: [], contentHash: "", collectedAt,
          errorMessage: "TikTok ne fournit pas de contenu public lisible. Vérifiez le lien du profil ou de la vidéo."};
      }
      title = content.title.slice(0, 220);
      metaDescription = content.description;
      publishedAt = content.date;
      cleanedText = [content.title, content.description].filter(Boolean).join("\n");
      if (!tikContent) warning = "Seules les métadonnées publiques de TikTok sont disponibles.";
    } else {
      if (cleanedText.length < 60 && metaDescription) {
        cleanedText = [cleanedText, metaDescription].filter(Boolean).join("\n");
      }
      // Les prix structurés doivent participer au calcul des écarts, même sans texte visible.
      supplemental = shopOffers.length ? shopOffers.map(o => o.raw) :
        jsonLd.offers.map(o => [o.name, o.priceAmount, o.currency].filter(v => v != null).join(" "));
    }
    const prices: ExtractedPrice[] = shopOffers.length ? [] : extractPrices(cleanedText);
    const offers = shopOffers.length ? shopOffers : extractOffers(cleanedText, jsonLd.offers);

    // Les lignes structurées servent au suivi, jamais à une seconde extraction.
    cleanedText = [cleanedText, ...new Set(supplemental)].filter(Boolean).join("\n").trim();
    const contentHash = computeHash(cleanedText);

    // Enrichir `prices` si le JSON-LD a fourni un prix absent du DOM visible
    for (const o of offers) {
      if (
        typeof o.priceAmount === "number" &&
        o.currency &&
        !prices.some(
          (p) =>
            p.amount === o.priceAmount &&
            p.currency === o.currency &&
            (p.billingPeriod ?? null) === (o.billingPeriod ?? null)
        )
      ) {
        prices.push({
          amount: o.priceAmount,
          currency: o.currency,
          raw: o.price || `${o.priceAmount} ${o.currency}`,
          billingPeriod: o.billingPeriod,
        });
      }
    }

    const isSparse = Boolean(warning) || (!tikContent && cleanedText.length < 40 && !offers.length);
    const empty = !cleanedText && !offers.length;
    return {
      url,
      finalUrl: res.finalUrl,
      status: empty ? "error" : isSparse ? "partial" : "ok",
      title,
      metaDescription,
      publishedAt,
      cleanedText,
      contentHash,
      prices,
      offers,
      errorMessage: isSparse
        ? warning || "Le site fournit peu ou pas de contenu public lisible sans JavaScript."
        : null,
      collectedAt,
    };
  } catch (err: any) {
    const isTimeout = err?.name === "AbortError" || err?.cause?.code === "UND_ERR_CONNECT_TIMEOUT";
    return {
      url,
      status: "error",
      title: null,
      metaDescription: null,
      publishedAt: null,
      cleanedText: "",
      contentHash: "",
      prices: [],
      offers: [],
      errorMessage: isTimeout
        ? "Délai d’attente dépassé lors de la collecte. Réessayez dans un instant."
        : "La page n’a pas pu être lue. Vérifiez son adresse et sa disponibilité.",
      collectedAt,
    };
  }
}
