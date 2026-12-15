"use client";

import { useEffect, useRef, useState } from "react";
import { Bar, Card, btn } from "@/components/ui";
import { bolLink } from "@/lib/affiliate";
import { progressOf } from "@/lib/progress";
import { newId } from "@/lib/trip";
import { itemKey, itemPersons, visibleCategories, type Item } from "@/lib/trips";
import type { TabProps } from "./TripApp";
import { WeatherTips } from "./Weather";

type View = "alles" | "samen" | number;

export function Packing({ trip, update, notify, intent }: TabProps) {
  const [view, setView] = useState<View>("alles");
  const [hideDone, setHideDone] = useState(false);
  const [newItem, setNewItem] = useState("");
  const addInput = useRef<HTMLInputElement>(null);
  // Via de snelle actie "+ Paklijst": meteen in het invulveld.
  useEffect(() => {
    if (intent === "toevoegen") addInput.current?.focus({ preventScroll: true });
  }, [intent]);
  const p = progressOf(trip);
  const s = trip.settings;
  const checked = p.checked;

  const setKeys = (keys: string[], on: boolean) =>
    update((t) => {
      const set = new Set(t.checked);
      keys.forEach((k) => (on ? set.add(k) : set.delete(k)));
      return { ...t, checked: [...set] };
    });

  // Punten voor deze weergave: [sleutels om af te vinken, tekst bij de hoeveelheid]
  function rowFor(catId: string, item: Item): { keys: string[]; qty?: string; who?: string } | null {
    const who = itemPersons(item, s);
    if (who.length === 0) return view === "alles" || view === "samen" ? { keys: [itemKey(catId, item.id)], qty: item.qty?.text(s) } : null;
    if (view === "samen") return null;
    if (view === "alles") {
      const keys = who.map((pi) => itemKey(catId, item.id, pi));
      const done = keys.filter((k) => checked.has(k)).length;
      return { keys, qty: item.qty?.text(s), who: keys.length > 1 ? `${done}/${keys.length} ingepakt` : trip.travelers[who[0]] };
    }
    if (!who.includes(view)) return null;
    const each = item.qty?.each?.(s) ?? 1;
    return { keys: [itemKey(catId, item.id, view)], qty: `${each}×` };
  }

  const cats = visibleCategories(p.type, s)
    .map((c) => ({ ...c, rows: c.items.flatMap((i) => {
      const r = rowFor(c.id, i);
      return r ? [{ item: i, ...r, done: r.keys.every((k) => checked.has(k)) }] : [];
    }) }))
    .filter((c) => c.rows.length > 0);

  const customRows = view === "alles" || view === "samen" ? trip.custom.map((c) => ({ c, key: `eigen:${c.id}`, done: checked.has(`eigen:${c.id}`) })) : [];
  const all = [...cats.flatMap((c) => c.rows.flatMap((r) => r.keys)), ...customRows.map((r) => r.key)];
  const doneCount = all.filter((k) => checked.has(k)).length;

  function addCustom(e: React.FormEvent) {
    e.preventDefault();
    const name = newItem.trim();
    if (!name) return;
    update((t) => ({ ...t, custom: [...t.custom, { id: newId(10), name: name.slice(0, 120) }] }));
    setNewItem("");
    notify(`"${name}" toegevoegd`);
  }

  return (
    <div className="space-y-4">
      {/* Iets toevoegen: altijd bovenaan, niet onder 100+ regels */}
      <form onSubmit={addCustom} className="no-print flex gap-2">
        <input ref={addInput} value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Iets toevoegen aan de paklijst…" aria-label="Iets toevoegen aan de paklijst" className={`${btn.input} py-2.5`} maxLength={120} enterKeyHint="done" />
        <button type="submit" className={`${btn.sea} px-5`} disabled={!newItem.trim()}>
          Toevoegen
        </button>
      </form>

      {/* Voor wie */}
      <div className="no-print no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        <Chip active={view === "alles"} onClick={() => setView("alles")}>
          Alles
        </Chip>
        {trip.travelers.map((name, i) => (
          <Chip key={i} active={view === i} onClick={() => setView(i)}>
            {i < s.adults ? "🧑" : "🧒"} {name}
          </Chip>
        ))}
        <Chip active={view === "samen"} onClick={() => setView("samen")}>
          🧺 Gezamenlijk
        </Chip>
      </div>

      <WeatherTips trip={trip} update={update} notify={notify} />

      <Card className="flex flex-wrap items-center gap-4 p-5">
        <div className="min-w-48 flex-1">
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="font-semibold">
              {typeof view === "number" ? `Lijstje van ${trip.travelers[view]}` : view === "samen" ? "Gezamenlijke spullen" : "Hele paklijst"}
            </span>
            <span className="text-ink-muted">
              {doneCount} van {all.length}
            </span>
          </div>
          <Bar value={all.length ? doneCount / all.length : 0} />
        </div>
        <div className="no-print flex gap-2">
          <button type="button" onClick={() => setHideDone(!hideDone)} className={btn.ghost} aria-pressed={hideDone}>
            {hideDone ? "Toon ingepakt" : "Verberg ingepakt"}
          </button>
          <button type="button" onClick={() => window.print()} className={btn.ghost}>
            🖨️ Printen
          </button>
        </div>
      </Card>

      {doneCount === all.length && all.length > 0 && (
        <div className="animate-pop rounded-2xl bg-sea p-5 text-center text-white">
          <p className="text-3xl">🎉</p>
          <p className="mt-1 font-display text-xl font-semibold">Alles ingepakt!</p>
        </div>
      )}

      <div className="columns-1 gap-5 md:columns-2 [&>*]:mb-5">
        {(view === "alles" || view === "samen") && customRows.length > 0 && (
          <Card className="break-inside-avoid overflow-hidden">
            <h3 className="px-5 pt-4 text-lg font-semibold">✨ Eigen spullen</h3>
            <ul className="mt-2 divide-y divide-sand-100">
              {customRows
                .filter((r) => !(hideDone && r.done))
                .map((r) => (
                  <li key={r.c.id} className="flex items-center gap-3 px-5 py-3">
                    <label className="flex flex-1 cursor-pointer items-start gap-3">
                      <Check on={r.done} onChange={() => setKeys([r.key], !r.done)} />
                      <span className={r.done ? "text-ink-muted line-through" : ""}>{r.c.name}</span>
                    </label>
                    <button
                      type="button"
                      aria-label={`${r.c.name} verwijderen`}
                      className="no-print text-ink-muted hover:text-sun-dark"
                      onClick={() => update((t) => ({ ...t, custom: t.custom.filter((x) => x.id !== r.c.id), checked: t.checked.filter((k) => k !== r.key) }))}
                    >
                      ×
                    </button>
                  </li>
                ))}
            </ul>
          </Card>
        )}

        {cats.map((c) => {
          const rows = hideDone ? c.rows.filter((r) => !r.done) : c.rows;
          const cDone = c.rows.filter((r) => r.done).length;
          if (rows.length === 0 && hideDone) return null;
          return (
            <Card key={c.id} className="break-inside-avoid overflow-hidden">
              <div className="flex items-center justify-between gap-3 px-5 pt-4">
                <h3 className="text-lg font-semibold">
                  <span aria-hidden>{c.emoji}</span> {c.title}
                </h3>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cDone === c.rows.length ? "bg-sea text-white" : "bg-sand-100 text-ink-muted"}`}>
                  {cDone}/{c.rows.length}
                </span>
              </div>
              <ul className="mt-2 divide-y divide-sand-100">
                {rows.map((r) => (
                  <li key={r.item.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                      <Check on={r.done} onChange={() => setKeys(r.keys, !r.done)} />
                      <span className={`transition ${r.done ? "text-ink-muted line-through" : ""}`}>
                        {r.item.name}
                        {r.qty && <span className="ml-2 whitespace-nowrap text-sm text-ink-muted">{r.qty}</span>}
                        {r.who && <span className="block text-xs text-ink-muted">{r.who}</span>}
                      </span>
                    </label>
                    {r.item.shop && !r.done && (
                      <span className="no-print ml-8 flex gap-1.5 sm:ml-0">
                        <a href={bolLink(r.item.shop)} target="_blank" rel="sponsored noopener noreferrer" className="rounded-full border border-sand-200 px-2.5 py-1 text-xs font-semibold text-[#0000a4] hover:bg-sand-50" aria-label={`${r.item.name} bekijken bij bol`}>
                          Koop bij bol
                        </a>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}

      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${active ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-300"}`}
    >
      {children}
    </button>
  );
}

export function Check({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <span className="relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center">
      <input type="checkbox" checked={on} onChange={onChange} className="peer absolute inset-0 cursor-pointer opacity-0" />
      <span className={`grid h-6 w-6 place-items-center rounded-lg border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-sea/25 ${on ? "border-sea bg-sea text-white" : "border-sand-300 bg-white"}`} aria-hidden>
        {on && (
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 animate-pop">
            <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </span>
  );
}
