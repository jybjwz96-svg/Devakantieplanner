"use client";

import { useState } from "react";
import { Card, Ring, btn } from "@/components/ui";
import { budgetOf } from "@/lib/progress";
import { BOOKING_KINDS, BUDGET_CATEGORIES, euro, newId, type BudgetCategory } from "@/lib/trip";
import type { TabProps } from "./TripApp";

const parseAmount = (v: string) => {
  const t = v.trim().replace(/[€\s]/g, "");
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
};

export function Budget({ trip, update, notify }: TabProps) {
  const b = budgetOf(trip);
  const [target, setTarget] = useState(trip.budget.target ? String(trip.budget.target) : "");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [cat, setCat] = useState<BudgetCategory>("verblijf");
  const [error, setError] = useState("");

  const perCat = BUDGET_CATEGORIES.map((c) => ({
    ...c,
    total:
      trip.budget.items.filter((i) => i.category === c.id).reduce((s, i) => s + i.amount, 0) +
      (c.id === "uitjes" ? b.activities : 0) +
      trip.bookings.filter((bk) => BOOKING_KINDS.find((k) => k.id === bk.kind)?.budget === c.id).reduce((s, bk) => s + bk.cost, 0),
  }));
  const max = Math.max(1, ...perCat.map((c) => c.total));
  const pp = trip.travelers.length ? b.total / trip.travelers.length : 0;
  const paid = trip.budget.items.filter((i) => i.paid).reduce((s, i) => s + i.amount, 0) + trip.bookings.filter((bk) => bk.paid).reduce((s, bk) => s + bk.cost, 0);

  function add(e: React.FormEvent) {
    e.preventDefault();
    const a = parseAmount(amount);
    if (!label.trim()) return setError("Waar is het voor? Vul een omschrijving in.");
    if (a === null || a === 0) return setError("Vul een bedrag in, bijvoorbeeld 450 of 12,50.");
    setError("");
    const item = { id: newId(10), label: label.trim().slice(0, 120), category: cat, amount: a, paid: false };
    update((t) => ({ ...t, budget: { ...t.budget, items: [...t.budget.items, item] } }));
    setLabel("");
    setAmount("");
    notify("Toegevoegd aan het budget");
  }

  function saveTarget() {
    const v = target.trim() ? parseAmount(target) : 0;
    if (v === null) return;
    if (v !== trip.budget.target) update((t) => ({ ...t, budget: { ...t.budget, target: v } }));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
      <div className="space-y-5">
        <Card className="p-6">
          <div className="flex items-center gap-5">
            <Ring value={b.target ? b.total / b.target : 0} size={110} stroke={11} color={b.target && b.total > b.target ? "#c4566b" : "var(--color-sea)"}>
              <span className="text-center text-xs leading-tight">
                {b.target ? (
                  <>
                    <span className="block text-lg font-semibold">{Math.round((b.total / b.target) * 100)}%</span>van budget
                  </>
                ) : (
                  "Geen budget"
                )}
              </span>
            </Ring>
            <div>
              <p className="text-sm text-ink-muted">Totaal</p>
              <p className="font-display text-4xl font-semibold">{euro(b.total)}</p>
              <p className="text-sm text-ink-soft">
                {euro(pp)} per persoon · {euro(paid)} betaald
              </p>
            </div>
          </div>
          <label className="mt-5 block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Ons budget (€)</span>
            <input inputMode="decimal" className={btn.input} value={target} onChange={(e) => setTarget(e.target.value)} onBlur={saveTarget} onKeyDown={(e) => e.key === "Enter" && saveTarget()} placeholder="Bijvoorbeeld 2500" />
          </label>
          {b.target > 0 && (
            <p className={`mt-2 text-sm font-medium ${b.total > b.target ? "text-[#a8384d]" : "text-sea-dark"}`}>
              {b.total > b.target ? `${euro(b.total - b.target)} boven budget` : `Nog ${euro(b.target - b.total)} over`}
            </p>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold">Waar gaat het naartoe?</h3>
          <ul className="mt-4 space-y-3">
            {perCat.map((c) => (
              <li key={c.id}>
                <div className="flex justify-between text-sm">
                  <span>
                    {c.emoji} {c.label}
                  </span>
                  <span className="font-semibold">{euro(c.total)}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-sand-100">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(c.total / max) * 100}%`, background: c.color }} />
                </div>
              </li>
            ))}
          </ul>
          {(b.activities > 0 || b.bookings > 0) && (
            <p className="mt-3 text-xs text-ink-muted">
              Inclusief {[b.bookings > 0 && `${euro(b.bookings)} aan boekingen`, b.activities > 0 && `${euro(b.activities)} aan uitjes uit de dagplanning`].filter(Boolean).join(" en ")}.
            </p>
          )}
        </Card>
      </div>

      <Card className="overflow-hidden">
        <form onSubmit={add} className="border-b border-sand-100 p-5">
          <h3 className="text-lg font-semibold">Uitgave toevoegen</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_8rem]">
            <input className={btn.input} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Bijvoorbeeld: camping, tol, boodschappen" maxLength={120} aria-label="Omschrijving" />
            <input inputMode="decimal" className={btn.input} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="€" aria-label="Bedrag" />
          </div>
          <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto">
            {BUDGET_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cat === c.id}
                onClick={() => setCat(c.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${cat === c.id ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft"}`}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
          {error && (
            <p className="mt-2 text-sm font-medium text-sun-dark" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className={`${btn.sea} mt-3`}>
            Toevoegen
          </button>
        </form>
        {trip.budget.items.length === 0 ? (
          <p className="p-5 text-sm text-ink-soft">Nog geen uitgaven. Begin met de grote posten: verblijf en vervoer.</p>
        ) : (
          <ul className="divide-y divide-sand-100">
            {[...trip.budget.items].reverse().map((i) => {
              const c = BUDGET_CATEGORIES.find((x) => x.id === i.category)!;
              return (
                <li key={i.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg" style={{ background: `${c.color}22` }} aria-hidden>
                    {c.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{i.label}</p>
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-ink-muted">
                      <input
                        type="checkbox"
                        checked={i.paid}
                        onChange={() => update((t) => ({ ...t, budget: { ...t.budget, items: t.budget.items.map((x) => (x.id === i.id ? { ...x, paid: !x.paid } : x)) } }))}
                        className="accent-[#145f73]"
                      />
                      {i.paid ? "Betaald" : "Nog betalen"}
                    </label>
                  </div>
                  <span className="font-semibold tabular-nums">{euro(i.amount)}</span>
                  <button
                    type="button"
                    aria-label={`${i.label} verwijderen`}
                    className="text-ink-muted hover:text-sun-dark"
                    onClick={() => update((t) => ({ ...t, budget: { ...t.budget, items: t.budget.items.filter((x) => x.id !== i.id) } }))}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
