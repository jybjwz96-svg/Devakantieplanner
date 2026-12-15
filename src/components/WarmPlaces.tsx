"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { weatherEmoji, weatherText } from "@/lib/weather";
import type { WarmPlace } from "@/lib/warm";

/** "Waar is het nu warm?": de warmste zonbestemmingen van de komende week, elke dag om 18:00 bijgewerkt. */
export function WarmPlaces({ className = "" }: { className?: string }) {
  const [places, setPlaces] = useState<WarmPlace[] | null>(null);
  useEffect(() => {
    fetch("/api/warm")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { places: WarmPlace[] }) => setPlaces(d.places))
      .catch(() => setPlaces([]));
  }, []);
  if (places && places.length === 0) return null; // weer even niet bereikbaar: blok overslaan
  return (
    <section className={className}>
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun">Zon zoeken?</p>
            <h2 className="mt-1 text-3xl font-semibold leading-tight sm:text-4xl">Waar is het de komende week warm?</h2>
          </div>
          <p className="text-xs text-ink-muted">Elke dag om 18:00 bijgewerkt · Weer: MET Norway</p>
        </div>
      </div>
      <ul className="no-scrollbar mx-auto mt-6 flex max-w-[72rem] snap-x gap-3 overflow-x-auto px-5 pb-2 sm:grid sm:grid-cols-4 sm:overflow-visible">
        {(places ?? Array.from({ length: 4 }, () => null)).map((p, i) =>
          p ? (
            <li key={p.name} className="w-[44%] shrink-0 snap-start sm:w-auto">
              <Link
                href={`/nieuw?type=vliegvakantie&bestemming=${encodeURIComponent(`${p.name}, ${p.country}`)}`}
                className="group flex h-full flex-col rounded-[var(--radius-card)] border border-sand-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-sun-bright hover:shadow-[var(--shadow-soft)]"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="font-display text-4xl font-semibold leading-none text-sun">{p.max}°</span>
                  <span className="text-2xl leading-none" title={weatherText(p.symbol)} aria-hidden>
                    {weatherEmoji(p.symbol)}
                  </span>
                </span>
                <span className="mt-3 block font-semibold leading-tight group-hover:text-sea">{p.name}</span>
                <span className="block text-xs text-ink-muted">{p.country}</span>
                <span className="mt-2 block text-xs text-ink-soft">
                  {p.dry} van {p.days} dagen droog
                </span>
                <span className="mt-3 text-sm font-semibold text-sea">Plan hier je reis →</span>
              </Link>
            </li>
          ) : (
            <li key={i} className="h-44 w-[44%] shrink-0 animate-pulse rounded-[var(--radius-card)] bg-sand-100 sm:w-auto" />
          ),
        )}
      </ul>
    </section>
  );
}
