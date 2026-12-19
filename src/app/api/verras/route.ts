import { NextResponse } from "next/server";
import { fetchClimate } from "@/lib/climate";
import { placesWithTags } from "@/lib/popularPlaces";
import { misfit, ruleFor, teaser } from "@/lib/surprise";

// "Verras me": kies een paar plekken die passen bij het type vakantie, toets er tot 12 aan het normale weer in die maand,
// en geef er één terug. Klimaatcijfers worden een maand bewaard, dus na de eerste keer gaat dit snel.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const type = (u.searchParams.get("type") ?? "kamperen").slice(0, 40);
  const month = Math.min(12, Math.max(1, Number(u.searchParams.get("maand")) || new Date().getMonth() + 1));
  const skip = new Set((u.searchParams.get("niet") ?? "").split("|").slice(0, 40));
  const r = u.searchParams.get("regio");
  const region = r === "europa" || r === "ver" ? r : undefined;
  const rule = ruleFor(type);
  let pool = placesWithTags(rule.any, rule.without, region).filter((p) => !skip.has(p.label));
  if (pool.length === 0) pool = placesWithTags(rule.any, rule.without, region); // alles al gezien: opnieuw beginnen
  if (pool.length === 0) return NextResponse.json({ error: "Voor dit soort vakantie hebben we daar nog geen bestemmingen." }, { status: 404 });
  const picks = pool.sort(() => Math.random() - 0.5).slice(0, 12);
  const results = await Promise.allSettled(picks.map((p) => fetchClimate(p.lat, p.lon)));
  const scored = picks.map((p, i) => {
    const r = results[i];
    const c = r.status === "fulfilled" ? r.value[month - 1] : null;
    return { p, c, off: misfit(type, c) };
  });
  const withData = scored.filter((s) => s.c);
  if (withData.length === 0) return NextResponse.json({ error: "Even geen verrassing beschikbaar. Probeer het zo nog eens." }, { status: 502 });
  const good = withData.filter((s) => s.off === 0);
  const best = good.length ? good[Math.floor(Math.random() * good.length)] : withData.sort((a, b) => a.off - b.off)[0];
  const { tags, ...place } = best.p;
  return NextResponse.json(
    { place, tags, month, climate: best.c, fits: best.off === 0, hints: teaser(tags, type) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
