"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ShopBits";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { guidesForType } from "@/lib/guides";
import type { BolProduct } from "@/lib/bolCatalog";
import { IMAGES, type ImageKey } from "@/lib/images";
import type { ShopItem } from "@/lib/shop";
import { tripTypeBySlug } from "@/lib/trips";
import type { TabProps } from "./TripApp";

interface Data {
  products: { item: ShopItem & { category: string }; product: BolProduct }[];
  categories: { slug: string; title: string; short: string; image: ImageKey }[];
  checked: string;
}

/** Handige spullen en ideeën die passen bij dit type vakantie. Echte producten van bol, geen verzonnen gegevens. */
export function Inspiration({ trip }: TabProps) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const type = tripTypeBySlug(trip.type);

  useEffect(() => {
    let live = true;
    fetch(`/api/producten?type=${encodeURIComponent(trip.type)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Data) => live && setData(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [trip.type]);

  const checked = data ? new Date(data.checked).toLocaleString("nl-NL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold">Handig voor jullie {type?.name.toLowerCase() ?? "vakantie"}</h2>
        <p className="mt-1 text-ink-soft">Spullen die bij deze vakantie passen. Mis je iets op je paklijst? Daar staat bij elk punt ook een link.</p>
      </div>

      {data === null && !failed && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="h-72 animate-pulse rounded-[var(--radius-card)] bg-sand-100" />
          ))}
        </ul>
      )}

      {data && data.products.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {data.products.map(({ item, product }) => (
            <ProductCard key={item.q} item={item} product={product} compact />
          ))}
        </ul>
      )}

      {(failed || (data && data.products.length === 0)) && <p className="rounded-2xl bg-sand-100 p-4 text-sm text-ink-soft">De producten kunnen nu even niet worden geladen. In de vakantiewinkel vind je alle ideeën.</p>}

      {data && data.categories.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold">Meer in de vakantiewinkel</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {data.categories.map((c) => (
              <Link key={c.slug} href={`/winkel/${c.slug}`} className="group flex items-center gap-3 rounded-2xl bg-white p-2 pr-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5">
                <Photo img={IMAGES[c.image]} sizes="80px" className="h-16 w-20 shrink-0 overflow-hidden rounded-xl" />
                <span>
                  <span className="block font-semibold">{c.title}</span>
                  <span className="block text-xs text-ink-muted">{c.short}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {guidesForType(trip.type).map((g) => (
        <Link key={g.slug} href={`/gidsen/${g.slug}`} className="block rounded-2xl border border-sand-200 bg-white p-4 text-sm font-semibold text-sea hover:border-sand-300">
          📖 {g.title} →
        </Link>
      ))}
      <Link href={`/vakanties/${trip.type}`} className="block rounded-2xl border border-sand-200 bg-white p-4 text-sm font-semibold text-sea hover:border-sand-300">
        Tips en checklist voor een {type?.name.toLowerCase() ?? "vakantie"} →
      </Link>

      <p className="text-xs text-ink-muted">
        {data && data.products.length > 0 && <>Prijzen en beoordelingen van bol, opgehaald op {checked}. De actuele prijs zie je bij bol. </>}
        {AFFILIATE_DISCLAIMER}
      </p>
    </div>
  );
}
