import "server-only";
import { tripTypeBySlug } from "./trips";

/**
 * Korte samenvatting van een vakantie voor de voorvertoning van een gedeelde link (WhatsApp, iMessage, mail).
 * Zo ziet een reisgenoot meteen "Zomer op Kreta · 12 – 26 juli" in plaats van een algemene tekst.
 * Alleen naam, type, bestemming en data: nooit namen van reizigers, notities of foto's.
 */
export interface TripPreview {
  name: string;
  type: string;
  destination: string;
  dates: string;
}

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

const str = (v: unknown, max = 80) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** "12 – 26 juli 2027", "30 juli – 3 augustus 2027" of "12 juli 2027". */
export function formatDates(start: string, end: string): string {
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (!iso.test(start)) return "";
  const d = (s: string) => new Date(`${s}T12:00:00Z`);
  const f = (s: string, o: Intl.DateTimeFormatOptions) => d(s).toLocaleDateString("nl-NL", { timeZone: "UTC", ...o });
  if (!iso.test(end) || end <= start) return f(start, { day: "numeric", month: "long", year: "numeric" });
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  const sameMonth = sameYear && start.slice(5, 7) === end.slice(5, 7);
  const left = sameMonth ? f(start, { day: "numeric" }) : f(start, sameYear ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
  return `${left} – ${f(end, { day: "numeric", month: "long", year: "numeric" })}`;
}

export function toPreview(raw: unknown): TripPreview | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const type = tripTypeBySlug(str(r.type));
  const typeName = type?.name ?? "Vakantie";
  const name = str(r.name);
  return {
    // Zelfde regel als in de planner: "Onze kampeervakantie" heet gewoon "Kampeervakantie".
    name: !name || name === `Onze ${typeName.toLowerCase()}` ? typeName : name,
    type: type?.slug ?? "",
    destination: str(r.destination, 60),
    dates: formatDates(str(r.start, 10), str(r.end, 10)),
  };
}

/** Haalt de vakantie op. Lukt dat niet snel, dan gewoon geen persoonlijke voorvertoning. */
export async function fetchTripPreview(id: string): Promise<TripPreview | null> {
  if (!URL_ || !KEY || !/^[A-Za-z0-9_-]{6,64}$/.test(id)) return null;
  try {
    const res = await fetch(`${URL_}/rest/v1/rpc/get_trip`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: id }),
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as { data?: unknown }[] | null;
    return Array.isArray(rows) && rows[0] ? toPreview(rows[0].data) : null;
  } catch {
    return null;
  }
}
