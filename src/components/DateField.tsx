"use client";

import { useEffect, useRef, useState } from "react";
import { btn } from "@/components/ui";
import { displayDate, parseDateInput } from "@/lib/dateInput";
import { fmtDate, parseDate } from "@/lib/trip";

/**
 * Datumveld waarin je gewoon kunt typen (12-7-2027, 12 juli…), met een kalenderknop voor wie liever kiest.
 * De waarde is altijd een ISO-datum (jjjj-mm-dd) of leeg.
 */
export function DateField({ value, onChange, after, label }: { value: string; onChange: (iso: string) => void; after?: string; label: string }) {
  const [text, setText] = useState(displayDate(value));
  const [bad, setBad] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const focused = useRef(false);

  // Waarde van buitenaf (kalender, reisgenoot) overnemen als je niet zelf aan het typen bent.
  useEffect(() => {
    if (!focused.current) setText(displayDate(value));
  }, [value]);

  function type(v: string) {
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

  function openPicker() {
    const el = picker.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
      el.click();
    }
  }

  const nice = value ? fmtDate(parseDate(value), { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "";
  return (
    <div>
      <div className="relative">
        <input
          className={`${btn.input} pr-14 ${bad ? "border-sun-dark" : ""}`}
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
        <button type="button" onClick={openPicker} aria-label={`${label}: kies in kalender`} className="absolute inset-y-1 right-1 grid w-11 place-items-center rounded-lg text-ink-soft transition hover:bg-sand-100 hover:text-sea">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
            <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
        </button>
        <input
          ref={picker}
          type="date"
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none absolute bottom-0 right-0 h-0 w-0 opacity-0"
          value={value}
          min={after || undefined}
          onChange={(e) => {
            onChange(e.target.value);
            setText(displayDate(e.target.value));
            setBad(false);
          }}
        />
      </div>
      <p className={`mt-1 min-h-4 text-xs ${bad ? "font-medium text-sun-dark" : "text-ink-muted"}`}>{bad ? "Deze datum herkennen we niet. Typ bijvoorbeeld 12-7-2027." : nice}</p>
    </div>
  );
}
