"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TripCard } from "@/components/TripCard";
import { Card, btn } from "@/components/ui";
import { myTrips, type TripSummary } from "@/lib/sync";

/**
 * Er is (nog) geen inlog: je vakanties staan op dit apparaat bewaard, en de link is je sleutel.
 * Dat zeggen we hier eerlijk, met wat je ermee kunt.
 */
export function AccountPage() {
  const [trips, setTrips] = useState<TripSummary[] | null>(null);
  const [copied, setCopied] = useState("");
  useEffect(() => setTrips(myTrips()), []);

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
    <div className="container-page max-w-4xl py-10 sm:py-14">
      <h1 className="text-3xl font-semibold sm:text-4xl">Account</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">Plannen kan zonder account. Je vakanties worden online bewaard en zijn te openen met hun eigen link.</p>

      <Card className="mt-8">
        <h2 className="text-lg font-semibold">Zo werkt het</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
          <li>• Je vakanties worden online opgeslagen. Dit apparaat onthoudt welke vakanties van jou zijn.</li>
          <li>• Op een ander apparaat of samen plannen? Open de link van je vakantie, dan staat hij daar ook klaar.</li>
          <li>• Bewaar de links goed: zonder link kan niemand je vakantie vinden, ook wij niet.</li>
        </ul>
      </Card>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold">Mijn vakanties</h2>
        <Link href="/nieuw" className={btn.primary}>
          + Nieuwe vakantie
        </Link>
      </div>
      {trips === null ? (
        <div className="mt-5 h-40 animate-pulse rounded-[var(--radius-card)] bg-sand-100" />
      ) : trips.length === 0 ? (
        <p className="mt-4 text-ink-soft">Op dit apparaat staan nog geen vakanties.</p>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {trips.map((t) => (
            <div key={t.id}>
              <TripCard t={t} />
              <button onClick={() => copy(t.id)} className="mt-2 text-sm font-semibold text-sea hover:underline">
                {copied === t.id ? "Link gekopieerd ✓" : "Kopieer link naar deze vakantie"}
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="mt-12 text-sm text-ink-muted">
        Meer weten over wat we bewaren? Lees de <Link href="/privacy" className="underline">privacyverklaring</Link>.
      </p>
    </div>
  );
}
