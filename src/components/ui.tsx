"use client";

import type { ReactNode } from "react";

export function Stepper({ label, value, min, max, onChange, hint }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink-soft">{label}</p>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`${label} minder`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid h-11 w-11 place-items-center rounded-full border border-sand-200 bg-white text-xl transition hover:border-sea disabled:opacity-35">
          −
        </button>
        <span className="w-10 text-center text-xl font-semibold tabular-nums" aria-live="polite">
          {value}
        </span>
        <button type="button" aria-label={`${label} meer`} disabled={value >= max} onClick={() => onChange(value + 1)} className="grid h-11 w-11 place-items-center rounded-full border border-sand-200 bg-white text-xl transition hover:border-sea disabled:opacity-35">
          +
        </button>
      </div>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

export function Choice({ active, onClick, children, className = "" }: { active: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-medium transition ${active ? "border-sea bg-sea-soft text-sea-dark shadow-sm" : "border-sand-200 bg-white text-ink-soft hover:border-sand-300"} ${className}`}
    >
      {children}
    </button>
  );
}

export function Ring({ value, size = 72, stroke = 8, color = "var(--color-sea)", children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-sand-200)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-sm font-semibold">{children}</div>
    </div>
  );
}

export function Bar({ value, color = "bg-sea" }: { value: number; color?: string }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-sand-200">
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[var(--radius-card)] border border-sand-200/80 bg-white shadow-[var(--shadow-soft)] ${className}`}>{children}</div>;
}

export function Empty({ emoji, title, text, children }: { emoji: string; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border-2 border-dashed border-sand-300 bg-sand-100/50 p-8 text-center">
      <p className="text-4xl" aria-hidden>
        {emoji}
      </p>
      <p className="mt-3 font-display text-lg font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">{text}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export const btn = {
  primary: "inline-flex items-center justify-center gap-2 rounded-full bg-sun px-6 py-3 font-semibold text-white shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:bg-sun-dark active:translate-y-0 disabled:opacity-50",
  sea: "inline-flex items-center justify-center gap-2 rounded-full bg-sea px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sea-dark disabled:opacity-50",
  ghost: "inline-flex items-center justify-center gap-2 rounded-full border border-sand-300 bg-white px-4 py-2 text-sm font-medium transition hover:border-sea hover:text-sea",
  input: "w-full rounded-xl border border-sand-200 bg-white px-4 py-3 text-base outline-none transition placeholder:text-ink-muted/70 focus:border-sea focus:ring-4 focus:ring-sea/15",
};
