"use client";

import { DateField } from "@/components/DateField";
import { DestinationField } from "@/components/DestinationField";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Scene } from "@/components/Scene";
import { countdownText } from "@/components/TripCard";
import { Choice, Stepper, btn } from "@/components/ui";
import { budgetOf, progressOf } from "@/lib/progress";
import { forgetTrip, myTrips, photoUrl, rememberTrip, useTrip, type SyncStatus, type TripSummary } from "@/lib/sync";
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
/** "toevoegen": open meteen het invulveld van dat onderdeel (snelle acties vanaf het overzicht). */
export type Intent = "toevoegen" | null;
export interface TabProps {
  trip: Trip;
  update: Update;
  notify: (msg: string) => void;
  go: (tab: TabId, intent?: Intent) => void;
  intent?: Intent;
}

/** Acht vaste onderdelen. "Te regelen", "Dagplanning" en "Kalender" zitten samen onder Planning. */
const TABS = [
  { id: "overzicht", label: "Overzicht" },
  { id: "paklijst", label: "Paklijst" },
  { id: "planning", label: "Planning" },
  { id: "fotos", label: "Foto's" },
  { id: "boekingen", label: "Boekingen" },
  { id: "budget", label: "Budget" },
  { id: "notities", label: "Notities" },
  { id: "inspiratie", label: "Inspiratie" },
] as const;
type MainTab = (typeof TABS)[number]["id"];
export type PlanView = "dagen" | "regelen" | "kalender";
export type TabId = MainTab | PlanView;

const PLAN_VIEWS: { id: PlanView; label: string }[] = [
  { id: "dagen", label: "Dagplanning" },
  { id: "regelen", label: "Te regelen" },
  { id: "kalender", label: "Kalender" },
];
const isPlanView = (t: string): t is PlanView => PLAN_VIEWS.some((v) => v.id === t);

export function TripApp({ id }: { id: string }) {
  const { trip, status, update } = useTrip(id);
  const [tab, setTab] = useState<MainTab>("overzicht");
  const [plan, setPlan] = useState<PlanView>("dagen");
  const [intent, setIntent] = useState<Intent>(null);
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [removing, setRemoving] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? "" : t)), 3000);
  }, []);

  const select = useCallback((t: TabId) => {
    if (isPlanView(t)) {
      setTab("planning");
      setPlan(t);
    } else setTab(t);
  }, []);

  const go = useCallback(
    (t: TabId, i: Intent = null) => {
      select(t);
      setIntent(i);
      document.getElementById("tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [select],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("nieuw")) {
      setWelcome(true);
      history.replaceState(null, "", window.location.pathname);
    }
    const saved = sessionStorage.getItem(`tab:${id}`);
    if (saved && (TABS.some((t) => t.id === saved) || isPlanView(saved))) select(saved as TabId);
  }, [id, select]);

  useEffect(() => {
    sessionStorage.setItem(`tab:${id}`, tab === "planning" ? plan : tab);
  }, [id, tab, plan]);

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
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/mijn-vakanties" className={btn.ghost}>
              Mijn vakanties
            </Link>
            <Link href="/nieuw" className={btn.primary}>
              Nieuwe vakantie
            </Link>
          </div>
        </div>
      );
    return (
      <div aria-busy className="animate-pulse">
        <div className="h-56 bg-sand-100 sm:h-72" />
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
    ? `${fmtDate(parseDate(trip.start), { day: "numeric", month: "short" })}${trip.end ? ` – ${fmtDate(parseDate(trip.end), { day: "numeric", month: "short" })}` : ""}`
    : `${trip.settings.nights} nachten`;
  const props: TabProps = { trip, update, notify, go, intent };

  return (
    <div>
      {/* Omslag: compact, met de belangrijkste acties */}
      <header className="relative isolate overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(cover.path)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        ) : (
          <Scene type={trip.type} priority className="absolute inset-0 -z-10 h-full w-full" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/15" />
        <div className="container-page flex min-h-[190px] flex-col justify-end pb-4 pt-4 text-white sm:min-h-[280px] sm:pb-6">
          <div className="no-print mb-auto flex items-center justify-between gap-2 pb-6">
            <button type="button" onClick={() => setSwitching(true)} className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/25 px-3.5 py-1.5 text-sm font-medium backdrop-blur transition hover:bg-black/35">
              <span aria-hidden>☰</span> Mijn vakanties
            </button>
            <div className="flex items-center gap-2">
              <SyncPill status={status} />
              <button
                type="button"
                onClick={() => setRemoving(true)}
                aria-label="Vakantie verwijderen"
                title="Vakantie verwijderen"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black/25 text-white backdrop-blur transition hover:bg-black/40"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>
          <span className="w-fit rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink sm:text-sm">{countdownText(trip.start, trip.end)}</span>
          <h1 className="mt-2 text-[1.9rem] font-semibold leading-tight drop-shadow-sm sm:text-5xl">{trip.name}</h1>
          <p className="mt-1 text-sm text-white/90 sm:text-base">
            {[trip.destination, dates, `${trip.travelers.length} ${trip.travelers.length === 1 ? "persoon" : "personen"}`].filter(Boolean).join("  ·  ")}
          </p>
          <div className="no-print mt-3 flex gap-2">
            <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full bg-sun px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sun-dark sm:px-5 sm:py-2.5">
              <ShareIcon /> Delen
            </button>
            <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25 sm:px-5 sm:py-2.5">
              ✎ Aanpassen
            </button>
          </div>
        </div>
      </header>

      {welcome && (
        <div className="container-page mt-4">
          <div className="flex items-start gap-3 rounded-2xl bg-sea-soft p-4 text-sea-dark">
            <span className="text-2xl">🎉</span>
            <div className="flex-1 text-sm">
              <p className="font-semibold">Je vakantie staat klaar en wordt vanzelf opgeslagen.</p>
              <p>Tik op &quot;Delen&quot; om je reisgenoten mee te laten plannen. Via &quot;Mijn vakantie&quot; kom je hier altijd terug.</p>
            </div>
            <button type="button" onClick={() => setWelcome(false)} aria-label="Sluiten" className="text-lg">
              ×
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <nav id="tabs" className="no-print sticky top-14 z-30 scroll-mt-14 border-b border-sand-200 bg-sand-50/95 backdrop-blur md:top-16 md:scroll-mt-16">
        <div className="container-page no-scrollbar flex gap-1 overflow-x-auto py-2" role="tablist">
          {TABS.map((t) => {
            const badge = t.id === "paklijst" ? `${p.pack.total ? Math.round((p.pack.done / p.pack.total) * 100) : 0}%` : t.id === "fotos" && trip.photos.length ? String(trip.photos.length) : t.id === "boekingen" && trip.bookings.length ? String(trip.bookings.length) : "";
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={(e) => {
                  setTab(t.id);
                  setIntent(null);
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

      <div className="container-page py-5 sm:py-8" role="tabpanel">
        {tab === "planning" && (
          <div className="no-print no-scrollbar mb-5 flex w-full overflow-x-auto rounded-full bg-sand-100 p-1 sm:inline-flex sm:w-auto" role="group" aria-label="Planning">
            {PLAN_VIEWS.map((v) => {
              const n = v.id === "regelen" ? ` ${p.tasks.done}/${p.tasks.total}` : "";
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={plan === v.id}
                  onClick={() => {
                    setPlan(v.id);
                    setIntent(null);
                  }}
                  className={`shrink-0 grow whitespace-nowrap rounded-full px-2.5 py-1.5 text-sm font-medium transition sm:grow-0 sm:px-3.5 ${plan === v.id ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}
                >
                  {v.label}
                  {n && <span className="ml-1 text-xs text-ink-muted">{n}</span>}
                </button>
              );
            })}
          </div>
        )}
        {tab === "overzicht" && <Overview {...props} budget={budgetOf(trip)} />}
        {tab === "paklijst" && <Packing {...props} />}
        {tab === "planning" && plan === "dagen" && <Days {...props} />}
        {tab === "planning" && plan === "regelen" && <Todo {...props} />}
        {tab === "planning" && plan === "kalender" && <Calendar {...props} />}
        {tab === "boekingen" && <Bookings {...props} />}
        {tab === "budget" && <Budget {...props} />}
        {tab === "inspiratie" && <Inspiration {...props} />}
        {tab === "fotos" && <Photos {...props} />}
        {tab === "notities" && <Notes {...props} />}
      </div>

      {editing && (
        <EditSheet
          trip={trip}
          update={update}
          onClose={() => setEditing(false)}
          notify={notify}
          onRemove={() => {
            setEditing(false);
            setRemoving(true);
          }}
        />
      )}
      {removing && <RemoveSheet trip={trip} onClose={() => setRemoving(false)} />}
      {switching && <TripSwitcher currentId={trip.id} onClose={() => setSwitching(false)} />}

      {toast && (
        <div role="status" className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-6">
          <p className="animate-pop rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-[var(--shadow-lift)]">{toast}</p>
        </div>
      )}
    </div>
  );
}

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </svg>
);

/** Snel wisselen tussen je vakanties, zonder terug naar de homepage. */
function TripSwitcher({ currentId, onClose }: { currentId: string; onClose: () => void }) {
  const [trips, setTrips] = useState<TripSummary[]>([]);
  useEffect(() => setTrips(myTrips()), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal aria-label="Mijn vakanties" className="max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-t-[1.75rem] bg-sand-50 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-lift)] sm:rounded-[1.75rem]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Mijn vakanties</h2>
          <button type="button" onClick={onClose} aria-label="Sluiten" className="grid h-10 w-10 place-items-center rounded-full text-xl hover:bg-sand-100">
            ×
          </button>
        </div>
        <ul className="mt-3 space-y-2">
          {trips.map((t) => (
            <li key={t.id}>
              <Link
                href={`/v/${t.id}`}
                onClick={onClose}
                aria-current={t.id === currentId ? "page" : undefined}
                className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-2 pr-4 transition ${t.id === currentId ? "border-sea" : "border-transparent hover:border-sand-200"}`}
              >
                <div className="h-12 w-14 shrink-0 overflow-hidden rounded-xl">
                  {t.coverPath ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photoUrl(t.coverPath)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Scene type={t.type} sizes="56px" className="h-full w-full" />
                  )}
                </div>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{t.name}</span>
                  <span className="block truncate text-xs text-ink-muted">{countdownText(t.start, t.end)}</span>
                </span>
                {t.id === currentId && <span className="text-xs font-semibold text-sea">Open</span>}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link href="/mijn-vakanties" onClick={onClose} className={`${btn.ghost} justify-center`}>
            Overzicht
          </Link>
          <Link href="/nieuw" onClick={onClose} className={`${btn.primary} justify-center`}>
            + Nieuwe vakantie
          </Link>
        </div>
      </div>
    </div>
  );
}

function SyncPill({ status }: { status: SyncStatus }) {
  const map: Record<SyncStatus, [string, string]> = {
    laden: ["Laden…", "bg-white/20"],
    opslaan: ["Opslaan…", "bg-white/20"],
    opgeslagen: ["✓ Opgeslagen", "bg-black/20"],
    offline: ["Geen verbinding, we slaan op zodra het weer kan", "bg-sun/90"],
    "niet-gevonden": ["Alleen op dit apparaat", "bg-white/20"],
  };
  const [text, cls] = map[status];
  // Op heel smalle schermen is "Opgeslagen" het minst belangrijk: dan blijft er ruimte voor het kruisje.
  return <span className={`rounded-full px-3 py-1 text-xs font-medium backdrop-blur ${cls} ${status === "opgeslagen" ? "max-[359px]:hidden" : ""}`}>{text}</span>;
}

/** Bevestigen voor het verwijderen: één tik op het kruisje mag nooit per ongeluk alles weghalen. */
function RemoveSheet({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  function remove() {
    forgetTrip(trip.id);
    try {
      sessionStorage.removeItem(`tab:${trip.id}`);
      sessionStorage.setItem("verwijderd", trip.name);
    } catch {
      // niets aan te doen
    }
    window.location.href = "/mijn-vakanties";
  }
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div role="alertdialog" aria-modal aria-labelledby="verwijder-titel" className="w-full max-w-md rounded-t-[1.75rem] bg-sand-50 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-lift)] sm:rounded-[1.75rem] sm:p-6" onClick={(e) => e.stopPropagation()}>
        <h2 id="verwijder-titel" className="text-xl font-semibold">
          &ldquo;{trip.name}&rdquo; verwijderen?
        </h2>
        <p className="mt-2 text-sm text-ink-soft">De vakantie verdwijnt uit Mijn vakanties op dit apparaat. Reisgenoten met de link houden hem gewoon, en met de link kun je hem later altijd weer openen.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={`${btn.ghost} justify-center`} autoFocus>
            Annuleren
          </button>
          <button type="button" onClick={remove} className="inline-flex items-center justify-center rounded-full border border-sun-dark bg-sun-dark px-4 py-2 text-sm font-semibold text-white transition hover:bg-sun">
            Verwijderen
          </button>
        </div>
      </div>
    </div>
  );
}

/** Vakantiegegevens aanpassen: bestemming, data, reizigers, vervoer en verblijf. */
function EditSheet({ trip, update, onClose, notify, onRemove }: { trip: Trip; update: Update; onClose: () => void; notify: (m: string) => void; onRemove: () => void }) {
  const [d, setD] = useState({ name: trip.name, destination: trip.destination, start: trip.start, end: trip.end, description: trip.description });
  const [place, setPlace] = useState(trip.place);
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
      // Gekozen uit de lijst: die plek koppelen. Anders de oude koppeling houden; klopt de naam niet meer, dan zoekt het weer zelf opnieuw.
      place: place && place.query === d.destination.trim() ? place : t.place,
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
      <div role="dialog" aria-modal aria-label="Aanpassen" className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[1.75rem] bg-sand-50 p-5 shadow-[var(--shadow-lift)] sm:rounded-[1.75rem] sm:p-7" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Gegevens aanpassen</h2>
          <button type="button" onClick={onClose} aria-label="Sluiten" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-100">
            ×
          </button>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
          <label className="col-span-2 block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Naam</span>
            <input className={btn.input} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} maxLength={120} />
          </label>
          <label className="col-span-2 block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Bestemming</span>
            <DestinationField
              value={d.destination}
              place={place}
              onChange={(text, p) => {
                setD((x) => ({ ...x, destination: text }));
                if (p) setPlace(p);
              }}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Vertrek</span>
            <DateField label="Vertrek" value={d.start} onChange={(v) => setD((x) => ({ ...x, start: v }))} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Terug</span>
            <DateField label="Terug" value={d.end} after={d.start} onChange={(v) => setD((x) => ({ ...x, end: v }))} />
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
            onClick={onRemove}
          >
            Vakantie verwijderen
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
