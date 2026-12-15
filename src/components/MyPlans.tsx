"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadPlan, type SavedPlan } from "@/lib/plan";
import { TRIPS, allCheckIds, type TripType } from "@/lib/trips";

export function MyPlans() {
  const [plans, setPlans] = useState<{ trip: TripType; plan: SavedPlan }[] | null>(null);

  useEffect(() => {
    setPlans(TRIPS.flatMap((trip) => {
      const plan = loadPlan(trip);
      return plan ? [{ trip, plan }] : [];
    }));
  }, []);

  if (plans === null) return null;
  if (plans.length === 0)
    return (
      <div className="mt-8 rounded-[var(--radius-card)] bg-sand-100 p-6">
        <p className="font-medium">Je hebt nog geen planning.</p>
        <Link href="/#kies" className="mt-4 inline-block rounded-full bg-sea px-5 py-2.5 text-sm font-medium text-white">
          Kies je vakantie
        </Link>
      </div>
    );

  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {plans.map(({ trip, plan }) => {
        const ids = allCheckIds(trip, plan.settings);
        const done = ids.filter((id) => plan.checked.includes(id)).length;
        const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
        const s = plan.settings;
        return (
          <li key={trip.slug}>
            <Link href={`/vakanties/${trip.slug}`} className="block rounded-[var(--radius-card)] border border-sand-200 bg-white p-5 shadow-[var(--shadow-soft)] hover:border-sea">
              <h2 className="text-xl font-semibold">
                {trip.emoji} {trip.name}
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                {s.adults + s.kids} personen · {s.nights} nachten · {s.transport === "auto" ? "auto" : "vliegtuig"}
                {s.dog ? " · met hond" : ""}
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-sand-200">
                <div className="h-full rounded-full bg-sea" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-1.5 text-sm text-ink-muted">{pct}% klaar</p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
