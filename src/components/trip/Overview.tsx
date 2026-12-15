"use client";

import { Scene } from "@/components/Scene";
import { Card, Ring } from "@/components/ui";
import { progressOf } from "@/lib/progress";
import { photoUrl } from "@/lib/sync";
import { addDays, daysUntil, euro, fmtDate } from "@/lib/trip";
import { visibleTimeline } from "@/lib/trips";
import { bookingWhen } from "./Bookings";
import type { TabProps } from "./TripApp";
import { WeatherCard } from "./Weather";

export function Overview({ trip, update, go, budget }: TabProps & { budget: { total: number; target: number } }) {
  const p = progressOf(trip);
  const d = daysUntil(trip.start);

  // Eerstvolgende dingen om te regelen (op volgorde van de tijdlijn).
  const next = visibleTimeline(p.type, trip.settings)
    .flatMap((ph) => ph.tasks.map((t) => ({ key: `${ph.id}:${t.id}`, name: t.name, phase: ph.title, due: trip.start ? addDays(trip.start, -ph.daysBefore) : null })))
    .filter((t) => !p.checked.has(t.key))
    .slice(0, 4);

  const upcoming = [...trip.activities].filter((a) => a.day >= 0).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)).slice(0, 3);
  const toggle = (key: string) => update((t) => ({ ...t, checked: t.checked.includes(key) ? t.checked.filter((x) => x !== key) : [...t.checked, key] }));

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Aftellen */}
      <Card className="relative overflow-hidden p-6 lg:col-span-1">
        <p className="text-sm font-medium text-ink-muted">Aftellen</p>
        {d === null ? (
          <div className="mt-2">
            <p className="font-display text-2xl font-semibold">Wanneer gaan jullie?</p>
            <p className="mt-1 text-sm text-ink-soft">Vul de vertrekdatum in, dan tellen we af en krijg je to-do&apos;s met data.</p>
          </div>
        ) : d > 0 ? (
          <div className="mt-1 flex items-end gap-3">
            <p className="font-display text-7xl font-semibold leading-none text-sun">{d}</p>
            <p className="pb-2 text-lg font-medium text-ink-soft">{d === 1 ? "nachtje slapen" : "nachtjes slapen"}</p>
          </div>
        ) : (
          <p className="mt-2 font-display text-3xl font-semibold text-sun">{d === 0 ? "Vandaag is het zover! 🎉" : "Geniet ervan! 🌴"}</p>
        )}
        {trip.description && <p className="mt-4 border-t border-sand-200 pt-4 text-sm italic text-ink-soft">“{trip.description}”</p>}
      </Card>

      {/* Voortgang */}
      <Card className="p-6 lg:col-span-2">
        <p className="text-sm font-medium text-ink-muted">Voorbereiding</p>
        <div className="mt-4 grid grid-cols-3 gap-4">
          <button type="button" onClick={() => go("paklijst")} className="flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-sand-50">
            <Ring value={p.pack.total ? p.pack.done / p.pack.total : 0}>{p.pack.total ? Math.round((p.pack.done / p.pack.total) * 100) : 0}%</Ring>
            <span className="text-sm font-medium">Ingepakt</span>
          </button>
          <button type="button" onClick={() => go("regelen")} className="flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-sand-50">
            <Ring value={p.tasks.total ? p.tasks.done / p.tasks.total : 0} color="var(--color-sun-bright)">
              {p.tasks.done}/{p.tasks.total}
            </Ring>
            <span className="text-sm font-medium">Geregeld</span>
          </button>
          <button type="button" onClick={() => go("budget")} className="flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-sand-50">
            <Ring value={budget.target ? budget.total / budget.target : 0} color={budget.target && budget.total > budget.target ? "#c4566b" : "#6f9a5b"}>
              <span className="text-xs">{budget.target ? `${Math.round((budget.total / budget.target) * 100)}%` : "€"}</span>
            </Ring>
            <span className="text-center text-sm font-medium">{budget.total ? euro(budget.total) : "Budget"}</span>
          </button>
        </div>
      </Card>

      {/* Nog te regelen */}
      <Card className="p-6 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Eerst te regelen</h2>
          <button type="button" onClick={() => go("regelen")} className="text-sm font-semibold text-sea hover:underline">
            Alles bekijken →
          </button>
        </div>
        {next.length === 0 ? (
          <p className="mt-4 text-ink-soft">Alles geregeld. Lekker bezig! ✨</p>
        ) : (
          <ul className="mt-4 divide-y divide-sand-100">
            {next.map((t) => {
              const late = t.due ? t.due.getTime() < new Date().setHours(0, 0, 0, 0) : false;
              return (
                <li key={t.key} className="flex items-start gap-3 py-3">
                  <input type="checkbox" checked={false} onChange={() => toggle(t.key)} aria-label={t.name} className="mt-0.5 h-5 w-5 shrink-0 accent-[#145f73]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className={`text-xs ${late ? "font-semibold text-sun-dark" : "text-ink-muted"}`}>{t.due ? `${late ? "Had al gemoeten: " : "Vóór "}${fmtDate(t.due)}` : t.phase}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* Foto's */}
      <Card className="overflow-hidden lg:col-span-1">
        <button type="button" onClick={() => go("fotos")} className="block w-full text-left">
          <div className="grid h-40 grid-cols-3 gap-0.5">
            {trip.photos.length ? (
              trip.photos.slice(0, 3).map((ph) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={ph.id} src={photoUrl(ph.path)} alt={ph.caption || "Vakantiefoto"} className={`h-full w-full object-cover ${trip.photos.length === 1 ? "col-span-3" : trip.photos.length === 2 ? "col-span-1 first:col-span-2" : ""}`} />
              ))
            ) : (
              <Scene type={trip.type} className="col-span-3 h-full w-full" />
            )}
          </div>
          <div className="p-5">
            <h2 className="text-xl font-semibold">Foto&apos;s en moodboard</h2>
            <p className="mt-1 text-sm text-ink-soft">{trip.photos.length ? `${trip.photos.length} foto${trip.photos.length === 1 ? "" : "'s"}` : "Verzamel inspiratie en herinneringen."}</p>
          </div>
        </button>
      </Card>

      {/* Weer */}
      <div className="lg:col-span-2">
        <WeatherCard trip={trip} update={update} />
      </div>

      {/* Boekingen */}
      <Card className="p-6 lg:col-span-1">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Boekingen</h2>
          <button type="button" onClick={() => go("boekingen")} className="text-sm font-semibold text-sea hover:underline">
            Alles →
          </button>
        </div>
        {trip.bookings.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">Camping, vlucht of huurauto geboekt? Zet het erin, met boekingsnummer en tickets.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {[...trip.bookings]
              .sort((a, b) => (a.date || "9").localeCompare(b.date || "9"))
              .slice(0, 3)
              .map((b) => (
                <li key={b.id} className="rounded-2xl bg-sand-50 p-3">
                  <p className="truncate font-medium">{b.title}</p>
                  <p className="text-xs text-ink-muted">
                    {bookingWhen(b)}
                    {b.reference && ` · #${b.reference}`}
                  </p>
                </li>
              ))}
          </ul>
        )}
      </Card>

      {/* Dagplanning */}
      <Card className="p-6 lg:col-span-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Op het programma</h2>
          <button type="button" onClick={() => go("dagen")} className="text-sm font-semibold text-sea hover:underline">
            Dagplanning →
          </button>
        </div>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-ink-soft">Nog geen activiteiten gepland. Zet je eerste uitje op de dagplanning.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {upcoming.map((a) => {
              const ph = trip.photos.find((x) => x.id === a.photoId);
              return (
                <div key={a.id} className="flex items-center gap-3 rounded-2xl bg-sand-50 p-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    {ph ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photoUrl(ph.path)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Scene type={trip.type} className="h-full w-full" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">
                      {trip.start ? fmtDate(addDays(trip.start, a.day)) : `Dag ${a.day + 1}`} {a.time && `· ${a.time}`}
                    </p>
                    <p className="truncate font-medium">{a.title}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
      <button type="button" onClick={() => go("inspiratie")} className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-card)] bg-sea-soft p-5 text-left text-sea-dark transition hover:bg-sea-soft/70">
        <span>
          <span className="block font-semibold">Handig voor deze vakantie</span>
          <span className="block text-sm">Spullen en ideeën die passen bij jullie reis.</span>
        </span>
        <span className="text-2xl" aria-hidden>›</span>
      </button>
    </div>
  );
}
