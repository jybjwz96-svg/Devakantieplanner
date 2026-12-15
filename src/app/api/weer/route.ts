import { NextResponse } from "next/server";
import type { WeatherDay, WeatherResult } from "@/lib/weather";

// Weerdata van MET Norway (api.met.no), gratis ook voor commercieel gebruik onder CC BY 4.0.
// Hun voorwaarden vragen een herkenbare User-Agent met contactgegevens, en bescheiden gebruik:
// daarom loopt alles via deze route, met afgeronde coördinaten en een cache van een half uur.
const UA = "DeVakantieplanners/1.0 (+https://devakantieplanner.vercel.app)";

export const revalidate = 1800;

interface Series {
  time: string;
  data: {
    instant: { details: { air_temperature?: number } };
    next_1_hours?: { summary: { symbol_code: string }; details?: { precipitation_amount?: number } };
    next_6_hours?: { summary: { symbol_code: string }; details?: { precipitation_amount?: number } };
  };
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat"));
  const lon = Number(u.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Ongeldige plaats" }, { status: 400 });
  }
  // Max. 4 decimalen (vraagt MET), 2 is ruim genoeg voor een vakantieplaats en geeft betere cache-treffers.
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`;
  let res: Response;
  try {
    res = await fetch(url, { headers: { "User-Agent": UA }, next: { revalidate: 1800 } });
  } catch {
    return NextResponse.json({ error: "Weer niet bereikbaar" }, { status: 502 });
  }
  if (!res.ok) return NextResponse.json({ error: "Weer niet bereikbaar" }, { status: 502 });
  const json = (await res.json()) as { properties?: { timeseries?: Series[] } };
  const series = json.properties?.timeseries ?? [];

  // Ongeveer de lokale tijd op de bestemming (tijdzone uit de lengtegraad), genoeg om dagen in te delen.
  const offset = Math.round(lon / 15) * 3600000;
  const byDay = new Map<string, { temps: number[]; rain: number; symbols: { s: string; h: number }[] }>();
  for (const t of series) {
    const local = new Date(new Date(t.time).getTime() + offset);
    const day = local.toISOString().slice(0, 10);
    const hour = local.getUTCHours();
    const d = byDay.get(day) ?? { temps: [], rain: 0, symbols: [] };
    const temp = t.data.instant.details.air_temperature;
    if (typeof temp === "number") d.temps.push(temp);
    const next = t.data.next_1_hours ?? t.data.next_6_hours;
    if (t.data.next_1_hours) d.rain += t.data.next_1_hours.details?.precipitation_amount ?? 0;
    else if (t.data.next_6_hours && hour % 6 === 0) d.rain += t.data.next_6_hours.details?.precipitation_amount ?? 0;
    if (next) d.symbols.push({ s: next.summary.symbol_code, h: hour });
    byDay.set(day, d);
  }
  const days: WeatherDay[] = [...byDay.entries()]
    .filter(([, d]) => d.temps.length >= 2 && d.symbols.length)
    .map(([date, d]) => {
      // Het weerbeeld van rond het middaguur zegt het meest over de dag.
      const mid = d.symbols.reduce((a, b) => (Math.abs(b.h - 13) < Math.abs(a.h - 13) ? b : a));
      return { date, max: Math.round(Math.max(...d.temps)), min: Math.round(Math.min(...d.temps)), rain: Math.round(d.rain * 10) / 10, symbol: mid.s.replace(/_(day|night|polartwilight)$/, "") };
    })
    .slice(0, 10);

  const first = series[0];
  const now = first && typeof first.data.instant.details.air_temperature === "number"
    ? { temp: Math.round(first.data.instant.details.air_temperature), symbol: (first.data.next_1_hours ?? first.data.next_6_hours)?.summary.symbol_code.replace(/_(day|night|polartwilight)$/, "") ?? "" }
    : null;

  const body: WeatherResult = { now, days };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
}
