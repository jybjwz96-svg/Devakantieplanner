import { NextResponse } from "next/server";

// Bestemming omzetten naar coördinaten via OpenStreetMap Nominatim.
// Volgens hun gebruiksregels: herkenbare User-Agent, weinig verzoeken (eenmalig per bestemming, en gecachet),
// en naamsvermelding van OpenStreetMap op de site.
const UA = "DeVakantieplanners/1.0 (+https://devakantieplanner.vercel.app)";

export const revalidate = 86400;

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 120);
  if (q.length < 2) return NextResponse.json({ error: "Vul een bestemming in" }, { status: 400 });
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=nl&q=${encodeURIComponent(q)}`;
  let res: Response;
  try {
    res = await fetch(url, { headers: { "User-Agent": UA, Referer: "https://devakantieplanner.vercel.app" }, next: { revalidate: 86400 } });
  } catch {
    return NextResponse.json({ error: "Zoeken lukt nu niet" }, { status: 502 });
  }
  if (!res.ok) return NextResponse.json({ error: "Zoeken lukt nu niet" }, { status: 502 });
  const [hit] = (await res.json()) as { lat: string; lon: string; display_name: string; name?: string }[];
  if (!hit) return NextResponse.json({ error: "Deze plaats kunnen we niet vinden" }, { status: 404 });
  const parts = hit.display_name.split(",").map((p) => p.trim());
  const name = [hit.name || parts[0], parts[parts.length - 1]].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
  return NextResponse.json(
    { name, lat: Number(hit.lat), lon: Number(hit.lon), query: q },
    { headers: { "Cache-Control": "public, s-maxage=86400" } },
  );
}
