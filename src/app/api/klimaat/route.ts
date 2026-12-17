import { NextResponse } from "next/server";
import type { ClimateMonth } from "@/lib/weather";

// Klimaatgemiddelden per maand (meerjarig gemiddelde) van NASA POWER: gratis en vrij te gebruiken.
// Dit is géén weersverwachting, maar wat je normaal mag verwachten in die maand.
// Klimaat verandert niet van dag tot dag: een maand bewaren is ruim voldoende.
const MONTH = 2592000;
const KEYS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export const revalidate = 2592000;

export async function GET(req: Request) {
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat"));
  const lon = Number(u.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Ongeldige plaats" }, { status: 400 });
  }
  // Het rooster van NASA POWER is grof (±50 km): één decimaal is genoeg en geeft veel cache-treffers.
  const url = `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M_MAX,T2M_MIN,PRECTOTCORR&community=AG&latitude=${lat.toFixed(1)}&longitude=${lon.toFixed(1)}&format=JSON`;
  try {
    const res = await fetch(url, { next: { revalidate: MONTH } });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { properties?: { parameter?: Record<string, Record<string, number>> } };
    const p = j.properties?.parameter;
    const ok = (v: unknown): v is number => typeof v === "number" && v > -900;
    const months: (ClimateMonth | null)[] = KEYS.map((k, i) => {
      const max = p?.T2M_MAX?.[k];
      const min = p?.T2M_MIN?.[k];
      const rain = p?.PRECTOTCORR?.[k];
      if (!ok(max) || !ok(min) || !ok(rain)) return null;
      const days = new Date(2001, i + 1, 0).getDate();
      return { max: Math.round(max), min: Math.round(min), rain: Math.round(rain * days) };
    });
    if (months.every((m) => m === null)) throw new Error("leeg");
    return NextResponse.json({ months }, { headers: { "Cache-Control": `public, s-maxage=${MONTH}, stale-while-revalidate=${MONTH}` } });
  } catch {
    return NextResponse.json({ error: "Klimaatgegevens niet bereikbaar" }, { status: 502 });
  }
}
