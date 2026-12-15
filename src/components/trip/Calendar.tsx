"use client";

import { useMemo, useState } from "react";
import { Card, Empty, btn } from "@/components/ui";
import { progressOf } from "@/lib/progress";
import { BOOKING_KINDS, addDays, dayCount, parseDate, toIso, type Trip } from "@/lib/trip";
import { visibleTimeline } from "@/lib/trips";
import type { TabId, TabProps } from "./TripApp";

interface Ev {
  emoji: string;
  label: string;
  sub?: string;
  tab: TabId;
  tone: "trip" | "todo" | "booking" | "activity";
}

const WEEKDAYS = ["ma", "di", "wo", "do", "vr", "za", "zo"];

function buildEvents(trip: Trip): Map<string, Ev[]> {
  const m = new Map<string, Ev[]>();
  const add = (iso: string, e: Ev) => m.set(iso, [...(m.get(iso) ?? []), e]);
  if (!trip.start) return m;
  const p = progressOf(trip);
  for (const ph of visibleTimeline(p.type, trip.settings)) {
    const open = ph.tasks.filter((t) => !p.checked.has(`${ph.id}:${t.id}`)).length;
    if (ph.daysBefore === 0) continue;
    add(toIso(addDays(trip.start, -ph.daysBefore)!), { emoji: open ? "🔔" : "✅", label: `To-do: ${ph.title}`, sub: open ? `${open} nog te doen` : "Alles geregeld", tab: "regelen", tone: "todo" });
  }
  add(trip.start, { emoji: "🧳", label: "Vertrek!", tab: "overzicht", tone: "trip" });
  if (trip.end) add(trip.end, { emoji: "🏠", label: "Terug naar huis", tab: "overzicht", tone: "trip" });
  for (const b of trip.bookings) {
    if (!b.date) continue;
    const k = BOOKING_KINDS.find((x) => x.id === b.kind)!;
    add(b.date, { emoji: k.emoji, label: b.title, sub: b.time ? `${b.kind === "verblijf" ? "Inchecken " : ""}${b.time}` : b.kind === "verblijf" ? "Inchecken" : k.label, tab: "boekingen", tone: "booking" });
    if (b.endDate && b.endDate !== b.date) add(b.endDate, { emoji: k.emoji, label: b.title, sub: b.kind === "verblijf" ? "Uitchecken" : "Einde", tab: "boekingen", tone: "booking" });
  }
  for (const a of trip.activities) {
    if (a.day < 0 || a.day >= dayCount(trip)) continue;
    add(toIso(addDays(trip.start, a.day)!), { emoji: "📍", label: a.title, sub: a.time || undefined, tab: "dagen", tone: "activity" });
  }
  return m;
}

export function Calendar({ trip, go }: TabProps) {
  const events = useMemo(() => buildEvents(trip), [trip]);
  const today = toIso(new Date());
  const tripEnd = trip.end || (trip.start ? toIso(addDays(trip.start, trip.settings.nights)!) : "");
  const first = trip.start ? [...events.keys(), today].sort()[0] : today;
  const last = tripEnd || today;
  const [selected, setSelected] = useState(today >= first && today <= last ? today : trip.start || today);

  const months = useMemo(() => {
    const out: Date[] = [];
    const a = parseDate(first)!;
    const b = parseDate(last)!;
    for (let d = new Date(a.getFullYear(), a.getMonth(), 1); d <= b && out.length < 14; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) out.push(d);
    return out;
  }, [first, last]);

  if (!trip.start)
    return (
      <Empty emoji="🗓️" title="Nog geen reisdata" text="Vul via &quot;Gegevens aanpassen&quot; de vertrek- en terugkomstdatum in. Dan zie je hier je to-do's, boekingen en uitjes in een kalender." />
    );

  const inTrip = (iso: string) => iso >= trip.start && iso <= tripEnd;
  const sel = events.get(selected) ?? [];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-3 text-xs text-ink-soft">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-sun-soft ring-1 ring-sun-bright" /> Vakantie
            </span>
            <span>🔔 To-do</span>
            <span>🎫 Boeking</span>
            <span>📍 Uitje</span>
          </div>
          <button type="button" onClick={() => downloadIcs(trip)} className={btn.ghost}>
            📅 Zet in je agenda
          </button>
        </div>
        {months.map((m) => {
          const lead = (m.getDay() + 6) % 7;
          const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
          return (
            <Card key={m.toISOString()} className="p-4 sm:p-5">
              <h3 className="mb-3 text-lg font-semibold first-letter:uppercase">{m.toLocaleDateString("nl-NL", { month: "long", year: "numeric" })}</h3>
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-ink-muted">
                {WEEKDAYS.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {Array.from({ length: lead }, (_, i) => (
                  <span key={`e${i}`} />
                ))}
                {Array.from({ length: days }, (_, i) => {
                  const iso = toIso(new Date(m.getFullYear(), m.getMonth(), i + 1));
                  const ev = events.get(iso) ?? [];
                  const isSel = iso === selected;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelected(iso)}
                      aria-pressed={isSel}
                      aria-label={`${parseDate(iso)!.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })}${ev.length ? `, ${ev.length} ${ev.length === 1 ? "item" : "items"}` : ""}`}
                      className={`flex aspect-square flex-col items-center justify-start rounded-xl p-1 text-sm transition sm:aspect-[1.1] ${
                        isSel ? "bg-ink text-white" : inTrip(iso) ? "bg-sun-soft hover:bg-sun-soft/70" : "hover:bg-sand-100"
                      } ${iso === today && !isSel ? "ring-2 ring-sea" : ""}`}
                    >
                      <span className={`font-medium ${iso < today && !isSel ? "opacity-50" : ""}`}>{i + 1}</span>
                      <span className="mt-0.5 flex flex-wrap justify-center gap-px text-[11px] leading-none sm:text-xs">
                        {ev.slice(0, 3).map((e, j) => (
                          <span key={j} aria-hidden>
                            {e.emoji}
                          </span>
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="lg:sticky lg:top-36 lg:self-start">
        <Card className="p-5">
          <p className="text-sm font-medium text-ink-muted">{inTrip(selected) ? `Vakantiedag ${Math.round((parseDate(selected)!.getTime() - parseDate(trip.start)!.getTime()) / 864e5) + 1}` : selected === today ? "Vandaag" : ""}</p>
          <h3 className="font-display text-xl font-semibold first-letter:uppercase">{parseDate(selected)!.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })}</h3>
          {sel.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">Niets gepland op deze dag.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {sel.map((e, i) => (
                <li key={i}>
                  <button type="button" onClick={() => go(e.tab)} className="flex w-full items-start gap-3 rounded-2xl bg-sand-50 p-3 text-left transition hover:bg-sand-100">
                    <span className="text-xl" aria-hidden>
                      {e.emoji}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium">{e.label}</span>
                      {e.sub && <span className="block text-xs text-ink-muted">{e.sub}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {inTrip(selected) && (
            <button type="button" onClick={() => go("dagen")} className="mt-4 text-sm font-semibold text-sea hover:underline">
              + Uitje plannen in de dagplanning
            </button>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------- agenda-bestand (.ics) ---------- */

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (m) => `\\${m}`);
const day = (iso: string) => iso.replace(/-/g, "");
const next = (iso: string) => toIso(addDays(iso, 1)!).replace(/-/g, "");

function downloadIcs(trip: Trip) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//De Vakantieplanners//NL", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(trip.name)}`];
  const ev = (uid: string, start: string, end: string, summary: string, desc = "", loc = "", timed = false) => {
    lines.push("BEGIN:VEVENT", `UID:${uid}@devakantieplanners`, `DTSTAMP:${stamp}`);
    if (timed) lines.push(`DTSTART:${start}`, `DTEND:${end}`);
    else lines.push(`DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`);
    lines.push(`SUMMARY:${esc(summary)}`);
    if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
    if (loc) lines.push(`LOCATION:${esc(loc)}`);
    lines.push("END:VEVENT");
  };
  const tripEnd = trip.end || toIso(addDays(trip.start, trip.settings.nights)!);
  ev(`${trip.id}-reis`, day(trip.start), next(tripEnd), `🌴 ${trip.name}`, trip.description, trip.destination);
  for (const b of trip.bookings) {
    if (!b.date) continue;
    const desc = [b.reference && `Boekingsnummer: ${b.reference}`, b.notes].filter(Boolean).join("\n");
    if (b.time) {
      const t = `${day(b.date)}T${b.time.replace(":", "")}00`;
      const endT = `${day(b.date)}T${String(Math.min(23, Number(b.time.slice(0, 2)) + 1)).padStart(2, "0")}${b.time.slice(3)}00`;
      ev(`${b.id}`, t, endT, b.title, desc, b.address, true);
    } else ev(`${b.id}`, day(b.date), next(b.endDate || b.date), b.title, desc, b.address);
  }
  for (const a of trip.activities) {
    if (a.day < 0 || a.day >= dayCount(trip)) continue;
    const iso = toIso(addDays(trip.start, a.day)!);
    if (a.time) {
      const endH = String(Math.min(23, Number(a.time.slice(0, 2)) + 2)).padStart(2, "0");
      ev(a.id, `${day(iso)}T${a.time.replace(":", "")}00`, `${day(iso)}T${endH}${a.time.slice(3)}00`, a.title, a.description, "", true);
    } else ev(a.id, day(iso), next(iso), a.title, a.description);
  }
  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${trip.name.replace(/[^\p{L}\p{N}\s-]/gu, "").trim() || "vakantie"}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
