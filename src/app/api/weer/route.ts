import { NextResponse } from "next/server";
import { fetchForecast } from "@/lib/metForecast";

// Alles loopt via deze route, met afgeronde coördinaten en een cache van een half uur (bescheiden gebruik van MET Norway).
export const revalidate = 1800;

export async function GET(req: Request) {
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat"));
  const lon = Number(u.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Ongeldige plaats" }, { status: 400 });
  }
  try {
    const body = await fetchForecast(lat, lon);
    return NextResponse.json(body, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
  } catch {
    return NextResponse.json({ error: "Weer niet bereikbaar" }, { status: 502 });
  }
}
