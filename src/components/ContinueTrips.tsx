"use client";

import { useEffect, useState } from "react";
import { TripCard } from "@/components/TripCard";
import { myTrips, type TripSummary } from "@/lib/sync";

/** Op de homepage: verder met je eigen vakanties (alleen als je die hebt). */
export function ContinueTrips() {
  const [trips, setTrips] = useState<TripSummary[]>([]);
  useEffect(() => setTrips(myTrips().slice(0, 3)), []);
  if (trips.length === 0) return null;
  return (
    <section className="container-page pt-12">
      <h2 className="text-2xl font-semibold">Verder met plannen</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {trips.map((t) => (
          <TripCard key={t.id} t={t} />
        ))}
      </div>
    </section>
  );
}
