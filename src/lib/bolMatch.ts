/**
 * Regels om bol-producten bij een vakantie-artikel te kiezen. Los van de server-code zodat de
 * pagina dezelfde "is dit eigenlijk hetzelfde product?"-check kan gebruiken.
 */

/** Voorvoegsels die bol-zoeken vaak te smal maken: "tafelconfetti" -> "confetti". */
export const PREFIXES = ["opvouwbare", "opvouwbaar", "elektrische", "kampeer", "camping", "kinder", "strand", "reis", "auto", "mini", "led"];

export const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** "feestservies" -> "servies"; woorden zonder voorvoegsel blijven gelijk. */
export function stripPrefix(w: string): string {
  const pre = PREFIXES.find((p) => w.startsWith(p) && w.length - p.length >= 4);
  return pre ? w.slice(pre.length).replace(/^-/, "") : w;
}

/**
 * Stukjes die in de titel moeten staan om bij dit woord te passen. Korte woorden: de eerste
 * 5 letters ("ballonnen" past bij "Ballon"). Lange samengestelde woorden (11+ letters): begin EN eind,
 * zodat "ballonnenboog" niet bij gewone ballonnen past en "cijferballon" niet bij elk cijfer.
 */
export function wordParts(word: string): string[] {
  const w = stripPrefix(plain(word));
  if (w.length <= 10) return [w.slice(0, 5)];
  return [w.slice(0, 5), w.slice(-4)];
}

/** Belangrijke woorden (4+ letters) uit een zoekterm. */
export const keyWords = (query: string) => plain(query).split(/[\s-]+/).filter((w) => w.length >= 4);

/** Hoeveel belangrijke woorden van de zoekterm in de titel terugkomen. */
export function matchCount(title: string, words: string[]): number {
  const t = plain(title);
  return words.filter((w) => wordParts(w).every((part) => t.includes(part))).length;
}

/** Hoeveel woorden minstens moeten passen: 1 van 1, 1 van 2, 2 van 3 enz. */
export const required = (n: number) => (n <= 1 ? n : n - 1);

/**
 * Sleutel om bijna-dezelfde producten te herkennen (zelfde product in een andere kleur of
 * aantal): titel zonder cijfers, kleuren en leestekens, eerste 4 woorden.
 */
const COLOURS = /\b(goud|gouden|zilver|zilveren|rose|rosegoud|roze|wit|witte|zwart|zwarte|rood|rode|blauw|blauwe|groen|groene|geel|gele|paars|paarse|oranje|pastel|mix|multicolor|stuks|stuk|st|set|pak|cm|mm|meter|m|xl|xxl)\b/g;
export function dupKey(title: string): string {
  const words = plain(title).replace(/[^a-z\s]/g, " ").replace(COLOURS, " ").split(/\s+/).filter(Boolean);
  // Blijft er te weinig over ("Ballonnen goud"), dan de hele titel: anders lijkt alles op elkaar.
  if (words.length < 2) return plain(title).trim();
  return words.slice(0, 4).join(" ");
}

/**
 * Boeken, muziek, films en games horen niet bij vakantiespullen (bij "koelbox" geen boek).
 * Boeken herkennen we aan het ISBN-nummer (EAN begint met 978/979), tijdschriften aan 977,
 * de rest aan de productgroep van bol (gpc) of de titel.
 */
const MEDIA_GROUP = /\b(boek|boeken|e-?books?|luisterboek|tijdschrift|muziek|cd|cd's|lp|vinyl|films|dvd|blu-?ray|videogames?|software)\b/;
const MEDIA_TITLE = /\b(paperback|hardcover|gebonden|e-?book|luisterboek|roman|prentenboek|kinderboek|dvd|blu-?ray|vinyl|soundtrack|cd|lp|nintendo|playstation|xbox|ps[45])\b/;
export function isMedia(p: { ean?: string; title?: string; gpc?: { name?: string }[] }, allowBooks = false): boolean {
  if (!allowBooks && /^97[89]/.test(p.ean ?? "")) return true;
  if (/^977/.test(p.ean ?? "")) return true;
  const groups = (p.gpc ?? []).map((g) => plain(g.name ?? "")).join(" | ");
  if (groups && MEDIA_GROUP.test(allowBooks ? groups.replace(/\b(boek|boeken)\b/g, "") : groups)) return true;
  return MEDIA_TITLE.test(plain(p.title ?? ""));
}

/** Zoekterm met stijl ("disco|ballonnen mix") opsplitsen in stijl en het artikel zelf. */
export function splitStyled(raw: string): { style: string; base: string } {
  const i = raw.indexOf("|");
  if (i < 0) return { style: "", base: raw.trim() };
  return { style: raw.slice(0, i).trim(), base: raw.slice(i + 1).trim() };
}

/**
 * Seizoensproducten: in december geeft bol bij "tafeldecoratie" vooral kerstspullen. Die tonen we
 * alleen als het feest of de zoekterm er zelf om vraagt (bij een verjaardag dus geen kerstboompjes).
 */
const SEASONS: [RegExp, RegExp][] = [
  [/kerst|christmas|xmas|x-mas|kerstman|rendier|winter/, /kerst|christmas|xmas|x-mas|kerstman|rendier|sneeuwpop/],
  [/sinterklaas|sint|piet/, /sinterklaas|\bsint\b|pieten|zwarte piet|schoencadeau/],
  [/halloween|griezel/, /halloween|griezel|pompoen/],
  [/pasen|paas/, /pasen|paas/],
  [/valentijn/, /valentijn/],
  [/carnaval/, /carnaval/],
  [/oud en nieuw|oudjaar|nieuwjaar|oliebol/, /oud en nieuw|oud & nieuw|oudjaar|nieuwjaar|happy new year/],
];
export function isOffSeason(title: string, query: string): boolean {
  const t = plain(title);
  const q = plain(query);
  return SEASONS.some(([asked, product]) => product.test(t) && !asked.test(q));
}

/**
 * Extra aanwijzingen in een zoekterm:
 * - "!woord": nooit producten met dit woord ("campinglamp !hoofdlamp").
 * - "+woord": dit woord moet in de producttitel staan ("+tarp camping").
 */
export function splitExclusions(raw: string): { query: string; exclude: string[]; must: string[]; max: number | null } {
  const parts = raw.split(/\s+/).filter(Boolean);
  const cap = parts.find((w) => /^€\d+$/.test(w));
  return {
    query: parts.filter((w) => !w.startsWith("!") && !/^€\d+$/.test(w)).map((w) => w.replace(/^\+/, "")).join(" "),
    exclude: parts.filter((w) => w.startsWith("!") && w.length > 1).map((w) => plain(w.slice(1))),
    must: parts.filter((w) => w.startsWith("+") && w.length > 1).map((w) => plain(w.slice(1))),
    /** "€60": alleen producten tot deze prijs voorstellen */
    max: cap ? Number(cap.slice(1)) : null,
  };
}
export const isExcluded = (title: string, exclude: string[]) => exclude.some((w) => plain(title).includes(w));
export const missesMust = (title: string, must: string[]) => must.some((w) => matchCount(title, [w]) === 0);

/**
 * Losse onderdelen en accessoires ("handdoekclips" bij "strandlaken", "uittrekker" bij "haringen").
 * Alleen als de zoekterm er zelf niet om vraagt.
 */
const ACCESSORY = /\b(clips?|knijpers?|houders?|hoes|hoesje|hoezen|stoelhoes|slipcover|opstap|bevestigingsset|bevestiging|reserveonderdeel|vervangings\w*|onderdelen|uittrekker|hamer|ophangset|stickers?|sleutelhanger|adapter|verloopstuk|patches|reparatieset)\b/;
export function isAccessory(title: string, query: string): boolean {
  const m = plain(title).match(ACCESSORY);
  return !!m && !plain(query).includes(m[1].slice(0, 5));
}

/**
 * De beste koop: uit de best passende, goed beoordeelde producten (de eerste drie) de voordeligste.
 * Producten voor minder dan 40% van de middelste prijs zijn meestal een los onderdeel of rommel: die slaan we over.
 */
export function pickValue<T extends { price: number | null }>(ranked: T[]): T | undefined {
  const priced = ranked.map((p) => p.price).filter((x): x is number => x !== null).sort((a, b) => a - b);
  const median = priced.length ? priced[Math.floor(priced.length / 2)] : 0;
  const ok = ranked.filter((p) => p.price === null || p.price >= median * 0.4);
  const top = ok.slice(0, 3);
  const withPrice = top.filter((p) => p.price !== null);
  if (withPrice.length === 0) return top[0];
  return withPrice.reduce((a, b) => (b.price! < a.price! ? b : a));
}

/** Lange bol-titels inkorten tot het herkenbare deel: "Merk Product - 20L - Zwart - ..." → "Merk Product". */
export function shortTitle(title: string, max = 60): string {
  const t = title.replace(/\s+/g, " ").replace(/[®™]/g, "").trim();
  const parts = t.split(/\s[-–]\s|\s?\|\s?|\s\/\s/).map((x) => x.trim()).filter(Boolean);
  let out = parts[0];
  // Is het eerste stuk erg kort (alleen een merk), dan het volgende stuk erbij.
  if (out.length < 14 && parts[1]) out = `${out} ${parts[1]}`;
  if (out.length <= max) return out;
  const cut = out.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 20 ? cut.lastIndexOf(" ") : max).replace(/[,\s]+$/, "")}…`;
}
