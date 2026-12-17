"use client";

import { useEffect, useRef, useState } from "react";
import { btn } from "@/components/ui";
import { displayDate, formatTyping, isoOf, parseDateInput } from "@/lib/dateInput";
import { fmtDate, parseDate, toIso } from "@/lib/trip";

/**
 * Datumveld waarin je gewoon kunt typen (15072027 wordt vanzelf 15-07-2027, of 12 juli…),
 * met een eigen kalender voor wie liever aanklikt. Werkt overal hetzelfde, ook op telefoons
 * waar de ingebouwde datumkiezer niet wil openen.
 * De waarde is altijd een ISO-datum (jjjj-mm-dd) of leeg.
 */
export function DateField({ value, onChange, after, label }: { value: string; onChange: (iso: string) => void; after?: string; label: string }) {
  const [text, setText] = useState(displayDate(value));
  const [bad, setBad] = useState(false);
  const [open, setOpen] = useState(false);
  const focused = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  // Waarde van buitenaf (kalender, reisgenoot) overnemen als je niet zelf aan het typen bent.
  useEffect(() => {
    if (!focused.current) setText(displayDate(value));
  }, [value]);

  // Kalender sluiten bij klikken ernaast of Escape.
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", down);
    window.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", down);
      window.removeEventListener("keydown", key, true);
    };
  }, [open]);

  function type(raw: string) {
    const v = formatTyping(text, raw);
    setText(v);
    setBad(false);
    if (!v.trim()) return onChange("");
    const iso = parseDateInput(v, after);
    if (iso) onChange(iso);
  }

  function blur() {
    focused.current = false;
    if (!text.trim()) return;
    const iso = parseDateInput(text, after);
    if (iso) setText(displayDate(iso));
    else setBad(true);
  }

  function pick(iso: string) {
    onChange(iso);
    setText(displayDate(iso));
    setBad(false);
    setOpen(false);
  }

  const nice = value ? fmtDate(parseDate(value), { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "";
  return (
    <div ref={box} className="relative">
      <div className="relative">
        <input
          className={`${btn.input} pr-12 ${bad ? "border-sun-dark" : ""}`}
          value={text}
          onChange={(e) => type(e.target.value)}
          onFocus={() => (focused.current = true)}
          onBlur={blur}
          placeholder="dd-mm-jjjj"
          inputMode="numeric"
          autoComplete="off"
          aria-label={label}
          aria-invalid={bad || undefined}
          maxLength={20}
        />
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setOpen((o) => !o);
          }}
          aria-label={`${label}: kies in kalender`}
          aria-expanded={open}
          className={`absolute inset-y-1 right-1 grid w-11 place-items-center rounded-lg transition hover:bg-sand-100 hover:text-sea ${open ? "bg-sea-soft text-sea" : "text-ink-soft"}`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
            <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
        </button>
      </div>
      <p className={`mt-1 min-h-4 text-xs ${bad ? "font-medium text-sun-dark" : "text-ink-muted"}`}>{bad ? "Deze datum herkennen we niet. Typ bijvoorbeeld 12-7-2027." : nice}</p>
      {open && <Calendar label={label} value={value} min={after} onPick={pick} onClose={() => setOpen(false)} />}
    </div>
  );
}

const WEEKDAYS = ["ma", "di", "wo", "do", "vr", "za", "zo"];

/** Maandkalender. Op een telefoon als paneel onderin beeld (goed met je duim te bedienen), op grotere schermen onder het veld. */
function Calendar({ label, value, min, onPick, onClose }: { label: string; value: string; min?: string; onPick: (iso: string) => void; onClose: () => void }) {
  const today = toIso(new Date());
  const startFrom = value || (min && min > today ? min : today);
  const panel = useRef<HTMLDivElement>(null);
  // Op een groot scherm staat de kalender onder het veld: zorg dat hij helemaal in beeld komt (niet achter de knop onderin).
  useEffect(() => {
    if (window.matchMedia("(min-width: 640px)").matches) panel.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, []);
  const [month, setMonth] = useState({ y: Number(startFrom.slice(0, 4)), m: Number(startFrom.slice(5, 7)) });
  const first = new Date(month.y, month.m - 1, 1);
  const daysIn = new Date(month.y, month.m, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // maandag eerst
  const title = fmtDate(first, { month: "long", year: "numeric" });
  const shift = (n: number) => setMonth(({ y, m }) => ({ y: m + n > 12 ? y + 1 : m + n < 1 ? y - 1 : y, m: ((m + n + 11) % 12) + 1 }));
  const thisMonth = isoOf(new Date().getFullYear(), new Date().getMonth() + 1, 1);
  const canBack = isoOf(month.y, month.m, 1) > thisMonth;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-ink/30 sm:hidden"
        onClick={(e) => {
          e.preventDefault(); // niet het invulveld (en het toetsenbord) laten openen via het omringende label
          onClose();
        }}
        aria-hidden
      />
      <div
        ref={panel}
        role="dialog"
        aria-label={`${label}: kalender`}
        onClick={(e) => e.preventDefault()}
        className="fixed inset-x-0 bottom-0 z-50 rounded-t-[1.5rem] bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-lift)] sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-12 sm:w-80 sm:rounded-2xl sm:border sm:border-sand-200 sm:pb-4"
      >
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} disabled={!canBack} aria-label="Vorige maand" className="grid h-10 w-10 place-items-center rounded-full text-xl hover:bg-sand-100 disabled:opacity-30">
            ‹
          </button>
          <p className="font-semibold first-letter:uppercase" aria-live="polite">
            {title}
          </p>
          <button type="button" onClick={() => shift(1)} aria-label="Volgende maand" className="grid h-10 w-10 place-items-center rounded-full text-xl hover:bg-sand-100">
            ›
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 text-center text-xs font-medium text-ink-muted">
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-1">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`x${i}`} />
          ))}
          {Array.from({ length: daysIn }, (_, i) => {
            const iso = isoOf(month.y, month.m, i + 1);
            const off = Boolean(min && iso < min);
            const chosen = iso === value;
            const inRange = Boolean(min && value && iso > min && iso < value);
            const isStart = iso === min;
            return (
              <button
                key={iso}
                type="button"
                disabled={off}
                onClick={() => onPick(iso)}
                aria-pressed={chosen}
                aria-label={fmtDate(parseDate(iso), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                className={`mx-auto grid h-10 w-10 place-items-center rounded-full text-sm transition disabled:text-ink-muted/40 ${
                  chosen ? "bg-sea font-semibold text-white" : isStart ? "bg-sea-soft font-semibold text-sea-dark" : inRange ? "bg-sea-soft/60" : "hover:bg-sand-100"
                } ${iso === today && !chosen ? "ring-1 ring-sea/50" : ""}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-end sm:hidden">
          <button type="button" onClick={onClose} className={btn.ghost}>
            Sluiten
          </button>
        </div>
      </div>
    </>
  );
}
