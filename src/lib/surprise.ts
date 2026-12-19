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
  /** Hoeveel regen (mm per maand) nog prettig is; standaard maakt het niet uit */
  rain?: number;
}

const RULES: Record<string, Rule> = {
  kamperen: { any: ["kamp"], without: ["vlieg"], min: 18, max: 32, rain: 120 },
  camper: { any: ["kamp"], without: ["vlieg"], min: 16, max: 32 },
  strandvakantie: { any: ["zon"], min: 25, max: 38, rain: 90 },
  vliegvakantie: { any: ["zon", "stad", "natuur"], min: 22, max: 36, rain: 110 },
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
  const temp = c.max < r.min ? r.min - c.max : c.max > r.max ? c.max - r.max : 0;
  const wet = r.rain && c.rain > r.rain ? Math.ceil((c.rain - r.rain) / 25) : 0;
  return temp + wet;
}

/** Korte hint zonder de naam te verraden. */
export function teaser(tags: Tag[], type = ""): string[] {
  const out: string[] = [];
  // Eerst het kenmerk waar je bij dit soort vakantie voor komt (een stedentrip naar Marrakech is geen strandvakantie).
  const order: Tag[] = type === "stedentrip" || type === "festival" ? ["stad", "ski", "zon", "natuur", "kamp"] : ["ski", "zon", "stad", "natuur", "kamp"];
  out.push(tags.includes("vlieg") ? "✈️ Je vliegt erheen" : tags.includes("dicht") ? "🚗 Binnen een paar uur rijden" : "🚗 Met de auto te doen");
  const LABEL: Partial<Record<Tag, string>> = { ski: "⛷️ Bergen en sneeuw", zon: "🏖️ Zon, zee en strand", stad: "🏛️ Een mooie stad", natuur: "🌲 Veel natuur", kamp: "⛺ Heerlijk kamperen" };
  const first = order.find((t) => tags.includes(t));
  if (first) out.push(LABEL[first]!);
  return out;
}

/** Kan dit type ook buiten Europa? (Kamperen, camper, roadtrip en weekendje weg doe je met de auto.) */
export const canGoFar = (type: string) => type !== "wintersport" && !(ruleFor(type).without ?? []).includes("vlieg") && !ruleFor(type).any.every((t) => t === "dicht");
