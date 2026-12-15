import { NextResponse } from "next/server";
import { bolStatus, topProducts } from "@/lib/bolCatalog";
import { shopBySlug } from "@/lib/shop";

// Controle of de bol-koppeling werkt. Geeft nooit sleutels terug, alleen welke stap lukt.
// ?categorie=camping: per idee hoeveel passende producten bol geeft (of welke fout).
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("categorie");
  const c = slug ? shopBySlug(slug) : null;
  if (!c) return NextResponse.json(await bolStatus(), { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  // Precies wat de winkelpagina kiest: idee → product, prijs en sterren.
  const items = c.sections.flatMap((s) => s.items);
  const picks = await topProducts(items.map((i) => i.q));
  const out: Record<string, string> = {};
  for (const item of items) {
    const p = picks.get(item.q);
    out[item.name] = p ? `${p.title.slice(0, 80)} | ${p.price ?? "-"} | ${p.rating ?? "-"}` : "GEEN PRODUCT";
  }
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
