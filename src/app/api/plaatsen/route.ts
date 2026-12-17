import { NextResponse } from "next/server";
import { popularMatches } from "@/lib/popularPlaces";

// Suggesties tijdens het typen van een bestemming, via Photon (komoot, OpenStreetMap-data).
// Bescheiden gebruik: de browser wacht tot je even stopt met typen, pas vanaf 2 tekens,
// en elke zoekterm wordt een week bewaard zodat dezelfde vraag niet opnieuw naar Photon gaat.
const UA = "DeVakantieplanner/1.0 (+https://devakantieplanner.nl)";
const WEEK = 604800;

export interface PlaceSuggestion {
  /** Korte naam om op te slaan, zoals "Marmaris, Turkije" */
  label: string;
  /** Extra uitleg in de lijst, zoals "Muğla, Turkije" */
  detail: string;
  kind: "plaats" | "regio" | "land" | "camping" | "verblijf" | "natuur";
  lat: number;
  lon: number;
}

interface Feature {
  geometry: { coordinates: [number, number] };
  properties: { name?: string; country?: string; countrycode?: string; state?: string; county?: string; city?: string; osm_key?: string; osm_value?: string; osm_id?: number };
}

const regions = new Intl.DisplayNames(["nl"], { type: "region" });
const countryNl = (code?: string, fallback = "") => {
  try {
    return code ? (regions.of(code.toUpperCase()) ?? fallback) : fallback;
  } catch {
    return fallback;
  }
};

function kindOf(key = "", value = ""): PlaceSuggestion["kind"] | null {
  if (key === "place") {
    if (value === "country") return "land";
    if (["state", "region", "province", "county", "archipelago"].includes(value)) return "regio";
    if (["island", "islet"].includes(value)) return "natuur";
    if (["city", "town", "village", "hamlet", "suburb", "neighbourhood", "quarter", "locality", "municipality"].includes(value)) return "plaats";
    return null;
  }
  if (key === "boundary" && value === "administrative") return "regio";
  if (key === "tourism" && ["camp_site", "caravan_site"].includes(value)) return "camping";
  if (key === "tourism" && ["hotel", "chalet", "apartment", "resort", "guest_house", "hostel", "holiday_village"].includes(value)) return "verblijf";
  if (key === "natural" && ["beach", "bay", "peak", "valley", "water", "coastline"].includes(value)) return "natuur";
  if (key === "leisure" && ["resort", "nature_reserve", "park", "beach_resort"].includes(value)) return "natuur";
  return null;
}

async function photon(q: string, lang: string): Promise<Feature[] | null> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=12&lang=${lang}`;
  const res = await fetch(url, { headers: { "User-Agent": UA, Referer: "https://devakantieplanner.nl" }, next: { revalidate: WEEK } });
  if (!res.ok) {
    console.error(`plaatsen: photon ${lang} ${res.status} ${(await res.text()).slice(0, 200)}`);
    return null;
  }
  const j = (await res.json()) as { features?: Feature[] };
  return j.features ?? [];
}

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  if (q.length < 2) return NextResponse.json({ places: [] });
  let features: Feature[] | null = null;
  try {
    // Nederlandse namen als de dienst die heeft, anders Engels (beter leesbaar dan bijvoorbeeld Grieks schrift).
    features = (await photon(q, "nl")) ?? (await photon(q, "en"));
  } catch (e) {
    console.error("plaatsen: photon fout", e);
    features = null;
  }
  // Bekende vakantiebestemmingen met hun Nederlandse naam eerst (Kreta, Toscane, Gardameer…).
  const popular = popularMatches(q);
  if (!features && popular.length === 0) return NextResponse.json({ places: [], error: "Zoeken lukt nu niet" }, { status: 502 });

  const seen = new Set<string>(popular.map((p) => `${p.label}|${p.detail}`));
  const places: PlaceSuggestion[] = [...popular];
  // Hetzelfde gebied niet nog eens met een Engelse naam laten zien.
  const near = (lat: number, lon: number) => popular.some((p) => Math.abs(p.lat - lat) < 0.6 && Math.abs(p.lon - lon) < 0.8);
  for (const f of features ?? []) {
    const p = f.properties;
    const kind = kindOf(p.osm_key, p.osm_value);
    if (!kind || !p.name) continue;
    const country = countryNl(p.countrycode, p.country);
    const label = kind === "land" ? country || p.name : [p.name, country].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
    const area = [kind === "camping" || kind === "verblijf" ? p.city : "", p.state !== p.name ? p.state : "", kind === "land" ? "" : country];
    const detail = area.filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
    const key = `${label}|${detail}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const [lon, lat] = f.geometry.coordinates;
    if ((kind === "regio" || kind === "natuur" || kind === "land") && near(lat, lon)) continue;
    places.push({ label, detail, kind, lat: Math.round(lat * 1e4) / 1e4, lon: Math.round(lon * 1e4) / 1e4 });
    if (places.length === 6) break;
  }
  return NextResponse.json({ places }, { headers: { "Cache-Control": `public, s-maxage=${WEEK}, stale-while-revalidate=${WEEK}` } });
}
