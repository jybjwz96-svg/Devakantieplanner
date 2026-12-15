"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui";
import type { TabProps } from "./TripApp";

/** Gedeeld kladblok: wordt automatisch opgeslagen terwijl je typt. */
export function Notes({ trip, update }: TabProps) {
  const [text, setText] = useState(trip.notes);
  const typing = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Wijzigingen van reisgenoten overnemen, behalve als je zelf aan het typen bent.
  useEffect(() => {
    if (!typing.current) setText(trip.notes);
  }, [trip.notes]);

  function change(v: string) {
    setText(v);
    typing.current = true;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      update((t) => ({ ...t, notes: v }));
      typing.current = false;
    }, 700);
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-xl font-semibold">Notities</h2>
      <p className="mt-1 text-sm text-ink-soft">Adressen, codes, restauranttips, wie wat regelt… Iedereen met de link kan meelezen en aanvullen.</p>
      <textarea
        value={text}
        onChange={(e) => change(e.target.value)}
        onBlur={() => {
          if (timer.current) clearTimeout(timer.current);
          if (text !== trip.notes) update((t) => ({ ...t, notes: text }));
          typing.current = false;
        }}
        maxLength={20000}
        placeholder={"Bijvoorbeeld:\n• Wifi-code appartement: …\n• Camping adres: …\n• Restaurant aan de haven proberen!"}
        className="mt-4 min-h-[50vh] w-full resize-y rounded-2xl border border-sand-200 bg-[linear-gradient(transparent_31px,var(--color-sand-100)_32px)] bg-[length:100%_32px] p-4 text-base leading-8 outline-none focus:border-sea"
      />
    </Card>
  );
}
