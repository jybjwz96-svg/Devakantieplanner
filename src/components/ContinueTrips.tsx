"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { countdownText } from "@/components/TripCard";
import { Scene } from "@/components/Scene";
import { currentTrip, photoUrl, type TripSummary } from "@/lib/sync";

/** Bovenaan de homepage voor wie al een vakantie heeft: één tik terug naar je planning. */
export function ContinueTrips() {
  const [t, setT] = useState<TripSummary | null>(null);
  useEffect(() => setT(currentTrip()), []);
  if (!t) return null;
  return (
    <section className="container-page relative z-10 -mt-10 sm:-mt-14">
      <Link href={`/v/${t.id}`} className="group flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-3 pr-5 shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-24 sm:w-32">
          {t.coverPath ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl(t.coverPath)} alt="" className="h-full w-full object-cover" />
          ) : (
            <Scene type={t.type} sizes="128px" className="h-full w-full" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-sun">Ga verder met</p>
          <p className="truncate font-display text-xl font-semibold sm:text-2xl">{t.name}</p>
          <p className="truncate text-sm text-ink-soft">
            {countdownText(t.start, t.end)}
            {t.progress > 0 && ` · ${Math.round(t.progress * 100)}% klaar`}
          </p>
        </div>
        <span className="hidden rounded-full bg-sea px-5 py-2.5 text-sm font-semibold text-white transition group-hover:bg-sea-dark sm:inline">Open</span>
        <span className="text-2xl text-sea sm:hidden" aria-hidden>›</span>
      </Link>
    </section>
  );
}
