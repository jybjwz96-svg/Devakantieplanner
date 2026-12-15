import { NextResponse } from "next/server";
import { topProducts } from "@/lib/bolCatalog";
import { shopForType } from "@/lib/shop";

// Producttips bij een vakantietype (voor het tabblad Inspiratie in je vakantie). Elk uur vers.
export const revalidate = 3600;

export async function GET(req: Request) {
  const type = new URL(req.url).searchParams.get("type") ?? "";
  const cats = shopForType(type).slice(0, 3);
  // Per categorie de eerste ideeën uit het eerste lijstje: samen 8 tips.
  const items = cats.flatMap((c) => c.sections[0].items.slice(0, 3).map((item) => ({ ...item, category: c.slug, categoryTitle: c.title }))).slice(0, 8);
  const products = await topProducts(items.map((i) => i.q));
  const out = items.flatMap((i) => {
    const p = products.get(i.q);
    return p ? [{ item: i, product: p }] : [];
  });
  return NextResponse.json(
    { products: out, categories: cats.map((c) => ({ slug: c.slug, title: c.title, short: c.short, image: c.image })), checked: new Date().toISOString() },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600" } },
  );
}
