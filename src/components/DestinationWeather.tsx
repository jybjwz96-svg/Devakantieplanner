"use client";

import { useEffect, useState } from "react";
import { weatherEmoji, weatherText, type WeatherResult } from "@/lib/weather";

const dayName = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("nl-NL", { weekday: "short", timeZone: "UTC" });

/** De komende dagen op de bestemming, van MET Norway (via onze eigen server). */
export function DestinationWeather({ place, lat, lon }: { place: string; lat: number; lon: number }) {
  const [data, setData] = useState<WeatherResult | null | "fout">(null);
  useEffect(() => {
    fetch(`/api/weer?lat=${lat}&lon=${lon}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: WeatherResult) => setData(d))
      .catch(() => setData("fout"));
  }, [lat, lon]);
  if (data === "fout") return null;
  const days = data ? data.days.slice(0, 7) : [];
  return (
    <section className="min-w-0 rounded-[var(--radius-card)] border border-sand-200 bg-white p-5" aria-label={`Weer in ${place}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold">Het weer in {place}</h2>
        <p className="text-xs text-ink-muted">Verwachting · MET Norway</p>
      </div>
      <ul className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
        {data
          ? days.map((d) => (
              <li key={d.date} className="min-w-[4.25rem] flex-1 rounded-2xl bg-sand-50 px-2 py-3 text-center">
                <p className="text-xs font-semibold capitalize text-ink-soft">{dayName(d.date)}</p>
                <p className="mt-1 text-2xl leading-none" title={weatherText(d.symbol)} aria-label={weatherText(d.symbol)}>
                  {weatherEmoji(d.symbol)}
                </p>
                <p className="mt-1.5 font-semibold">{d.max}°</p>
                <p className="text-xs text-ink-muted">{d.min}°</p>
              </li>
            ))
          : Array.from({ length: 7 }, (_, i) => <li key={i} className="h-[6.5rem] min-w-[4.25rem] flex-1 animate-pulse rounded-2xl bg-sand-100" />)}
      </ul>
    </section>
  );
}
