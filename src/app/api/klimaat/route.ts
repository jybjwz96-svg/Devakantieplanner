import { NextResponse } from "next/server";
import type { ClimateMonth } from "@/lib/weather";

// Klimaatgemiddelden per maand (gemiddelde over 10 jaar) van NASA POWER: gratis en vrij te gebruiken.
// Dit is géén weersverwachting, maar wat je normaal mag verwachten in die maand.
// Klimaat verandert niet van dag tot dag: een maand bewaren is ruim voldoende.
const MONTH = 2592000;
const FIRST = 2015;
const LAST = 2024;

export const revalidate = 2592000;

export async function GET(req: Request) {
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat"));
  const lon = Number(u.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Ongeldige plaats" }, { status: 400 });
  }
  // Het rooster van NASA POWER is grof (±50 km): één decimaal is genoeg en geeft veel cache-treffers.
  // We nemen de dagwaarden van 10 hele jaren en middelen zelf: de maandcijfers van NASA geven de uitschieters
  // (heetste middag van de maand), niet de gewone middagtemperatuur.
  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN,PRECTOTCORR&community=AG&latitude=${lat.toFixed(1)}&longitude=${lon.toFixed(1)}&start=${FIRST}0101&end=${LAST}1231&format=JSON`;
  try {
    const res = await fetch(url, { next: { revalidate: MONTH } });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { properties?: { parameter?: Record<string, Record<string, number>> } };
    const p = j.properties?.parameter;
    const ok = (v: unknown): v is number => typeof v === "number" && v > -900;
    const sum = Array.from({ length: 12 }, () => ({ max: 0, nMax: 0, min: 0, nMin: 0, rain: 0, nRain: 0 }));
    for (const [day, max] of Object.entries(p?.T2M_MAX ?? {})) {
      const s = sum[Number(day.slice(4, 6)) - 1];
      if (!s) continue;
      if (ok(max)) (s.max += max), s.nMax++;
      const min = p?.T2M_MIN?.[day];
      if (ok(min)) (s.min += min), s.nMin++;
      const rain = p?.PRECTOTCORR?.[day];
      if (ok(rain)) (s.rain += rain), s.nRain++;
    }
    const months: (ClimateMonth | null)[] = sum.map((s, i) => {
      if (s.nMax < 100 || s.nMin < 100 || s.nRain < 100) return null;
      const days = new Date(2001, i + 1, 0).getDate();
      return { max: Math.round(s.max / s.nMax), min: Math.round(s.min / s.nMin), rain: Math.round((s.rain / s.nRain) * days) };
    });
    if (months.every((m) => m === null)) throw new Error("leeg");
    return NextResponse.json({ months, years: `${FIRST}-${LAST}` }, { headers: { "Cache-Control": `public, s-maxage=${MONTH}, stale-while-revalidate=${MONTH}` } });
  } catch {
    return NextResponse.json({ error: "Klimaatgegevens niet bereikbaar" }, { status: 502 });
  }
}
