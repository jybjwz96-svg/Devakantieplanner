import "server-only";
import { PREFIXES, dupKey, isAccessory, isExcluded, isMedia, isOffSeason, keyWords, matchCount, missesMust, pickValue, required, splitExclusions, splitStyled } from "@/lib/bolMatch";

/**
 * Beste producten van bol via de bol Marketing Catalog API (voor partners).
 *
 * Instellen in Vercel (Environment variables), beide nodig:
 *   BOL_CLIENT_ID      Client ID uit het bol partnerprogramma (Account > Open API)
 *   BOL_CLIENT_SECRET  bijbehorend secret ("Toon secret")
 * Zonder die twee doet de site wat hij altijd deed: een gewone zoeklink naar bol.
 *
 * Foto, titel, sterren en de prijs van dit moment (de pagina's verversen elk uur en tonen wanneer de prijs is opgehaald).
 */
export interface BolProduct {
  title: string;
  url: string;
  image: string | null;
  /** Gemiddelde beoordeling op een schaal van 0 tot 5, of null als er (nog) geen is. */
  rating: number | null;
  /** Prijs bij bol op het moment van ophalen, of null */
  price: number | null;
}

interface ApiProduct {
  ean?: string;
  gpc?: { level?: number; name?: string }[];
  title?: string;
  url?: string;
  image?: { url?: string };
  rating?: number;
  offer?: { price?: number };
}

const API = "https://api.bol.com/marketing/catalog/v1/products/search";
const TOKEN_URL = "https://login.bol.com/token?grant_type=client_credentials";

export const bolCatalogConfigured = () => !!(process.env.BOL_CLIENT_ID && process.env.BOL_CLIENT_SECRET);

let token: { value: string; expires: number } | null = null;

async function getToken(): Promise<string> {
  if (token && token.expires > Date.now()) return token.value;
  const basic = Buffer.from(`${process.env.BOL_CLIENT_ID}:${process.env.BOL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, Accept: "application/json", "Content-Length": "0" },
  });
  if (!res.ok) throw new Error(`bol token: ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in?: number };
  // Token een halve minuut eerder vernieuwen dan nodig.
  token = { value: data.access_token, expires: Date.now() + Math.max(30, (data.expires_in ?? 299) - 30) * 1000 };
  return token.value;
}

/** bol geeft de beoordeling soms als 0–5 en soms als 0–50: altijd omzetten naar 0–5. */
export function normalizeRating(r: unknown): number | null {
  if (typeof r !== "number" || !isFinite(r) || r <= 0) return null;
  const v = r > 5 ? r / 10 : r;
  return Math.round(Math.min(5, v) * 10) / 10;
}

/**
 * Kies de beste producten uit de populairste zoekresultaten:
 * 1. geen boeken, muziek, films of games (bij "ballonnen" geen boek),
 * 2. alleen producten waarvan de titel over het artikel gaat (bij meerdere woorden: bijna alle),
 * 3. geen bijna-dubbele producten (zelfde artikel in een andere kleur),
 * 4. geen producten met een slechte beoordeling (onder 3,5 ster),
 * 5. beste match en goed beoordeelde producten (4+ sterren) eerst, verder populariteit.
 * Met voordelig = true (bezoeker heeft een budget ingevuld): alleen de goedkoopste helft van
 * de goede producten, goedkoopste eerst. De prijs zelf tonen we nooit.
 * `match` is de zoekterm van het artikel zelf (zonder stijl), standaard gelijk aan `query`.
 */
export function pickBest(items: ApiProduct[], query: string, max = 4, voordelig = false, strict = false, match = query): BolProduct[] {
  const words = keyWords(match);
  const need = required(words.length);
  const allowBooks = words.some((w) => w.endsWith("boek"));
  const price = new Map<string, number>();
  const score = new Map<string, number>();
  const seen = new Set<string>();
  const products: BolProduct[] = [];
  for (const p of items) {
    if (!p.title || !p.url || isMedia(p, allowBooks) || isOffSeason(p.title, `${query} ${match}`)) continue;
    const key = dupKey(p.title);
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    if (typeof p.offer?.price === "number" && p.offer.price > 0) price.set(p.url, p.offer.price);
    score.set(p.url, matchCount(p.title, words));
    products.push({ title: p.title, url: p.url, image: p.image?.url ?? null, rating: normalizeRating(p.rating), price: typeof p.offer?.price === "number" && p.offer.price > 0 ? p.offer.price : null });
  }
  const relevant = products.filter((p) => score.get(p.url)! >= need);
  // strict: nooit producten die niet over de zoekterm gaan (dan liever niets of een bredere zoekterm)
  const pool = (strict || relevant.length >= 2 ? relevant : products).filter((p) => p.rating === null || p.rating >= 3.5);
  // Beste match eerst (sort is stabiel: verder blijft de volgorde van bol staan).
  const byMatch = (list: BolProduct[]) => [...list].sort((a, b) => score.get(b.url)! - score.get(a.url)!);
  if (voordelig) {
    const priced = pool.filter((p) => price.has(p.url)).sort((a, b) => price.get(a.url)! - price.get(b.url)!);
    if (priced.length >= 2) {
      // Goedkoopste helft (minstens zoveel als we tonen), daarbinnen goed beoordeeld eerst.
      const cheap = priced.slice(0, Math.max(max, Math.ceil(priced.length / 2)));
      const good = cheap.filter((p) => (p.rating ?? 0) >= 4);
      return [...good, ...cheap.filter((p) => (p.rating ?? 0) < 4)].slice(0, max);
    }
  }
  const good = pool.filter((p) => (p.rating ?? 0) >= 4);
  const rest = pool.filter((p) => (p.rating ?? 0) < 4);
  return byMatch([...good, ...rest]).slice(0, max);
}

/**
 * Controle voor de eigenaar: werkt de koppeling met bol? Geeft nooit sleutels terug,
 * alleen of ze er zijn en welke stap lukt of mislukt (met de foutcode van bol).
 */
export async function bolStatus(): Promise<Record<string, string>> {
  const out: Record<string, string> = {
    sleutels: bolCatalogConfigured() ? "gevonden" : "NIET gevonden (BOL_CLIENT_ID en BOL_CLIENT_SECRET in Vercel zetten)",
  };
  if (!bolCatalogConfigured()) return out;
  try {
    await getToken();
    out.inloggen_bij_bol = "gelukt";
  } catch (e) {
    out.inloggen_bij_bol = `mislukt (${(e as Error).message}); controleer Client ID en secret`;
    return out;
  }
  try {
    const products = await bestBolProducts("koelbox");
    out.zoeken = `gelukt, ${products.length} producten voor "koelbox"`;
    out.voorbeeld = products[0]?.title ?? "";
  } catch (e) {
    const msg = (e as Error).message;
    out.zoeken = `mislukt (${msg})${/40[13]/.test(msg) ? "; mogelijk is je bol-partneraccount of website nog niet goedgekeurd" : ""}`;
  }
  return out;
}

/**
 * Zoektermen om achter elkaar te proberen als de eerste te weinig goede producten geeft:
 * eerst de zoekterm zelf, dan zonder voorvoegsel, dan het langste losse woord.
 */
export function queryVariants(query: string): string[] {
  const q = query.trim().toLowerCase();
  const out = [q];
  const words = q.split(/\s+/).filter(Boolean);
  for (const w of words) {
    const pre = PREFIXES.find((p) => w.startsWith(p) && w.length - p.length >= 4);
    if (pre) out.push(words.map((x) => (x === w ? w.slice(pre.length).replace(/^-/, "") : x)).join(" "));
  }
  if (words.length > 1) {
    const longest = [...words].sort((a, b) => b.length - a.length)[0];
    if (longest.length >= 5) {
      out.push(longest);
      const pre = PREFIXES.find((p) => longest.startsWith(p) && longest.length - p.length >= 4);
      if (pre) out.push(longest.slice(pre.length).replace(/^-/, ""));
    }
  }
  return [...new Set(out)].slice(0, 4);
}

const cache = new Map<string, { at: number; products: BolProduct[] }>();
/** Een uur bewaren: prijzen mogen niet lang oud zijn. */
const DAY = 60 * 60 * 1000;

/** Hoeveel producten de server teruggeeft: genoeg om op de pagina dubbele te kunnen overslaan. */
const RETURN = 8;

/**
 * Zoek de beste bol-producten voor een zoekterm (één dag bewaard per serverinstantie).
 * Een zoekterm met stijl ziet er zo uit: "disco|ballonnen mix". Dan eerst in die stijl zoeken,
 * maar het product moet altijd over het artikel zelf gaan (nooit alleen over de stijl), en
 * bredere zoektermen worden alleen van het artikel gemaakt. Zo krijgen alle versieringen
 * van een thema niet allemaal dezelfde producten.
 */
export async function bestBolProducts(rawQuery: string, voordelig = false): Promise<BolProduct[]> {
  const { query: withoutExclusions, exclude, must } = splitExclusions(rawQuery);
  const { style, base } = splitStyled(withoutExclusions);
  const key = `${voordelig ? "voordelig:" : ""}${style.toLowerCase()}|${base.toLowerCase()}|${exclude.join(",")}|${must.join(",")}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < DAY) return hit.products;

  const variants = [...new Set([...(style ? [`${style} ${base}`.toLowerCase()] : []), ...queryVariants(base)])].slice(0, 5);
  let products: BolProduct[] = [];
  const keys = new Set<string>();
  for (const variant of variants) {
    const found = await searchBol(variant, voordelig, base);
    for (const p of found) {
      if (isExcluded(p.title, exclude) || missesMust(p.title, must) || isAccessory(p.title, withoutExclusions)) continue;
      const k = dupKey(p.title) || p.url;
      if (keys.has(k)) continue;
      keys.add(k);
      products.push(p);
    }
    if (products.length >= 6) break;
  }
  products = products.slice(0, RETURN);
  if (cache.size > 500) cache.clear();
  cache.set(key, { at: Date.now(), products });
  return products;
}

async function searchBol(query: string, voordelig: boolean, match: string): Promise<BolProduct[]> {
  const params = new URLSearchParams({
    "search-term": query,
    "country-code": "NL",
    sort: "POPULARITY",
    "page-size": "50",
    "include-image": "true",
    "include-rating": "true",
    "include-offer": "true",
  });
  // bol begrenst het aantal verzoeken: bij "te veel" even wachten en opnieuw proberen.
  let res: Response | null = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    res = await fetch(`${API}?${params}`, {
      headers: { Authorization: `Bearer ${await getToken()}`, Accept: "application/json", "Accept-Language": "nl-NL" },
      next: { revalidate: 3600 },
    });
    if (res.status === 401) token = null;
    if (res.status !== 429 && res.status !== 401) break;
    await new Promise((r) => setTimeout(r, 800 * (attempt + 1) + Math.random() * 400));
  }
  if (!res || !res.ok) throw new Error(`bol zoeken: ${res?.status}`);
  const data = (await res.json()) as { results?: ApiProduct[] };
  return pickBest(data.results ?? [], query, RETURN, voordelig, true, match);
}

/**
 * Het beste bol-product per zoekterm, voor de vakantiewinkel. Maximaal 2 tegelijk naar bol,
 * en een fout bij één product maakt de pagina nooit kapot (dan gewoon zonder foto).
 */
export async function topProducts(queries: string[]): Promise<Map<string, BolProduct>> {
  const out = new Map<string, BolProduct>();
  if (!bolCatalogConfigured()) return out;
  const todo = [...new Set(queries)];
  const used = new Set<string>();
  async function worker() {
    for (let q = todo.shift(); q !== undefined; q = todo.shift()) {
      try {
        // Best passend en goed beoordeeld eerst; daaruit de voordeligste van de top 3 (geen losse onderdelen).
        const list = await bestBolProducts(q);
        // Niet twee keer hetzelfde product op één pagina.
        const { max } = splitExclusions(q);
        const pick = pickValue(list.filter((p) => p.image && !used.has(p.url) && (max === null || (p.price !== null && p.price <= max))));
        if (pick) {
          used.add(pick.url);
          out.set(q, pick);
        }
      } catch {
        // bol even niet bereikbaar: dit idee zonder productfoto tonen
      }
    }
  }
  // Eén tegelijk: bol begrenst het aantal verzoeken, en een geweigerd verzoek betekent een idee zonder product.
  await worker();
  return out;
}
