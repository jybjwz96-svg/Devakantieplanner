"use client";

import { DateField } from "@/components/DateField";
import { DestinationField } from "@/components/DestinationField";
import { WeatherPreview } from "@/components/WeatherPreview";
import { Surprise } from "@/components/Surprise";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Scene } from "@/components/Scene";
import { Choice, Stepper, btn } from "@/components/ui";
import { createRemote, rememberTrip } from "@/lib/sync";
import { createTrip, nightsFromDates, type Place } from "@/lib/trip";
import { ACCOMMODATIONS, TRANSPORTS, TRIPS, tripTypeBySlug, type Settings } from "@/lib/trips";

export function NewTrip() {
  const router = useRouter();
  const [slug, setSlug] = useState(TRIPS[0].slug);
  const type = tripTypeBySlug(slug)!;
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [surprise, setSurprise] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [description, setDescription] = useState("");
  const [s, setS] = useState<Settings>(type.defaults);
  const [people, setPeople] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Type uit de link (?type=kamperen) overnemen.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("type");
    if (t && tripTypeBySlug(t)) pickType(t);
    // Bestemming uit de link (bijv. vanuit "Waar is het warm?") alvast invullen.
    const b = params.get("bestemming");
    if (b) setDestination(b.slice(0, 120));
    // "Verras me" vanaf de homepage: meteen een bestemming voorstellen.
    if (params.has("verras")) setSurprise(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pickType(next: string) {
    const t = tripTypeBySlug(next)!;
    setSlug(next);
    setS((cur) => ({ ...cur, transport: t.defaults.transport, accommodation: t.defaults.accommodation, nights: start && end ? cur.nights : t.defaults.nights }));
  }

  const datedNights = nightsFromDates(start, end);
  const dateError = start && end && !datedNights ? "De terugkomstdatum moet na de vertrekdatum liggen." : "";
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((cur) => ({ ...cur, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (dateError) return;
    setBusy(true);
    setError("");
    const trip = createTrip(type, {
      name: name || (destination ? `${type.name} ${destination}` : ""),
      destination,
      place,
      start,
      end: datedNights ? end : "",
      description,
      settings: { ...s, nights: datedNights ?? s.nights },
    });
    try {
      await createRemote(trip);
    } catch {
      // Geen verbinding: de vakantie staat op dit apparaat en wordt later alsnog opgeslagen.
    }
    rememberTrip(trip, 0);
    router.push(`/v/${trip.id}?nieuw=1`);
  }

  return (
    <form onSubmit={submit} className="pb-28">
      <div className="relative isolate overflow-hidden">
        <Scene type={slug} priority className="absolute inset-0 -z-10 h-full w-full transition-opacity" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/30 to-ink/60" />
        <div className="container-page py-8 text-white sm:py-12">
          <p className="text-sm font-semibold uppercase tracking-wider text-sun-bright">Nieuwe vakantie</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-5xl">Waar gaan jullie heen?</h1>
          <p className="mt-2 max-w-lg text-white/90">Kies een type en een bestemming. De rest kan later.</p>
        </div>
      </div>

      <div className="container-page -mt-6 space-y-6">
        <Section title="1. Wat voor vakantie?">
          <div className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
            {TRIPS.map((t) => (
              <button
                key={t.slug}
                type="button"
                aria-pressed={slug === t.slug}
                onClick={() => pickType(t.slug)}
                className={`w-36 shrink-0 snap-start overflow-hidden rounded-2xl border-2 bg-white text-left transition ${slug === t.slug ? "border-sea shadow-[var(--shadow-soft)]" : "border-transparent opacity-80 hover:opacity-100"}`}
              >
                <Scene type={t.slug} sizes="144px" className="h-24 w-full" />
                <span className="block px-3 py-2 text-sm font-semibold">{t.name}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="2. Waar en wanneer?">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="col-span-2">
              <Field label="Bestemming">
                <DestinationField
                  value={destination}
                  place={place}
                  onChange={(text, p) => {
                    setDestination(text);
                    setPlace(p);
                  }}
                />
              </Field>
              {!destination.trim() && (
                <Surprise
                  type={slug}
                  typeName={type.name}
                  start={start}
                  autoStart={surprise}
                  onPick={(label, p) => {
                    setDestination(label);
                    setPlace(p);
                  }}
                />
              )}
            </div>
            <Field label="Vertrek">
              <DateField label="Vertrek" value={start} onChange={setStart} />
            </Field>
            <Field label="Terug">
              <DateField label="Terug" value={end} after={start} onChange={setEnd} />
            </Field>
          </div>
          {dateError ? (
            <p className="mt-3 text-sm font-medium text-sun-dark" role="alert">
              {dateError}
            </p>
          ) : datedNights ? (
            <p className="mt-3 text-sm text-ink-soft">
              🌙 {datedNights} {datedNights === 1 ? "nacht" : "nachten"} weg
            </p>
          ) : null}
          {place && place.query === destination.trim() && <WeatherPreview place={place} start={start} />}
        </Section>

        <Section title="3. Met wie?">
          <div className="flex items-center justify-between gap-3">
            <p>
              <span className="block text-lg font-semibold">
                {s.adults + s.kids} {s.adults + s.kids === 1 ? "persoon" : "personen"}
              </span>
              <span className="block text-sm text-ink-soft">
                {s.adults} {s.adults === 1 ? "volwassene" : "volwassenen"}
                {s.kids ? `, ${s.kids} ${s.kids === 1 ? "kind" : "kinderen"}` : ", geen kinderen"}
              </span>
            </p>
            <button type="button" onClick={() => setPeople(!people)} aria-expanded={people} className={btn.ghost}>
              {people ? "Klaar" : "✎ Aanpassen"}
            </button>
          </div>
          {people && (
            <div className="mt-5 grid gap-5 border-t border-sand-100 pt-5 sm:grid-cols-2">
              <Stepper label="Volwassenen" value={s.adults} min={1} max={12} onChange={(v) => set("adults", v)} />
              <Stepper label="Kinderen" value={s.kids} min={0} max={10} onChange={(v) => set("kids", v)} />
            </div>
          )}
        </Section>

        <details className="group rounded-[var(--radius-card)] border border-sand-200/80 bg-white shadow-[var(--shadow-soft)]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 sm:p-6">
            <span>
              <span className="block text-lg font-semibold">Meer opties</span>
              <span className="block text-sm text-ink-soft">
                Naam, vervoer, verblijf, hond{!datedNights && ", aantal nachten"}. Al ingevuld voor een {type.name.toLowerCase()}.
              </span>
            </span>
            <span className="text-2xl text-sea transition group-open:rotate-90" aria-hidden>›</span>
          </summary>
          <div className="space-y-5 border-t border-sand-100 p-5 sm:p-6">
          <Field label="Naam van de vakantie">
            <input className={btn.input} value={name} onChange={(e) => setName(e.target.value)} placeholder={destination ? `${type.name} ${destination}` : type.name} maxLength={120} />
          </Field>
          {!datedNights && <Stepper label="Nachten" value={s.nights} min={1} max={90} onChange={(v) => set("nights", v)} hint="Of vul hierboven de data in" />}
          <Choice active={s.dog} onClick={() => set("dog", !s.dog)}>
            🐶 De hond gaat mee {s.dog && "✓"}
          </Choice>
          <div>
          <p className="mb-2 text-sm font-medium text-ink-soft">Vervoer</p>
          <div className="grid grid-cols-3 gap-2">
            {TRANSPORTS.map((t) => (
              <Choice key={t.id} active={s.transport === t.id} onClick={() => set("transport", t.id)} className="text-center">
                <span className="block text-2xl">{t.emoji}</span>
                {t.label}
              </Choice>
            ))}
          </div>
          <p className="mb-2 mt-5 text-sm font-medium text-ink-soft">Verblijf</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {ACCOMMODATIONS.map((a) => (
              <Choice key={a.id} active={s.accommodation === a.id} onClick={() => set("accommodation", a.id)} className="text-center">
                <span className="block text-2xl">{a.emoji}</span>
                {a.label}
              </Choice>
            ))}
          </div>
          </div>
          <Field label="Iets over deze vakantie?">
            <textarea className={`${btn.input} min-h-24`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Bijvoorbeeld: eindelijk weer naar de Ardèche, dit keer met opa en oma!" maxLength={1000} />
          </Field>
          </div>
        </details>

        {error && (
          <p className="text-sm font-medium text-sun-dark" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-sand-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="container-page flex items-center justify-between gap-4 py-3">
          <p className="hidden text-sm text-ink-soft sm:block">
            {type.emoji} {type.name} · {s.adults + s.kids} {s.adults + s.kids === 1 ? "persoon" : "personen"} · {datedNights ?? s.nights} nachten
          </p>
          <button type="submit" disabled={busy || Boolean(dateError)} className={`${btn.primary} w-full sm:w-auto`}>
            {busy ? "Even geduld…" : "Maak mijn vakantie →"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[var(--radius-card)] border border-sand-200/80 bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}
