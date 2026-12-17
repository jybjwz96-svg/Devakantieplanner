import "server-only";
import type { ClimateMonth } from "@/lib/weather";

// Normaal weer per maand, uit de dagwaarden van NASA POWER (gratis en vrij te gebruiken) over 10 hele jaren.
// We middelen zelf: de maandcijfers van NASA geven de uitschieters (heetste middag van de maand),
// niet de gewone middagtemperatuur. Klimaat verandert niet van dag tot dag: een maand bewaren is ruim voldoende.
export const CLIMATE_YEARS = { first: 2015, last: 2024 };
const MONTH = 2592000;

export async function fetchClimate(lat: number, lon: number): Promise<(ClimateMonth | null)[]> {
  // Het rooster van NASA POWER is grof (±50 km): één decimaal is genoeg en geeft veel cache-treffers.
  const { first, last } = CLIMATE_YEARS;
  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN,PRECTOTCORR&community=AG&latitude=${lat.toFixed(1)}&longitude=${lon.toFixed(1)}&start=${first}0101&end=${last}1231&format=JSON`;
  const res = await fetch(url, { next: { revalidate: MONTH }, signal: AbortSignal.timeout(9000) });
  if (!res.ok) throw new Error(`klimaat: ${res.status}`);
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
  const months = sum.map((s, i) => {
    if (s.nMax < 100 || s.nMin < 100 || s.nRain < 100) return null;
    const days = new Date(2001, i + 1, 0).getDate();
    return { max: Math.round(s.max / s.nMax), min: Math.round(s.min / s.nMin), rain: Math.round((s.rain / s.nRain) * days) };
  });
  if (months.every((m) => m === null)) throw new Error("klimaat: leeg");
  return months;
}
