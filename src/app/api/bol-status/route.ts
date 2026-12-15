import { NextResponse } from "next/server";
import { bestBolProducts, bolStatus } from "@/lib/bolCatalog";
import { shopBySlug } from "@/lib/shop";

// Controle of de bol-koppeling werkt. Geeft nooit sleutels terug, alleen welke stap lukt.
// ?categorie=camping: per idee hoeveel passende producten bol geeft (of welke fout).
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("categorie");
  const c = slug ? shopBySlug(slug) : null;
  if (!c) return NextResponse.json(await bolStatus(), { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  const out: Record<string, string> = {};
  for (const item of c.sections.flatMap((s) => s.items)) {
    try {
      const list = await bestBolProducts(item.q);
      out[item.q] = `${list.length} (${list.filter((p) => p.image).length} met foto)${list[0] ? `: ${list[0].title.slice(0, 50)}` : ""}`;
    } catch (e) {
      out[item.q] = `fout: ${(e as Error).message}`;
    }
  }
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
