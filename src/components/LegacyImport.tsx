"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { legacyShare } from "@/lib/legacy";
import { createRemote, rememberTrip } from "@/lib/sync";

/** Oude deellinks (/vakanties/<type>#p=...) blijven werken: ze worden een echte, gedeelde vakantie. */
export function LegacyImport({ slug }: { slug: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const m = window.location.hash.match(/^#p=(.+)$/);
    if (!m) return;
    const trip = legacyShare(slug, m[1]);
    if (!trip) return;
    setBusy(true);
    (async () => {
      try {
        await createRemote(trip);
      } catch {
        // wordt later opgeslagen
      }
      rememberTrip(trip, 0);
      router.replace(`/v/${trip.id}`);
    })();
  }, [slug, router]);
  if (!busy) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-sand-50/90">
      <p className="font-display text-xl">Je gedeelde planning wordt geopend…</p>
    </div>
  );
}
