"use client";

import { Bar, Card } from "@/components/ui";
import { progressOf } from "@/lib/progress";
import { addDays, fmtDate } from "@/lib/trip";
import { visibleTimeline } from "@/lib/trips";
import { Check } from "./Packing";
import type { TabProps } from "./TripApp";

export function Todo({ trip, update }: TabProps) {
  const p = progressOf(trip);
  const phases = visibleTimeline(p.type, trip.settings);
  const today = new Date().setHours(0, 0, 0, 0);
  const toggle = (key: string) => update((t) => ({ ...t, checked: t.checked.includes(key) ? t.checked.filter((x) => x !== key) : [...t.checked, key] }));

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="mb-1.5 flex justify-between text-sm">
          <span className="font-semibold">Wat moet er nog geregeld worden?</span>
          <span className="text-ink-muted">
            {p.tasks.done} van {p.tasks.total}
          </span>
        </div>
        <Bar value={p.tasks.total ? p.tasks.done / p.tasks.total : 0} color="bg-sun-bright" />
        {!trip.start && <p className="mt-3 text-sm text-ink-soft">Tip: vul je vertrekdatum in via &quot;Gegevens aanpassen&quot;, dan zie je bij elke stap de datum.</p>}
      </Card>

      <ol className="relative space-y-5 border-l-2 border-dashed border-sand-300 pl-6 sm:ml-3">
        {phases.map((ph) => {
          const due = trip.start ? addDays(trip.start, -ph.daysBefore) : null;
          const keys = ph.tasks.map((t) => `${ph.id}:${t.id}`);
          const done = keys.filter((k) => p.checked.has(k)).length;
          const allDone = done === keys.length;
          const late = due && due.getTime() < today && !allDone;
          return (
            <li key={ph.id} className="relative">
              <span className={`absolute -left-[35px] top-5 grid h-5 w-5 place-items-center rounded-full border-4 border-sand-50 ${allDone ? "bg-sea" : late ? "bg-sun" : "bg-sand-300"}`} aria-hidden />
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-4">
                  <h3 className="text-lg font-semibold">{ph.title}</h3>
                  <span className={`text-sm ${late ? "font-semibold text-sun-dark" : "text-ink-muted"}`}>
                    {due ? (ph.daysBefore === 0 ? fmtDate(due, { weekday: "long", day: "numeric", month: "long" }) : `vanaf ${fmtDate(due)}`) : ""} · {done}/{keys.length}
                  </span>
                </div>
                <ul className="mt-2 divide-y divide-sand-100">
                  {ph.tasks.map((t) => {
                    const key = `${ph.id}:${t.id}`;
                    const on = p.checked.has(key);
                    return (
                      <li key={key} className="px-5 py-3">
                        <label className="flex cursor-pointer items-start gap-3">
                          <Check on={on} onChange={() => toggle(key)} />
                          <span className={on ? "text-ink-muted line-through" : ""}>{t.name}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
