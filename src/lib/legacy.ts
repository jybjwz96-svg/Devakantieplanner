"use client";

/**
 * Oude planningen (eerste versie van de site) omzetten naar vakanties.
 * - Opgeslagen op het apparaat onder vakantieplanners:plan:<type>
 * - Deellinks /vakanties/<type>#p=<code>
 */
import { createTrip, type Trip } from "./trip";
import { itemKey, itemPersons, tripTypeBySlug, visibleCategories, type Settings, type TripType } from "./trips";

interface OldPlan {
  settings?: Partial<Settings>;
  checked?: unknown;
}

function convert(type: TripType, old: OldPlan): Trip {
  const trip = createTrip(type, { settings: old.settings as Settings });
  const oldChecked = Array.isArray(old.checked) ? old.checked.filter((x): x is string => typeof x === "string") : [];
  const checked = new Set<string>();
  const cats = visibleCategories(type, trip.settings);
  for (const id of oldChecked) {
    const [cat, item] = id.split(":");
    const c = cats.find((x) => x.id === cat);
    const i = c?.items.find((x) => x.id === item);
    const who = i ? itemPersons(i, trip.settings) : [];
    if (who.length) who.forEach((p) => checked.add(itemKey(cat, item, p)));
    else checked.add(id);
  }
  return { ...trip, checked: [...checked] };
}

export function legacyLocalPlans(): Trip[] {
  const out: Trip[] = [];
  try {
    for (const slug of ["kamperen", "wintersport", "strandvakantie"]) {
      const raw = localStorage.getItem(`vakantieplanners:plan:${slug}`);
      const type = tripTypeBySlug(slug);
      if (raw && type) out.push(convert(type, JSON.parse(raw) as OldPlan));
    }
  } catch {
    // kapotte oude gegevens: overslaan
  }
  return out;
}

export function clearLegacy(slug: string) {
  try {
    localStorage.removeItem(`vakantieplanners:plan:${slug}`);
  } catch {
    // niets aan te doen
  }
}

export function legacyShare(slug: string, code: string): Trip | null {
  const type = tripTypeBySlug(slug);
  if (!type) return null;
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as { s?: Partial<Settings>; c?: unknown };
    return convert(type, { settings: data.s, checked: data.c });
  } catch {
    return null;
  }
}
