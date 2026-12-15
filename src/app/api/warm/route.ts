import { NextResponse } from "next/server";
import { fetchForecast } from "@/lib/metForecast";
import { WARM_PLACES, warmEdition, type WarmPlace } from "@/lib/warm";

// Waar is het de komende week warm? Eén keer per dag (om 18:00) opnieuw berekend en daarna uit de cache.
export const dynamic = "force-dynamic";

let memo: { edition: string; places: WarmPlace[] } | null = null;

export async function GET() {
  const { edition, secondsLeft } = warmEdition();
  if (memo?.edition !== edition) {
    const results = await Promise.all(
      WARM_PLACES.map(async (p) => {
        try {
          const f = await fetchForecast(p.lat, p.lon, 3600);
          const days = f.days.slice(1, 8); // vanaf morgen, een week
          if (days.length < 3) return null;
          const max = Math.round(days.reduce((s, d) => s + d.max, 0) / days.length);
          const sym = days.map((d) => d.symbol).sort((a, b) => days.filter((d) => d.symbol === b).length - days.filter((d) => d.symbol === a).length)[0];
          return { name: p.name, country: p.country, max, dry: days.filter((d) => d.rain < 1).length, days: days.length, symbol: sym } satisfies WarmPlace;
        } catch {
          return null;
        }
      }),
    );
    const places = results.filter((x): x is WarmPlace => x !== null).sort((a, b) => b.max + b.dry * 0.5 - (a.max + a.dry * 0.5));
    if (places.length === 0) return NextResponse.json({ places: [] }, { status: 502 });
    memo = { edition, places };
  }
  return NextResponse.json(
    { edition, places: memo.places.slice(0, 8) },
    { headers: { "Cache-Control": `public, s-maxage=${Math.max(60, secondsLeft)}, stale-while-revalidate=600` } },
  );
}
