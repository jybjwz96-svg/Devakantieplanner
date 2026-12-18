"use client";

import { useEffect, useRef, useState } from "react";
import { btn } from "@/components/ui";
import type { Place } from "@/lib/trip";
import { canGoFar } from "@/lib/surprise";
import { rainWords, type ClimateMonth } from "@/lib/weather";

type Where = "" | "europa" | "ver";
const WHERE: { id: Where; label: string }[] = [
  { id: "", label: "🌍 Overal" },
  { id: "europa", label: "🇪🇺 Europa" },
  { id: "ver", label: "✈️ Verder weg" },
];

interface Result {
  place: { label: string; detail: string; lat: number; lon: number };
  month: number;
  climate: ClimateMonth;
  fits: boolean;
  hints: string[];
}

const monthName = (m: number) => new Date(2001, m - 1, 15).toLocaleDateString("nl-NL", { month: "long" });

/**
 * "Weet je het nog niet? Verras me": we kiezen een bestemming die past bij je soort vakantie en bij de maand
 * (getoetst aan echte klimaatcijfers). Eerst zie je alleen een hint, met één tik onthul je waar je heen gaat.
 */
export function Surprise({ type, typeName, start, autoStart, onPick }: { type: string; typeName: string; start: string; autoStart?: boolean; onPick: (label: string, place: Place) => void }) {
  const [state, setState] = useState<"idle" | "loading" | "teaser" | "open" | "error">("idle");
  const [where, setWhere] = useState<Where>("");
  const [err, setErr] = useState("");
  const far = canGoFar(type);
  const region = far ? where : "";
  const [res, setRes] = useState<Result | null>(null);
  const seen = useRef<string[]>([]);
  const box = useRef<HTMLDivElement>(null);

  async function roll(reg: Where = region) {
    setState("loading");
    const month = start ? Number(start.slice(5, 7)) : new Date().getMonth() + 1;
    try {
      const r = await fetch(`/api/verras?type=${encodeURIComponent(type)}&maand=${month}&niet=${encodeURIComponent(seen.current.slice(-30).join("|"))}${reg ? `&regio=${reg}` : ""}`);
      const j = await r.json();
      if (!r.ok) {
        setErr(j.error ?? "");
        if (reg) setWhere(""); // terug naar "overal", zodat je niet vastzit
        throw new Error(j.error);
      }
      setErr("");
      seen.current.push(j.place.label);
      setRes(j);
      setState("teaser");
      requestAnimationFrame(() => box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    } catch {
      setState("error");
    }
  }

  // Ander soort vakantie gekozen terwijl de verrassing openstaat: meteen een passende nieuwe.
  const firstType = useRef(type);
  useEffect(() => {
    if (type !== firstType.current && state !== "idle" && state !== "error") roll();
    firstType.current = type;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  useEffect(() => {
    if (autoStart) roll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  if (state === "idle" || state === "error")
    return (
      <div className="mt-1">
        <button type="button" onClick={() => roll()} className="text-left text-sm font-semibold text-sea-dark underline-offset-4 hover:underline">
          🎲 Weet je het nog niet? Verras me met een {typeName.toLowerCase()}
        </button>
        {state === "error" && <p className="mt-1 text-xs text-sun-dark">{err || "Dat lukte even niet. Probeer het nog eens."}</p>}
      </div>
    );

  const c = res?.climate;
  return (
    <div ref={box} className="mt-2 overflow-hidden rounded-2xl border border-sun-bright/40 bg-gradient-to-br from-sun-soft/70 to-sea-soft/60 p-4" aria-live="polite">
      {far && (
        <div className="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1" role="group" aria-label="Waar ongeveer?">
          {WHERE.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={where === w.id}
              onClick={() => {
                setWhere(w.id);
                roll(w.id);
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${where === w.id ? "bg-sea text-white" : "bg-white/80 text-ink-soft hover:bg-white"}`}
            >
              {w.label}
            </button>
          ))}
        </div>
      )}
      {state === "loading" || !res || !c ? (
        <p className="flex items-center gap-2 text-sm font-medium">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-sun" aria-hidden /> We zoeken iets moois voor je uit…
        </p>
      ) : (
        <>
          <p className="text-xs font-semibold uppercase tracking-wider text-sun-dark">🎁 Jouw verrassing · {typeName}</p>
          {state === "open" ? (
            <p className="mt-1 animate-fade-up font-display text-2xl font-semibold">{res.place.label}</p>
          ) : (
            <p className="mt-1 font-display text-2xl font-semibold tracking-widest text-ink/70" aria-label="Nog geheim">
              ? ? ? ? ?
            </p>
          )}
          <ul className="mt-2 space-y-0.5 text-sm">
            {res.hints.map((h) => (
              <li key={h}>{h}</li>
            ))}
            <li>
              {c.max >= 25 ? "☀️" : c.max >= 15 ? "⛅" : "❄️"} In {monthName(res.month)} normaal {c.max}° overdag en {c.min}° &apos;s nachts, {rainWords(c.rain)}
            </li>
          </ul>
          {!res.fits && <p className="mt-1 text-xs text-ink-soft">Een perfecte match voor deze maand vonden we niet, dit komt het dichtst in de buurt.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {state === "open" ? (
              <button type="button" className={btn.primary} onClick={() => onPick(res.place.label, { name: res.place.label, lat: res.place.lat, lon: res.place.lon, query: res.place.label })}>
                Ja, daar gaan we heen!
              </button>
            ) : (
              <button type="button" className={btn.primary} onClick={() => setState("open")}>
                Onthul de bestemming
              </button>
            )}
            <button type="button" className={btn.ghost} onClick={() => roll()}>
              🎲 Nog een
            </button>
          </div>
          <p className="mt-2 text-[10px] text-ink-muted">Normaal weer: gemiddelde 2015-2024 (NASA POWER), geen voorspelling.</p>
        </>
      )}
    </div>
  );
}
