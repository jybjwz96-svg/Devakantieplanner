"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { fmtDate, newId, parseDate, toIso, type Trip } from "@/lib/trip";
import { weatherEmoji, weatherText, weatherTips, type WeatherDay, type WeatherResult } from "@/lib/weather";
import type { Update } from "./TripApp";

/** Plaats opzoeken bij de bestemming (één keer per bestemming) en het weer ophalen. */
export function useWeather(trip: Trip, update: Update) {
  const [data, setData] = useState<WeatherResult | null>(null);
  const [error, setError] = useState("");
  const dest = trip.destination.trim();
  const place = trip.place && trip.place.query === dest ? trip.place : null;
  const lat = place?.lat;
  const lon = place?.lon;

  useEffect(() => {
    if (!dest || place) return;
    let stop = false;
    (async () => {
      try {
        const r = await fetch(`/api/plaats?q=${encodeURIComponent(dest)}`);
        const j = await r.json();
        if (stop) return;
        if (!r.ok) return setError(j.error ?? "");
        update((t) => (t.destination.trim() === dest ? { ...t, place: { name: j.name, lat: j.lat, lon: j.lon, query: dest } } : t));
      } catch {
        // geen verbinding: volgende keer opnieuw
      }
    })();
    return () => {
      stop = true;
    };
  }, [dest, Boolean(place), update]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (lat === undefined || lon === undefined) return;
    let stop = false;
    fetch(`/api/weer?lat=${lat}&lon=${lon}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: WeatherResult | null) => !stop && j && setData(j))
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, [lat, lon]);

  // Alleen de dagen van de reis (als die binnen de verwachting vallen); anders de komende dagen.
  const tripDays = data?.days.filter((d) => trip.start && d.date >= trip.start && (!trip.end || d.date <= trip.end)) ?? [];
  return { place, data, tripDays, error, hasDest: Boolean(dest) };
}

const Attribution = () => (
  <p className="mt-3 text-[11px] text-ink-muted">
    Weer:{" "}
    <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer" className="underline">
      MET Norway
    </a>{" "}
    (CC BY 4.0) · Plaats: ©{" "}
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
      OpenStreetMap
    </a>
  </p>
);

function DayRow({ d }: { d: WeatherDay }) {
  return (
    <li className="flex w-16 shrink-0 flex-col items-center gap-0.5 rounded-2xl bg-sand-50 px-1 py-2 text-center">
      <span className="text-[11px] font-medium text-ink-muted first-letter:uppercase">{fmtDate(parseDate(d.date), { weekday: "short", day: "numeric" })}</span>
      <span className="text-2xl" title={weatherText(d.symbol)}>
        {weatherEmoji(d.symbol)}
      </span>
      <span className="text-sm font-semibold">{d.max}°</span>
      <span className="text-xs text-ink-muted">{d.min}°</span>
      {d.rain >= 0.5 && <span className="text-[11px] text-sea">{d.rain} mm</span>}
    </li>
  );
}

export function WeatherCard({ trip, update }: { trip: Trip; update: Update }) {
  const w = useWeather(trip, update);
  if (!w.hasDest)
    return (
      <Card className="p-6">
        <p className="text-sm font-medium text-ink-muted">Weer</p>
        <p className="mt-2 text-sm text-ink-soft">Vul een bestemming in via &quot;Aanpassen&quot;, dan laten we hier het weer zien.</p>
      </Card>
    );
  const days = w.tripDays.length ? w.tripDays : (w.data?.days ?? []);
  const today = toIso(new Date());
  const before = trip.start && trip.start > (w.data?.days.at(-1)?.date ?? today);
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink-muted">Weer {w.place ? `in ${w.place.name}` : ""}</p>
          {w.data?.now && (
            <p className="mt-1 font-display text-3xl font-semibold">
              {weatherEmoji(w.data.now.symbol)} {w.data.now.temp}°<span className="ml-2 font-sans text-sm font-normal text-ink-soft">nu, {weatherText(w.data.now.symbol)}</span>
            </p>
          )}
        </div>
      </div>
      {w.error && !w.place && <p className="mt-2 text-sm text-ink-soft">We konden &quot;{trip.destination}&quot; niet vinden. Probeer een plaatsnaam, bijvoorbeeld &quot;Vallon-Pont-d&apos;Arc&quot;.</p>}
      {!w.data && w.place && <div className="mt-3 h-24 animate-pulse rounded-2xl bg-sand-100" />}
      {days.length > 0 && (
        <>
          <p className="mt-4 text-xs font-medium text-ink-muted">{w.tripDays.length ? "Tijdens jullie vakantie" : "Komende dagen"}</p>
          <ul className="no-scrollbar -mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-1">
            {days.map((d) => (
              <DayRow key={d.date} d={d} />
            ))}
          </ul>
        </>
      )}
      {before && w.data && <p className="mt-3 text-xs text-ink-soft">De verwachting voor jullie reisdagen verschijnt ongeveer 9 dagen voor vertrek.</p>}
      <Attribution />
    </Card>
  );
}

/** Tips in de paklijst, met één tik toe te voegen. */
export function WeatherTips({ trip, update, notify }: { trip: Trip; update: Update; notify: (m: string) => void }) {
  const w = useWeather(trip, update);
  const tips = weatherTips(w.tripDays);
  if (tips.length === 0) return null;
  const has = (name: string) => trip.custom.some((c) => c.name === name);
  return (
    <Card className="border-sea/20 bg-sea-soft/50 p-5">
      <h3 className="font-semibold">🌦️ Tips op basis van het weer {w.place && `in ${w.place.name}`}</h3>
      <ul className="mt-3 space-y-2">
        {tips.map((t) => (
          <li key={t.item} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              {t.emoji} {t.text}
            </span>
            {has(t.item) ? (
              <span className="text-xs font-medium text-sea-dark">✓ Op je lijst</span>
            ) : (
              <button
                type="button"
                className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-sea-dark shadow-sm"
                onClick={() => {
                  const item = { id: newId(10), name: t.item };
                  update((tr) => ({ ...tr, custom: tr.custom.some((c) => c.name === item.name) ? tr.custom : [...tr.custom, item] }));
                  notify(`"${t.item}" toegevoegd`);
                }}
              >
                + {t.item}
              </button>
            )}
          </li>
        ))}
      </ul>
      <Attribution />
    </Card>
  );
}
