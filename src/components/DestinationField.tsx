"use client";

import { useEffect, useRef, useState } from "react";
import { btn } from "@/components/ui";
import type { Place } from "@/lib/trip";
import type { PlaceSuggestion } from "@/app/api/plaatsen/route";

const ICON: Record<PlaceSuggestion["kind"], string> = { plaats: "📍", regio: "🗺️", land: "🌍", camping: "⛺", verblijf: "🏨", natuur: "🏝️" };

/**
 * Bestemming typen met suggesties van echte plaatsen. Kies je er een, dan koppelen we de plek
 * (met coördinaten) aan je vakantie, zodat weer en kaart meteen kloppen.
 * Vrij typen blijft gewoon kunnen: dan zoeken we de plek later zelf op.
 */
export function DestinationField({
  value,
  place,
  onChange,
  placeholder = "Bijvoorbeeld: Marmaris of Ardèche",
}: {
  value: string;
  place: Place | null;
  onChange: (text: string, place: Place | null) => void;
  placeholder?: string;
}) {
  const [list, setList] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const typed = useRef(false);
  const linked = place && place.query === value.trim() ? place : null;

  useEffect(() => {
    const q = value.trim();
    if (!typed.current || q.length < 2 || linked) {
      setList([]);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    // Even wachten tot je stopt met typen: minder verzoeken, en de lijst springt niet bij elke letter.
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/plaatsen?q=${encodeURIComponent(q.toLowerCase())}`, { signal: ctrl.signal });
        const j = (await r.json()) as { places?: PlaceSuggestion[] };
        setList(j.places ?? []);
        setActive(-1);
      } catch {
        // afgebroken of geen verbinding: vrij typen blijft werken
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value, linked]);

  function choose(s: PlaceSuggestion) {
    onChange(s.label, { name: s.label, lat: s.lat, lon: s.lon, query: s.label });
    setOpen(false);
    setList([]);
    typed.current = false;
  }

  function key(e: React.KeyboardEvent) {
    if (!open || list.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % list.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? list.length - 1 : a - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(list[active]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
    }
  }

  const show = open && list.length > 0;
  return (
    <div className="relative">
      <div className="relative">
        <input
          className={`${btn.input} pr-10`}
          value={value}
          onChange={(e) => {
            typed.current = true;
            setOpen(true);
            onChange(e.target.value, null);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={key}
          placeholder={placeholder}
          maxLength={120}
          autoComplete="off"
          role="combobox"
          aria-expanded={show}
          aria-autocomplete="list"
          aria-controls="bestemming-suggesties"
          aria-activedescendant={active >= 0 ? `bestemming-${active}` : undefined}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-ink-muted" aria-hidden>
          {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-sand-200 border-t-sea" /> : linked ? <span className="text-sea">✓</span> : null}
        </span>
      {show && (
        <ul id="bestemming-suggesties" role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-2xl border border-sand-200 bg-white py-1 shadow-[var(--shadow-lift)]">
          {list.map((s, i) => (
            <li
              key={`${s.label}-${s.lat}-${s.lon}`}
              id={`bestemming-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown i.p.v. click: anders verliest het veld eerst de focus en sluit de lijst al.
              onMouseDown={(e) => {
                e.preventDefault();
                choose(s);
              }}
              className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 ${i === active ? "bg-sea-soft" : "hover:bg-sand-50"}`}
            >
              <span className="text-lg" aria-hidden>
                {ICON[s.kind]}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{s.label.split(", ")[0]}</span>
                {s.detail && <span className="block truncate text-xs text-ink-muted">{s.detail}</span>}
              </span>
            </li>
          ))}
          <li className="px-4 pb-1 pt-1.5 text-[10px] text-ink-muted">© OpenStreetMap</li>
        </ul>
      )}
      </div>
      <p className="mt-1 min-h-4 text-xs text-ink-muted">{linked ? `📍 Gekoppeld: ${linked.name}. Weer en kaart kloppen meteen.` : value.trim().length >= 2 && !loading && typed.current && list.length > 0 && !show ? "Kies een plaats uit de lijst, of typ gewoon verder." : ""}</p>
    </div>
  );
}
