/**
 * "Verras me": een bestemming die past bij het soort vakantie én bij de maand.
 * Welke plekken in aanmerking komen, staat in popularPlaces (waar een plek om bekend staat);
 * of het in die maand echt warm genoeg (of koud genoeg) is, toetsen we aan echte klimaatcijfers.
 */
import type { Tag } from "@/lib/popularPlaces";
import type { ClimateMonth } from "@/lib/weather";

interface Rule {
  any: Tag[];
  without?: Tag[];
  /** Gewone middagtemperatuur die past, in graden */
  min: number;
  max: number;
}

const RULES: Record<string, Rule> = {
  kamperen: { any: ["kamp"], without: ["vlieg"], min: 18, max: 32 },
  camper: { any: ["kamp"], without: ["vlieg"], min: 16, max: 32 },
  strandvakantie: { any: ["zon"], min: 25, max: 38 },
  vliegvakantie: { any: ["zon", "stad", "natuur"], min: 22, max: 36 },
  gezinsvakantie: { any: ["kamp", "zon"], min: 20, max: 32 },
  roadtrip: { any: ["kamp", "natuur"], without: ["vlieg"], min: 14, max: 32 },
  wintersport: { any: ["ski"], min: -20, max: 8 },
  stedentrip: { any: ["stad"], min: 6, max: 31 },
  "weekendje-weg": { any: ["dicht"], min: -5, max: 32 },
  festival: { any: ["stad", "dicht"], min: 10, max: 32 },
};

export const ruleFor = (type: string): Rule => RULES[type] ?? RULES.kamperen;

/** 0 = past precies; hoger = hoeveel graden het ernaast zit. */
export function misfit(type: string, c: ClimateMonth | null | undefined): number {
  if (!c) return 99;
  const r = ruleFor(type);
  return c.max < r.min ? r.min - c.max : c.max > r.max ? c.max - r.max : 0;
}

/** Korte hint zonder de naam te verraden. */
export function teaser(tags: Tag[]): string[] {
  const out: string[] = [];
  out.push(tags.includes("vlieg") ? "✈️ Je vliegt erheen" : tags.includes("dicht") ? "🚗 Binnen een paar uur rijden" : "🚗 Met de auto te doen");
  if (tags.includes("ski")) out.push("⛷️ Bergen en sneeuw");
  else if (tags.includes("zon")) out.push("🏖️ Zon, zee en strand");
  else if (tags.includes("stad")) out.push("🏛️ Een mooie stad");
  else if (tags.includes("natuur")) out.push("🌲 Veel natuur");
  else if (tags.includes("kamp")) out.push("⛺ Heerlijk kamperen");
  return out;
}
