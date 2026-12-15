import { cleanSettings, persons, tripTypeBySlug, type Settings, type TripType } from "./trips";

/** Eén vakantie zoals hij in de database en op het apparaat staat. */
export interface Trip {
  id: string;
  type: string;
  name: string;
  destination: string;
  /** ISO-datum (jjjj-mm-dd) of leeg */
  start: string;
  end: string;
  description: string;
  settings: Settings;
  travelers: string[];
  checked: string[];
  custom: CustomItem[];
  activities: Activity[];
  budget: { target: number; items: BudgetItem[] };
  notes: string;
  photos: Photo[];
  coverPhotoId: string;
  created: number;
}

export interface CustomItem {
  id: string;
  name: string;
}

export interface Activity {
  id: string;
  /** Dagnummer (0 = eerste dag) of -1 voor ideeën zonder dag */
  day: number;
  time: string;
  title: string;
  description: string;
  cost: number;
  photoId: string;
}

export const BUDGET_CATEGORIES = [
  { id: "vervoer", label: "Vervoer", emoji: "🚗", color: "#1d6a85" },
  { id: "verblijf", label: "Verblijf", emoji: "🏡", color: "#e08a3c" },
  { id: "eten", label: "Eten en drinken", emoji: "🍽️", color: "#6f9a5b" },
  { id: "uitjes", label: "Uitjes", emoji: "🎡", color: "#c4566b" },
  { id: "overig", label: "Overig", emoji: "🛍️", color: "#8a7a6b" },
] as const;
export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number]["id"];

export interface BudgetItem {
  id: string;
  label: string;
  category: BudgetCategory;
  amount: number;
  paid: boolean;
}

export interface Photo {
  id: string;
  /** Pad in de opslag (fotos/<vakantie-id>/<foto-id>.jpg) */
  path: string;
  caption: string;
  w: number;
  h: number;
}

/** Lange, willekeurige id: wie hem niet heeft, kan de vakantie niet vinden. */
export function newId(len = 22): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/** Namen van de reizigers: eerst de volwassenen, dan de kinderen. Bestaande namen blijven staan. */
export function defaultTravelers(s: Settings, existing: string[] = [], oldAdults = existing.length): string[] {
  const adults = existing.slice(0, oldAdults);
  const kids = existing.slice(oldAdults);
  return [
    ...Array.from({ length: s.adults }, (_, i) => adults[i] || `Volwassene ${i + 1}`),
    ...Array.from({ length: s.kids }, (_, i) => kids[i] || `Kind ${i + 1}`),
  ];
}

export function createTrip(type: TripType, input: Partial<Trip> = {}): Trip {
  const settings = cleanSettings(input.settings, type.defaults);
  return {
    id: newId(),
    type: type.slug,
    name: input.name?.trim() || `Onze ${type.name.toLowerCase()}`,
    destination: input.destination?.trim() ?? "",
    start: input.start ?? "",
    end: input.end ?? "",
    description: input.description ?? "",
    settings,
    travelers: input.travelers?.length === persons(settings) ? input.travelers : defaultTravelers(settings),
    checked: input.checked ?? [],
    custom: [],
    activities: [],
    budget: { target: 0, items: [] },
    notes: "",
    photos: [],
    coverPhotoId: "",
    created: Date.now(),
  };
}

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");
const numOr = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const arr = <T,>(v: unknown, map: (x: Record<string, unknown>) => T | null, max = 500): T[] =>
  Array.isArray(v) ? v.slice(0, max).flatMap((x) => (x && typeof x === "object" ? [map(x as Record<string, unknown>)].filter((y): y is T => y !== null) : [])) : [];
const isoDate = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");

/** Gegevens uit de database of een link altijd netjes maken: nooit vertrouwen op wat binnenkomt. */
export function normalizeTrip(raw: unknown, id: string): Trip | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const type = tripTypeBySlug(str(r.type)) ?? tripTypeBySlug("kamperen")!;
  const settings = cleanSettings(r.settings as Partial<Settings>, type.defaults);
  const names = Array.isArray(r.travelers) ? r.travelers.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 40)) : [];
  const budget = (r.budget && typeof r.budget === "object" ? r.budget : {}) as Record<string, unknown>;
  return {
    id,
    type: type.slug,
    name: str(r.name, 120) || `Onze ${type.name.toLowerCase()}`,
    destination: str(r.destination, 120),
    start: isoDate(r.start),
    end: isoDate(r.end),
    description: str(r.description, 1000),
    settings,
    travelers: names.length === persons(settings) ? names : defaultTravelers(settings, names, Math.min(names.length, settings.adults)),
    checked: Array.isArray(r.checked) ? r.checked.filter((x): x is string => typeof x === "string").slice(0, 3000) : [],
    custom: arr(r.custom, (x) => (str(x.id) && str(x.name) ? { id: str(x.id, 40), name: str(x.name, 120) } : null), 200),
    activities: arr(r.activities, (x) =>
      str(x.id) && str(x.title)
        ? { id: str(x.id, 40), day: Math.round(numOr(x.day, -1)), time: str(x.time, 5), title: str(x.title, 120), description: str(x.description, 1000), cost: Math.max(0, numOr(x.cost)), photoId: str(x.photoId, 40) }
        : null,
    ),
    budget: {
      target: Math.max(0, numOr(budget.target)),
      items: arr(budget.items, (x) => {
        const cat = BUDGET_CATEGORIES.find((c) => c.id === x.category)?.id ?? "overig";
        return str(x.id) && str(x.label) ? { id: str(x.id, 40), label: str(x.label, 120), category: cat, amount: Math.max(0, numOr(x.amount)), paid: x.paid === true } : null;
      }),
    },
    notes: str(r.notes, 20000),
    photos: arr(r.photos, (x) =>
      str(x.id) && str(x.path) ? { id: str(x.id, 40), path: str(x.path, 200), caption: str(x.caption, 200), w: numOr(x.w, 4), h: numOr(x.h, 3) } : null,
    ),
    coverPhotoId: str(r.coverPhotoId, 40),
    created: numOr(r.created, Date.now()),
  };
}

/* ---------- datums ---------- */

const DAY = 86400000;
export const parseDate = (iso: string) => (iso ? new Date(`${iso}T12:00:00`) : null);

/** Aantal nachten uit de reisdata, of null als die (nog) niet kloppen. */
export function nightsFromDates(start: string, end: string): number | null {
  const a = parseDate(start);
  const b = parseDate(end);
  if (!a || !b) return null;
  const n = Math.round((b.getTime() - a.getTime()) / DAY);
  return n >= 1 ? n : null;
}

export function daysUntil(iso: string, now = new Date()): number | null {
  const d = parseDate(iso);
  if (!d) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  return Math.round((d.getTime() - today.getTime()) / DAY);
}

export function addDays(iso: string, n: number): Date | null {
  const d = parseDate(iso);
  return d ? new Date(d.getTime() + n * DAY) : null;
}

export const fmtDate = (d: Date | null, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) =>
  d ? d.toLocaleDateString("nl-NL", opts) : "";

export const euro = (n: number) => n.toLocaleString("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0 });

/** Aantal dagen in de dagplanning. */
export const dayCount = (t: Trip) => t.settings.nights + 1;
