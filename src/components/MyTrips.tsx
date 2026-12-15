"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TripCard } from "@/components/TripCard";
import { Empty, btn } from "@/components/ui";
import { clearLegacy, legacyLocalPlans } from "@/lib/legacy";
import { createRemote, myTrips, rememberTrip, type TripSummary } from "@/lib/sync";

export function MyTrips() {
  const [trips, setTrips] = useState<TripSummary[] | null>(null);

  useEffect(() => {
    (async () => {
      // Planningen uit de eerste versie van de site omzetten naar vakanties (eenmalig).
      for (const trip of legacyLocalPlans()) {
        try {
          await createRemote(trip);
          rememberTrip(trip, 0);
          clearLegacy(trip.type);
        } catch {
          // geen verbinding: volgende keer opnieuw proberen
        }
      }
      setTrips(myTrips());
    })();
  }, []);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Mijn vakanties</h1>
          <p className="mt-1 text-ink-soft">Vakanties die je op dit apparaat hebt gemaakt of geopend.</p>
        </div>
        <Link href="/nieuw" className={btn.primary}>
          + Nieuwe vakantie
        </Link>
      </div>
      <div className="mt-8">
        {trips === null ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-[var(--radius-card)] bg-sand-100" />
            ))}
          </div>
        ) : trips.length === 0 ? (
          <Empty emoji="🧭" title="Nog geen vakanties" text="Maak je eerste vakantie aan. Heeft iemand een link met je gedeeld? Open die link, dan verschijnt de vakantie hier vanzelf.">
            <Link href="/nieuw" className={btn.sea}>
              Plan je vakantie
            </Link>
          </Empty>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((t) => (
              <TripCard key={t.id} t={t} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
