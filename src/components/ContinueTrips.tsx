"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { countdownText } from "@/components/TripCard";
import { Scene } from "@/components/Scene";
import { currentTrip, myTrips, photoUrl, type TripSummary } from "@/lib/sync";

/** Helemaal bovenaan de homepage voor wie al een vakantie heeft: één tik terug naar je planning. */
export function ContinueTrips() {
  const [t, setT] = useState<TripSummary | null>(null);
  const [count, setCount] = useState(0);
  useEffect(() => {
    setT(currentTrip());
    setCount(myTrips().length);
  }, []);
  if (!t) return null;
  return (
    <section className="border-b border-sand-200 bg-white">
      <div className="container-page flex items-center gap-3 py-3 sm:gap-4">
        <Link href={`/v/${t.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
          <div className="h-12 w-14 shrink-0 overflow-hidden rounded-xl sm:h-14 sm:w-20">
            {t.coverPath ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl(t.coverPath)} alt="" className="h-full w-full object-cover" />
            ) : (
              <Scene type={t.type} sizes="80px" className="h-full w-full" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-sun">Ga verder met</p>
            <p className="truncate font-display text-lg font-semibold leading-tight group-hover:text-sea">{t.name}</p>
            <p className="truncate text-xs text-ink-soft sm:text-sm">
              {countdownText(t.start, t.end)}
              {t.progress > 0 && ` · ${Math.round(t.progress)}% klaar`}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-sea px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-sea-dark sm:px-5 sm:py-2.5">Open</span>
        </Link>
        {count > 1 && (
          <Link href="/mijn-vakanties" className="hidden shrink-0 text-sm font-semibold text-sea hover:underline sm:inline">
            Alle {count} vakanties
          </Link>
        )}
      </div>
    </section>
  );
}
