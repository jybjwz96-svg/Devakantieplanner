"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Scene } from "@/components/Scene";
import { countdownText } from "@/components/TripCard";
import { Choice, Stepper, btn } from "@/components/ui";
import { budgetOf, progressOf } from "@/lib/progress";
import { forgetTrip, photoUrl, rememberTrip, useTrip, type SyncStatus } from "@/lib/sync";
import { defaultTravelers, fmtDate, nightsFromDates, parseDate, type Trip } from "@/lib/trip";
import { ACCOMMODATIONS, TRANSPORTS, type Settings } from "@/lib/trips";
import { Bookings } from "./Bookings";
import { Budget } from "./Budget";
import { Calendar } from "./Calendar";
import { Days } from "./Days";
import { Inspiration } from "./Inspiration";
import { Notes } from "./Notes";
import { Overview } from "./Overview";
import { Packing } from "./Packing";
import { Photos } from "./Photos";
import { Todo } from "./Todo";

export type Update = (op: (t: Trip) => Trip) => void;
export interface TabProps {
  trip: Trip;
  update: Update;
  notify: (msg: string) => void;
  go: (tab: TabId) => void;
}

const TABS = [
  { id: "overzicht", label: "Overzicht" },
  { id: "paklijst", label: "Paklijst" },
  { id: "regelen", label: "Te regelen" },
  { id: "dagen", label: "Dagplanning" },
  { id: "fotos", label: "Foto's" },
  { id: "boekingen", label: "Boekingen" },
  { id: "budget", label: "Budget" },
  { id: "notities", label: "Notities" },
  { id: "inspiratie", label: "Inspiratie" },
  { id: "kalender", label: "Kalender" },
] as const;
export type TabId = (typeof TABS)[number]["id"];

export function TripApp({ id }: { id: string }) {
  const { trip, status, update } = useTrip(id);
  const [tab, setTab] = useState<TabId>("overzicht");
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState(false);
  const [welcome, setWelcome] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? "" : t)), 3000);
  }, []);

  const go = useCallback((t: TabId) => {
    setTab(t);
    document.getElementById("tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("nieuw")) {
      setWelcome(true);
      history.replaceState(null, "", window.location.pathname);
    }
    const saved = sessionStorage.getItem(`tab:${id}`) as TabId | null;
    if (saved && TABS.some((t) => t.id === saved)) setTab(saved);
  }, [id]);

  useEffect(() => {
    sessionStorage.setItem(`tab:${id}`, tab);
  }, [id, tab]);

  // Bijhouden in "Mijn vakanties" (ook als iemand anders de link heeft gedeeld).
  useEffect(() => {
    if (trip) rememberTrip(trip, progressOf(trip).overall);
  }, [trip]);

  async function share() {
    if (!trip) return;
    const url = `${window.location.origin}/v/${trip.id}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: trip.name, text: `Plan je mee? ${trip.name}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify("Link gekopieerd! Stuur hem naar je reisgenoten.");
    } catch {
      // delen geannuleerd
    }
  }

  if (!trip) {
    if (status === "niet-gevonden")
      return (
        <div className="container-page py-20 text-center">
          <p className="text-5xl">🧭</p>
          <h1 className="mt-4 text-3xl font-semibold">Deze vakantie kunnen we niet vinden</h1>
          <p className="mx-auto mt-2 max-w-md text-ink-soft">Klopt de link? Kopieer hem nog eens helemaal uit het bericht. Of maak een nieuwe vakantie aan.</p>
          <Link href="/nieuw" className={`${btn.primary} mt-6`}>
            Nieuwe vakantie
          </Link>
        </div>
      );
    return (
      <div aria-busy className="animate-pulse">
        <div className="h-72 bg-sand-100" />
        <div className="container-page mt-6 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 rounded-[var(--radius-card)] bg-sand-100" />
          ))}
        </div>
      </div>
    );
  }

  const p = progressOf(trip);
  const cover = trip.photos.find((ph) => ph.id === trip.coverPhotoId);
  const dates = trip.start
    ? `${fmtDate(parseDate(trip.start), { weekday: "short", day: "numeric", month: "long" })}${trip.end ? ` – ${fmtDate(parseDate(trip.end), { weekday: "short", day: "numeric", month: "long" })}` : ""}`
    : `${trip.settings.nights} nachten`;
  const props: TabProps = { trip, update, notify, go };

  return (
    <div>
      {/* Omslag */}
      <header className="relative isolate overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(cover.path)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        ) : (
          <Scene type={trip.type} priority className="absolute inset-0 -z-10 h-full w-full" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/10" />
        <div className="container-page flex min-h-[230px] flex-col justify-end pb-5 pt-10 text-white sm:min-h-[320px] sm:pb-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-ink">{countdownText(trip.start, trip.end)}</span>
            <SyncPill status={status} />
          </div>
          <h1 className="mt-3 text-3xl font-semibold drop-shadow-sm sm:text-5xl">{trip.name}</h1>
          <p className="mt-1 text-white/90">
            {[trip.destination, dates, `${trip.travelers.length} ${trip.travelers.length === 1 ? "persoon" : "personen"}`].filter(Boolean).join("  ·  ")}
          </p>
          <div className="no-print mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sun-dark">
              Samen plannen
            </button>
            <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold backdrop-blur transition hover:bg-white/25">
              Gegevens aanpassen
            </button>
          </div>
        </div>
      </header>

      {welcome && (
        <div className="container-page mt-5">
          <div className="flex items-start gap-3 rounded-2xl bg-sea-soft p-4 text-sea-dark">
            <span className="text-2xl">🎉</span>
            <div className="flex-1 text-sm">
              <p className="font-semibold">Je vakantie staat klaar!</p>
              <p>Alles wordt vanzelf opgeslagen. Met &quot;Samen plannen&quot; stuur je de link naar je reisgenoten, zodat jullie samen kunnen afvinken.</p>
            </div>
            <button type="button" onClick={() => setWelcome(false)} aria-label="Sluiten" className="text-lg">
              ×
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <nav id="tabs" className="no-print sticky top-14 z-30 mt-3 scroll-mt-14 border-b md:top-16 md:scroll-mt-16 border-sand-200 bg-sand-50/95 backdrop-blur">
        <div className="container-page no-scrollbar flex gap-1 overflow-x-auto py-2" role="tablist">
          {TABS.map((t) => {
            const badge = t.id === "paklijst" ? `${p.pack.done}/${p.pack.total}` : t.id === "regelen" ? `${p.tasks.done}/${p.tasks.total}` : t.id === "fotos" && trip.photos.length ? String(trip.photos.length) : t.id === "boekingen" && trip.bookings.length ? String(trip.bookings.length) : "";
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={(e) => {
                  setTab(t.id);
                  e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
                }}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${tab === t.id ? "bg-ink text-white" : "text-ink-soft hover:bg-sand-100"}`}
              >
                {t.label}
                {badge && <span className={`rounded-full px-1.5 text-xs ${tab === t.id ? "bg-white/20" : "bg-sand-200"}`}>{badge}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="container-page py-6 sm:py-8" role="tabpanel">
        {tab === "overzicht" && <Overview {...props} budget={budgetOf(trip)} />}
        {tab === "paklijst" && <Packing {...props} />}
        {tab === "regelen" && <Todo {...props} />}
        {tab === "kalender" && <Calendar {...props} />}
        {tab === "dagen" && <Days {...props} />}
        {tab === "boekingen" && <Bookings {...props} />}
        {tab === "budget" && <Budget {...props} />}
        {tab === "inspiratie" && <Inspiration {...props} />}
        {tab === "fotos" && <Photos {...props} />}
        {tab === "notities" && <Notes {...props} />}
      </div>

      {editing && <EditSheet trip={trip} update={update} onClose={() => setEditing(false)} notify={notify} />}

      {toast && (
        <div role="status" className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-6">
          <p className="animate-pop rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-[var(--shadow-lift)]">{toast}</p>
        </div>
      )}
    </div>
  );
}

function SyncPill({ status }: { status: SyncStatus }) {
  const map: Record<SyncStatus, [string, string]> = {
    laden: ["Laden…", "bg-white/20"],
    opslaan: ["Opslaan…", "bg-white/20"],
    opgeslagen: ["✓ Opgeslagen", "bg-white/20"],
    offline: ["Geen verbinding, we slaan op zodra het weer kan", "bg-sun/90"],
    "niet-gevonden": ["Alleen op dit apparaat", "bg-white/20"],
  };
  const [text, cls] = map[status];
  return <span className={`rounded-full px-3 py-1 text-xs font-medium backdrop-blur ${cls}`}>{text}</span>;
}

/** Vakantiegegevens aanpassen: bestemming, data, reizigers, vervoer en verblijf. */
function EditSheet({ trip, update, onClose, notify }: { trip: Trip; update: Update; onClose: () => void; notify: (m: string) => void }) {
  const [d, setD] = useState({ name: trip.name, destination: trip.destination, start: trip.start, end: trip.end, description: trip.description });
  const [s, setS] = useState<Settings>(trip.settings);
  const [names, setNames] = useState<string[]>(trip.travelers);
  const nights = nightsFromDates(d.start, d.end);
  const dateError = d.start && d.end && !nights ? "De terugkomstdatum moet na de vertrekdatum liggen." : "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function setCount(k: "adults" | "kids", v: number) {
    const next = { ...s, [k]: v };
    setNames(defaultTravelers(next, names, s.adults));
    setS(next);
  }

  function save() {
    if (dateError) return;
    update((t) => ({
      ...t,
      name: d.name.trim() || t.name,
      destination: d.destination.trim(),
      start: d.start,
      end: nights ? d.end : "",
      description: d.description,
      settings: { ...s, nights: nights ?? s.nights },
      travelers: names.map((n, i) => n.trim() || (i < s.adults ? `Volwassene ${i + 1}` : `Kind ${i - s.adults + 1}`)),
    }));
    notify("Opgeslagen");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal aria-label="Gegevens aanpassen" className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[1.75rem] bg-sand-50 p-5 shadow-[var(--shadow-lift)] sm:rounded-[1.75rem] sm:p-7" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Gegevens aanpassen</h2>
          <button type="button" onClick={onClose} aria-label="Sluiten" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-100">
            ×
          </button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Naam</span>
            <input className={btn.input} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} maxLength={120} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Bestemming</span>
            <input className={btn.input} value={d.destination} onChange={(e) => setD({ ...d, destination: e.target.value })} maxLength={120} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Vertrek</span>
            <input type="date" className={btn.input} value={d.start} onChange={(e) => setD({ ...d, start: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Terug</span>
            <input type="date" className={btn.input} value={d.end} min={d.start || undefined} onChange={(e) => setD({ ...d, end: e.target.value })} />
          </label>
        </div>
        {dateError && <p className="mt-2 text-sm font-medium text-sun-dark">{dateError}</p>}

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <Stepper label="Volwassenen" value={s.adults} min={1} max={12} onChange={(v) => setCount("adults", v)} />
          <Stepper label="Kinderen" value={s.kids} min={0} max={10} onChange={(v) => setCount("kids", v)} />
          {!nights && <Stepper label="Nachten" value={s.nights} min={1} max={90} onChange={(v) => setS({ ...s, nights: v })} />}
        </div>
        <p className="mb-2 mt-5 text-sm font-medium text-ink-soft">Namen (voor de paklijst per persoon)</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {names.map((n, i) => (
            <input
              key={i}
              aria-label={`Naam reiziger ${i + 1}`}
              className={btn.input}
              value={n}
              maxLength={40}
              onChange={(e) => setNames(names.map((x, j) => (j === i ? e.target.value : x)))}
            />
          ))}
        </div>

        <p className="mb-2 mt-6 text-sm font-medium text-ink-soft">Vervoer</p>
        <div className="grid grid-cols-3 gap-2">
          {TRANSPORTS.map((t) => (
            <Choice key={t.id} active={s.transport === t.id} onClick={() => setS({ ...s, transport: t.id })} className="text-center">
              {t.emoji} {t.label}
            </Choice>
          ))}
        </div>
        <p className="mb-2 mt-5 text-sm font-medium text-ink-soft">Verblijf</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ACCOMMODATIONS.map((a) => (
            <Choice key={a.id} active={s.accommodation === a.id} onClick={() => setS({ ...s, accommodation: a.id })}>
              {a.emoji} {a.label}
            </Choice>
          ))}
        </div>
        <div className="mt-4">
          <Choice active={s.dog} onClick={() => setS({ ...s, dog: !s.dog })}>
            🐶 De hond gaat mee {s.dog && "✓"}
          </Choice>
        </div>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-medium text-ink-soft">Omschrijving</span>
          <textarea className={`${btn.input} min-h-20`} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} maxLength={1000} />
        </label>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="text-sm text-ink-muted underline hover:text-sun-dark"
            onClick={() => {
              if (window.confirm("Deze vakantie verdwijnt uit Mijn vakanties op dit apparaat. Met de link kun je hem altijd weer openen. Doorgaan?")) {
                forgetTrip(trip.id);
                window.location.href = "/mijn-vakanties";
              }
            }}
          >
            Weghalen van dit apparaat
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className={btn.ghost}>
              Annuleren
            </button>
            <button type="button" onClick={save} disabled={Boolean(dateError)} className={btn.sea}>
              Opslaan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
