"use client";

import { Scene } from "@/components/Scene";
import { useRef } from "react";
import { Card } from "@/components/ui";
import { progressOf } from "@/lib/progress";
import { photoUrl } from "@/lib/sync";
import { addDays, daysUntil, euro, fmtDate } from "@/lib/trip";
import { visibleTimeline } from "@/lib/trips";
import { bookingWhen } from "./Bookings";
import type { TabProps } from "./TripApp";
import { useUpload } from "./Photos";
import { WeatherCard } from "./Weather";

export function Overview({ trip, update, go, notify, budget }: TabProps & { budget: { total: number; target: number } }) {
  const p = progressOf(trip);
  const d = daysUntil(trip.start);

  // Eerstvolgende dingen om te regelen (op volgorde van de tijdlijn).
  const next = visibleTimeline(p.type, trip.settings)
    .flatMap((ph) => ph.tasks.map((t) => ({ key: `${ph.id}:${t.id}`, name: t.name, phase: ph.title, due: trip.start ? addDays(trip.start, -ph.daysBefore) : null })))
    .filter((t) => !p.checked.has(t.key))
    .slice(0, 3);

  const upcoming = [...trip.activities].filter((a) => a.day >= 0).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)).slice(0, 3);
  const toggle = (key: string) => update((t) => ({ ...t, checked: t.checked.includes(key) ? t.checked.filter((x) => x !== key) : [...t.checked, key] }));

  const photoInput = useRef<HTMLInputElement>(null);
  const { upload, busy } = useUpload(trip.id, notify);
  async function addPhotos(files: FileList | null) {
    const added = await upload(files);
    if (added.length) {
      update((t) => ({ ...t, photos: [...added, ...t.photos].slice(0, 300), coverPhotoId: t.coverPhotoId || added[0].id }));
      notify(added.length === 1 ? "Foto toegevoegd 📸" : `${added.length} foto's toegevoegd 📸`);
    }
    if (photoInput.current) photoInput.current.value = "";
  }
  const packPct = p.pack.total ? Math.round((p.pack.done / p.pack.total) * 100) : 0;

  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
      {/* In één oogopslag: aftellen, inpakken, regelen en budget */}
      <Card className="p-2 lg:col-span-3">
        <div className="grid grid-cols-4 divide-x divide-sand-100">
          <Stat value={d === null ? "?" : d > 0 ? String(d) : "🌴"} label={d === null ? "Datum?" : d > 0 ? (d === 1 ? "nachtje" : "nachtjes") : d === 0 ? "Vandaag!" : "Geniet!"} tone="text-sun" onClick={() => (d === null ? undefined : go("kalender"))} />
          <Stat value={`${packPct}%`} label="ingepakt" tone="text-sea" onClick={() => go("paklijst")} />
          <Stat value={`${p.tasks.done}/${p.tasks.total}`} label="geregeld" tone="text-sun-dark" onClick={() => go("regelen")} />
          <Stat value={budget.total ? euro(budget.total) : "€ 0"} label={budget.target ? `van ${euro(budget.target)}` : "uitgegeven"} tone={budget.target && budget.total > budget.target ? "text-[#c4566b]" : "text-ink"} onClick={() => go("budget")} />
        </div>
      </Card>

      {/* Snelle acties: veelgebruikte dingen in één tik */}
      <div className="no-print grid grid-cols-4 gap-2 lg:col-span-3">
        <Quick emoji="🧳" label="Paklijst" onClick={() => go("paklijst", "toevoegen")} />
        <Quick emoji="📍" label="Activiteit" onClick={() => go("dagen", "toevoegen")} />
        <Quick emoji="📸" label={busy ? "Uploaden…" : "Foto"} onClick={() => photoInput.current?.click()} />
        <Quick emoji="🎫" label="Boeking" onClick={() => go("boekingen", "toevoegen")} />
        <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
      </div>

      {d === null && (
        <p className="rounded-2xl bg-sun-soft p-4 text-sm text-sun-dark lg:col-span-3">
          Tip: vul je vertrekdatum in via <strong>Aanpassen</strong>. Dan tellen we af en zie je wanneer je wat moet regelen.
        </p>
      )}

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
          <div className="grid h-28 grid-cols-3 gap-0.5 sm:h-36">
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
    </div>
  );
}

function Stat({ value, label, tone, onClick }: { value: string; label: string; tone: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-w-0 flex-col items-center rounded-xl px-1 py-2.5 transition hover:bg-sand-50">
      <span className={`max-w-full truncate font-display text-xl font-semibold leading-tight sm:text-3xl ${tone}`}>{value}</span>
      <span className="mt-0.5 max-w-full truncate text-[11px] text-ink-muted sm:text-sm">{label}</span>
    </button>
  );
}

function Quick({ emoji, label, onClick }: { emoji: string; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-1 rounded-2xl border border-sand-200 bg-white px-1 py-3 text-xs font-semibold text-ink-soft shadow-[var(--shadow-soft)] transition hover:border-sea hover:text-sea sm:flex-row sm:justify-center sm:gap-2 sm:text-sm">
      <span className="text-xl leading-none" aria-hidden>
        {emoji}
      </span>
      <span>
        <span aria-hidden>+ </span>
        {label}
      </span>
    </button>
  );
}
