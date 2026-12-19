"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TripCard } from "@/components/TripCard";
import { Empty, btn } from "@/components/ui";
import { clearLegacy, legacyLocalPlans } from "@/lib/legacy";
import { createRemote, currentTrip, myTrips, rememberTrip, type TripSummary } from "@/lib/sync";

/** Al je vakanties op één plek, met de huidige bovenaan. Vervangt ook de oude accountpagina (er is geen inlog nodig). */
export function MyTrips() {
  const [trips, setTrips] = useState<TripSummary[] | null>(null);
  const [current, setCurrent] = useState<string>("");
  const [copied, setCopied] = useState("");
  const [removed, setRemoved] = useState("");

  useEffect(() => {
    try {
      const name = sessionStorage.getItem("verwijderd");
      if (name) {
        sessionStorage.removeItem("verwijderd");
        setRemoved(name);
        window.setTimeout(() => setRemoved(""), 4000);
      }
    } catch {
      // geen sessionStorage
    }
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
      const cur = currentTrip();
      setCurrent(cur?.id ?? "");
      const list = myTrips();
      setTrips(cur ? [cur, ...list.filter((t) => t.id !== cur.id)] : list);
    })();
  }, []);

  async function copy(id: string) {
    try {
      await navigator.clipboard.writeText(`${location.origin}/v/${id}`);
      setCopied(id);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      // kopiëren niet toegestaan
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Mijn vakanties</h1>
          <p className="mt-1 text-ink-soft">Zonder account: dit apparaat onthoudt je vakanties, en met de link open je ze overal.</p>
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
              <div key={t.id} className="relative">
                {t.id === current && trips.length > 1 && <span className="absolute left-3 top-3 z-10 rounded-full bg-sun px-3 py-1 text-xs font-semibold text-white shadow-sm">Nu bezig</span>}
                <TripCard t={t} />
                <button type="button" onClick={() => copy(t.id)} className="mt-2 px-1 text-sm font-semibold text-sea hover:underline">
                  {copied === t.id ? "Link gekopieerd ✓" : "Kopieer link"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      {removed && (
        <div role="status" className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-6">
          <p className="animate-pop rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-[var(--shadow-lift)]">&ldquo;{removed}&rdquo; is verwijderd</p>
        </div>
      )}
      <p className="mt-12 max-w-2xl text-sm text-ink-muted">
        Op een ander apparaat verder? Open daar de link van je vakantie. Bewaar de links goed: zonder link kan niemand je vakantie vinden, ook wij niet.{" "}
        <Link href="/privacy" className="underline">
          Privacy
        </Link>
      </p>
    </>
  );
}
