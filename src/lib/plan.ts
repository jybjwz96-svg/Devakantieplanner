import { cleanSettings, type Settings, type TripType } from "./trips";

/** Wat we van een planning bewaren: instellingen en wat is afgevinkt. */
export interface SavedPlan {
  slug: string;
  settings: Settings;
  checked: string[];
  updated: number;
}

const KEY = (slug: string) => `vakantieplanners:plan:${slug}`;

export function loadPlan(trip: TripType): SavedPlan | null {
  try {
    const raw = localStorage.getItem(KEY(trip.slug));
    if (!raw) return null;
    return normalize(JSON.parse(raw), trip);
  } catch {
    return null;
  }
}

export function savePlan(plan: SavedPlan) {
  try {
    localStorage.setItem(KEY(plan.slug), JSON.stringify(plan));
  } catch {
    // opslag vol of uitgezet: de planning werkt dan alleen zolang de pagina open is
  }
}

export function removePlan(slug: string) {
  try {
    localStorage.removeItem(KEY(slug));
  } catch {
    // niets aan te doen
  }
}

function normalize(raw: unknown, trip: TripType): SavedPlan | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<SavedPlan>;
  return {
    slug: trip.slug,
    settings: cleanSettings(r.settings, trip.defaults),
    checked: Array.isArray(r.checked) ? r.checked.filter((x): x is string => typeof x === "string").slice(0, 1000) : [],
    updated: typeof r.updated === "number" ? r.updated : Date.now(),
  };
}

/* ---------- deellink: de hele planning zit in het stukje na # (komt nooit op de server) ---------- */

interface ShareData {
  s: Settings;
  c: string[];
}

export function encodeShare(plan: SavedPlan): string {
  const json = JSON.stringify({ s: plan.settings, c: plan.checked } satisfies ShareData);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(code: string, trip: TripType): SavedPlan | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as Partial<ShareData>;
    return normalize({ settings: data.s, checked: data.c, updated: Date.now() }, trip);
  } catch {
    return null;
  }
}
