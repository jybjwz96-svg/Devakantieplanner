"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Empty, btn } from "@/components/ui";
import { currentTrip } from "@/lib/sync";

/** "Mijn vakantie": opent meteen je huidige vakantie. Geen vakantie? Dan één duidelijke knop om te beginnen. */
export function OpenCurrentTrip() {
  const router = useRouter();
  const [none, setNone] = useState(false);
  useEffect(() => {
    const t = currentTrip();
    if (t) router.replace(`/v/${t.id}`);
    else setNone(true);
  }, [router]);

  if (!none)
    return (
      <div className="container-page py-10">
        <div className="h-56 animate-pulse rounded-[var(--radius-card)] bg-sand-100" aria-label="Je vakantie wordt geopend" />
      </div>
    );
  return (
    <div className="container-page py-12">
      <Empty emoji="🧳" title="Je hebt nog geen vakantie" text="Maak in een minuut je vakantie aan. Heeft iemand een link met je gedeeld? Open die link, dan staat de vakantie hier voortaan klaar.">
        <Link href="/nieuw" className={btn.primary}>
          Plan je vakantie
        </Link>
      </Empty>
    </div>
  );
}
