import { createHash } from "crypto";
import { lookup } from "dns/promises";
import { isIP } from "net";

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
  "(?:\\d{1,3}(?:[\\s\\u00A0.,]\\d{3})+(?:[.,]\\d{1,2})?|\\d{1,7}(?:[.,]\\d{1,2})?)";
const CURRENCY_PATTERN =
  "(?:€|\\$|£|(?:FCFA|XOF|XAF|CFA|USD|EUR|GBP|CHF|CAD|MAD|TND)\\b)";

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

export function cleanHtmlText(html: string): string {
  const withoutNoise = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<template[\s\S]*?<\/template>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    // Garder les colonnes d'une même ligne de tableau sur une ligne lisible
    .replace(/<\/(?:td|th)>/gi, " · ")
    .replace(/<(?:td|th)[\s>]/gi, " ")
    // Convertir les balises de bloc et sauts de ligne en "\n"
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(
      /<\/(?:p|div|li|tr|h[1-6]|section|article|header|footer|blockquote|dt|dd)>/gi,
      "\n"
    )
    .replace(
      /<(?:p|div|li|tr|h[1-6]|section|article|header|footer|blockquote|dt|dd)[\s>]/gi,
      "\n"
    )
    .replace(/<[^>]*>/g, " ");

  const decoded = decodeHtmlEntities(withoutNoise)
    .replace(/[\u200B-\u200D\uFEFF]/g, "");

  return decoded
    .split("\n")
    .map((line) =>
      line
        .replace(/[ \t\r\f\v\u00A0]+/g, " ")
        .replace(/^(?:\s*·\s*)+|(?:\s*·\s*)+$/g, "")
        .replace(/(?:\s*·\s*){2,}/g, " · ")
        .trim()
    )
    .filter((line) => line.length > 0)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractTitle(html: string): string | null {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const raw = titleMatch ? titleMatch[1] : null;
  if (raw) {
    const cleaned = decodeHtmlEntities(raw.replace(/<[^>]*>/g, " "))
      .replace(/\s+/g, " ")
      .trim();
    if (cleaned) return cleaned.slice(0, 220);
  }
  const ogTitle = extractMetaContent(html, "property", "og:title");
  return ogTitle ? ogTitle.slice(0, 220) : null;
}

function extractMetaContent(
  html: string,
  attrName: "name" | "property",
  attrValue: string
): string | null {
  const regex1 = new RegExp(
    `<meta[^>]*\\b${attrName}\\s*=\\s*["']${attrValue}["'][^>]*\\bcontent\\s*=\\s*["']([^"']*)["'][^>]*>`,
    "i"
  );
  const regex2 = new RegExp(
    `<meta[^>]*\\bcontent\\s*=\\s*["']([^"']*)["'][^>]*\\b${attrName}\\s*=\\s*["']${attrValue}["'][^>]*>`,
    "i"
  );
  const match = html.match(regex1) || html.match(regex2);
  if (!match?.[1]) return null;
  const cleaned = decodeHtmlEntities(match[1]).replace(/\s+/g, " ").trim();
  return cleaned || null;
}

function extractMetaDescription(html: string): string | null {
  return (
    extractMetaContent(html, "name", "description") ||
    extractMetaContent(html, "property", "og:description")
  );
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

function collectJsonLdNodes(node: unknown, acc: Record<string, unknown>[]): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdNodes(item, acc);
    return;
  }
  const record = node as Record<string, unknown>;
  acc.push(record);
  if (Array.isArray(record["@graph"])) {
    collectJsonLdNodes(record["@graph"], acc);
  }
  if (record.offers) {
    collectJsonLdNodes(record.offers, acc);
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
            typeof rawPrice === "number"
              ? rawPrice
              : typeof rawPrice === "string"
              ? parseAmount(rawPrice)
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
          } else if (node.offers && typeof node.offers === "object" && nodeName) {
            // Si le produit nomme l'offre parent et ses enfants ont le prix sans nom
            const childOffers = Array.isArray(node.offers) ? node.offers : [node.offers];
            for (const child of childOffers) {
              if (!child || typeof child !== "object") continue;
              const rec = child as Record<string, unknown>;
              const childRawPrice = rec.price ?? rec.lowPrice;
              const childAmt =
                typeof childRawPrice === "number"
                  ? childRawPrice
                  : typeof childRawPrice === "string"
                  ? parseAmount(childRawPrice)
                  : null;
              const childCur =
                typeof rec.priceCurrency === "string"
                  ? normalizeCurrency(rec.priceCurrency)
                  : null;
              if (childAmt !== null) {
                offers.push({
                  name:
                    typeof rec.name === "string" && rec.name.trim()
                      ? rec.name.trim().slice(0, 80)
                      : nodeName,
                  priceAmount: childAmt,
                  currency: childCur,
                  description: nodeDesc,
                });
              }
            }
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

function extractPublishedAt(html: string, jsonLdDate: string | null): string | null {
  if (jsonLdDate) return jsonLdDate;

  const metaCandidates = [
    extractMetaContent(html, "property", "article:published_time"),
    extractMetaContent(html, "name", "pubdate"),
    extractMetaContent(html, "name", "publishdate"),
    extractMetaContent(html, "name", "date"),
    extractMetaContent(html, "property", "og:updated_time"),
  ];
  for (const c of metaCandidates) {
    if (c) {
      const normalized = normalizeValidDate(c);
      if (normalized) return normalized;
    }
  }

  const timeMatch = html.match(/<time[^>]*\bdatetime\s*=\s*["']([^"']+)["'][^>]*>/i);
  if (timeMatch?.[1]) {
    const normalized = normalizeValidDate(timeMatch[1]);
    if (normalized) return normalized;
  }

  return null;
}

export function normalizeCurrency(rawCur: string): string {
  const upper = rawCur.trim().toUpperCase();
  if (upper === "€") return "EUR";
  if (upper === "$") return "USD";
  if (upper === "£") return "GBP";
  if (upper === "CFA") return "FCFA";
  return upper;
}

/**
 * Parse un montant textuel en nombre en gérant séparateurs de milliers et décimales (FR/EN).
 */
export function parseAmount(raw: string): number | null {
  let s = raw.trim().replace(/[\s\u00A0]/g, "");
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

  const n = parseFloat(s);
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

export function extractPrices(text: string): ExtractedPrice[] {
  const prices: ExtractedPrice[] = [];
  const seen = new Set<string>();
  let m: RegExpExecArray | null;
  PRICE_REGEX.lastIndex = 0;

  while ((m = PRICE_REGEX.exec(text)) !== null) {
    const raw = m[0];
    let amountStr: string | undefined;
    let currencyRaw: string | undefined;

    if (m[1] && m[2]) {
      amountStr = m[1];
      currencyRaw = m[2];
    } else if (m[3] && m[4]) {
      currencyRaw = m[3];
      amountStr = m[4];
    }

    if (!amountStr || !currencyRaw) continue;

    const amount = parseAmount(amountStr);
    if (amount === null) continue;

    const currency = normalizeCurrency(currencyRaw);
    const tailSnippet = text.slice(m.index, Math.min(text.length, m.index + raw.length + 32));
    const billingPeriod = detectBillingPeriod(tailSnippet);

    const key = `${amount}-${currency}-${billingPeriod ?? "none"}`;
    if (seen.has(key)) continue;
    seen.add(key);

    prices.push({
      amount,
      currency,
      raw: raw.trim(),
      billingPeriod,
    });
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
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const offers: ExtractedOffer[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i];
    const priceMatch = trimmed.match(SINGLE_PRICE_REGEX);
    if (!priceMatch) continue;

    const priceRaw = priceMatch[0].trim();
    const amountStr = priceMatch[1] || priceMatch[4] || "";
    const curStr = priceMatch[2] || priceMatch[3] || "";
    const priceAmount = parseAmount(amountStr);
    const currency = curStr ? normalizeCurrency(curStr) : null;
    if (priceAmount === null) continue;

    const priceIdx = trimmed.indexOf(priceMatch[0]);
    const nextLine = lines[i + 1] ?? "";
    const prevLine1 = lines[i - 1] ?? "";
    const prevLine2 = lines[i - 2] ?? "";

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

    // 2. Périodicité sur la ligne de prix ou la ligne juste suivante
    const billingPeriod =
      detectBillingPeriod(trimmed) ||
      (nextLine && !SINGLE_PRICE_REGEX.test(nextLine)
        ? detectBillingPeriod(nextLine)
        : null);

    if (!name) {
      name = `Formule ${priceAmount} ${currency ?? ""}${billingPeriod ? ` (${billingPeriod})` : ""}`.trim();
    }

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

    const dedupKey = `${name.toLowerCase()}::${priceAmount}::${currency ?? ""}::${billingPeriod ?? ""}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    offers.push({
      name,
      price: priceRaw,
      priceAmount,
      currency,
      billingPeriod,
      promotionText,
      features,
      raw: trimmed.slice(0, 220),
    });
  }

  // Compléter avec d'éventuelles offres JSON-LD non déjà présentes
  for (const jOffer of jsonLdOffers) {
    if (jOffer.priceAmount === null) continue;
    const label = sanitizeOfferName(jOffer.name || "") || `Offre ${jOffer.priceAmount} ${jOffer.currency ?? ""}`.trim();
    const dedupKey = `${label.toLowerCase()}::${jOffer.priceAmount}::${jOffer.currency ?? ""}::`;
    const alreadyCovered = offers.some(
      (o) =>
        o.priceAmount === jOffer.priceAmount &&
        (o.currency ?? null) === (jOffer.currency ?? null)
    );
    if (alreadyCovered || seen.has(dedupKey)) continue;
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
    // Si la résolution DNS échoue, fetch remontera l'erreur réseau appropriée
    return true;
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
          error: "Adresse IP cible interne non autorisée.",
        };
      }

      const response = await fetch(currentUrl, {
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
      });

      if (response.status >= 300 && response.status < 400) {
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
        return {
          ok: false,
          finalUrl: currentUrl,
          httpStatus: response.status,
          contentType,
          html: "",
          error: `Format non pris en charge (${contentType.split(";")[0].trim()}).`,
        };
      }

      const arrayBuf = await response.arrayBuffer();
      const rawBytes =
        arrayBuf.byteLength > MAX_BODY_BYTES
          ? new Uint8Array(arrayBuf, 0, MAX_BODY_BYTES)
          : new Uint8Array(arrayBuf);
      const html = decodeHtmlBuffer(rawBytes, contentType);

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

    const title = extractTitle(res.html);
    const metaDescription = extractMetaDescription(res.html);
    const jsonLd = extractJsonLdData(res.html);
    const publishedAt = extractPublishedAt(res.html, jsonLd.publishedAt);

    let cleanedText = cleanHtmlText(res.html);
    if (cleanedText.length < 60 && (metaDescription || jsonLd.offers.length > 0)) {
      const supplemental: string[] = [];
      if (metaDescription) supplemental.push(metaDescription);
      for (const jo of jsonLd.offers) {
        if (jo.priceAmount !== null) {
          supplemental.push(
            `${jo.name || "Offre"} — ${jo.priceAmount} ${jo.currency ?? ""}`.trim()
          );
        }
      }
      cleanedText = [cleanedText, ...supplemental].filter(Boolean).join("\n").trim();
    }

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

    const contentHash = computeHash(cleanedText);
    const prices = extractPrices(cleanedText);
    const offers = extractOffers(cleanedText, jsonLd.offers);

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

    const isSparse = cleanedText.length < 40;
    return {
      url,
      finalUrl: res.finalUrl,
      status: isSparse ? "partial" : "ok",
      title,
      metaDescription,
      publishedAt,
      cleanedText,
      contentHash,
      prices,
      offers,
      errorMessage: isSparse
        ? "Contenu HTML minimal ou rendu exclusivement côté client (JavaScript requis)."
        : null,
      collectedAt,
    };
  } catch (err: any) {
    const isTimeout = err?.name === "AbortError";
    return {
      url,
      status: isTimeout ? "blocked" : "error",
      title: null,
      metaDescription: null,
      publishedAt: null,
      cleanedText: "",
      contentHash: "",
      prices: [],
      offers: [],
      errorMessage: isTimeout
        ? "Délai d'attente dépassé (15 s) lors de la collecte."
        : err?.message || "Échec de la collecte.",
      collectedAt,
    };
  }
}
