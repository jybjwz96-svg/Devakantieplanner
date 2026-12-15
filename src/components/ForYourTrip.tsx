"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryCard } from "@/components/ShopBits";
import { shopForType } from "@/lib/shop";
import { currentTrip, type TripSummary } from "@/lib/sync";
import { tripTypeBySlug } from "@/lib/trips";

/** Wie al een vakantie plant, ziet eerst wat daarbij past: een kampeerder campingspullen, een roadtripper spullen voor onderweg. */
export function ForYourTrip({ mode }: { mode: "winkel" | "inspiratie" }) {
  const [t, setT] = useState<TripSummary | null>(null);
  useEffect(() => setT(currentTrip()), []);
  if (!t) return null;
  const type = tripTypeBySlug(t.type);
  const cats = shopForType(t.type).slice(0, 3);
  if (!type) return null;
  return (
    <section className="container-page pt-10">
      <div className="rounded-[var(--radius-card)] bg-sea-soft/70 p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-sea">Past bij jouw vakantie</p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">
              {type.emoji} {t.name}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            {mode === "winkel" ? (
              <Link href={`/vakanties/${t.type}`} className="rounded-full bg-white px-4 py-2 text-sea hover:bg-sand-50">
                Tips voor een {type.name.toLowerCase()} →
              </Link>
            ) : null}
            <Link href={`/v/${t.id}`} className="rounded-full bg-sea px-4 py-2 text-white hover:bg-sea-dark">
              Terug naar mijn vakantie
            </Link>
          </div>
        </div>
        {cats.length > 0 && (
          <div className="no-scrollbar -mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 [&>*]:w-[62%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-auto">
            {cats.map((c) => (
              <CategoryCard key={c.slug} c={c} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
