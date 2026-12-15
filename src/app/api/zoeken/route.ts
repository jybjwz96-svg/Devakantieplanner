import { NextResponse } from "next/server";
import { bestBolProducts, bolCatalogConfigured } from "@/lib/bolCatalog";

// Zelf zoeken in de vakantiewinkel: echte producten van bol (foto, titel, sterren, prijs van dit moment).
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").replace(/[!|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ error: "Typ minstens 2 letters" }, { status: 400 });
  if (!bolCatalogConfigured()) return NextResponse.json({ q, products: [], configured: false });
  try {
    const products = (await bestBolProducts(q)).filter((p) => p.image);
    return NextResponse.json(
      { q, products, configured: true, checked: new Date().toISOString() },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600" } },
    );
  } catch {
    return NextResponse.json({ q, products: [], configured: true, failed: true }, { status: 502 });
  }
}
