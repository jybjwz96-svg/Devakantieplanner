import { NextResponse } from "next/server";
import { CLIMATE_YEARS, fetchClimate } from "@/lib/climate";

// Klimaatgemiddelden per maand: géén weersverwachting, maar wat je normaal mag verwachten in die maand.
export const revalidate = 2592000;

export async function GET(req: Request) {
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat"));
  const lon = Number(u.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Ongeldige plaats" }, { status: 400 });
  }
  try {
    const months = await fetchClimate(lat, lon);
    return NextResponse.json({ months, years: `${CLIMATE_YEARS.first}-${CLIMATE_YEARS.last}` }, { headers: { "Cache-Control": "public, s-maxage=2592000, stale-while-revalidate=2592000" } });
  } catch {
    return NextResponse.json({ error: "Klimaatgegevens niet bereikbaar" }, { status: 502 });
  }
}
