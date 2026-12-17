"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bar, Card, btn } from "@/components/ui";
import { bolLink } from "@/lib/affiliate";
import { progressOf } from "@/lib/progress";
import { newId, type CustomItem } from "@/lib/trip";
import { itemKey, itemPersons, visibleCategories, type Item } from "@/lib/trips";
import type { TabProps } from "./TripApp";
import { WeatherTips } from "./Weather";

type View = "alles" | "samen" | number;

/** Eén regel op de paklijst: een vast punt of een eigen artikel. */
type Row =
  | { kind: "item"; id: string; item: Item; keys: string[]; qty?: string; who?: string; done: boolean }
  | { kind: "eigen"; id: string; c: CustomItem; keys: string[]; done: boolean };

interface Group {
  id: string;
  title: string;
  emoji: string;
  rows: Row[];
  /** Punten die op "niet nodig" staan (om terug te zetten). */
  skipped: Item[];
}

/** Categorie voor eigen artikelen zonder (zichtbare) categorie. */
const OWN = "eigen";

const openKey = (id: string) => `vakantieplanners:paklijst-open:${id}`;

export function Packing({ trip, update, notify, intent }: TabProps) {
  const [view, setView] = useState<View>("alles");
  const [hideDone, setHideDone] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [newCat, setNewCat] = useState(OWN);
  const [open, setOpen] = useState<Set<string> | null>(null);
  const addInput = useRef<HTMLInputElement>(null);
  // Via de snelle actie "+ Paklijst": meteen in het invulveld.
  useEffect(() => {
    if (intent === "toevoegen") addInput.current?.focus({ preventScroll: true });
  }, [intent]);

  const p = progressOf(trip);
  const s = trip.settings;
  const checked = p.checked;
  const skipped = new Set(trip.skipped);
  const shared = view === "alles" || view === "samen";

  // Punten voor deze weergave: [sleutels om af te vinken, tekst bij de hoeveelheid]
  function rowFor(catId: string, item: Item): Row | null {
    const who = itemPersons(item, s);
    const make = (keys: string[], qty?: string, whoText?: string): Row => ({ kind: "item", id: item.id, item, keys, qty, who: whoText, done: keys.every((k) => checked.has(k)) });
    if (who.length === 0) return shared ? make([itemKey(catId, item.id)], item.qty?.text(s)) : null;
    if (view === "samen") return null;
    if (view === "alles") {
      const keys = who.map((pi) => itemKey(catId, item.id, pi));
      const done = keys.filter((k) => checked.has(k)).length;
      return make(keys, item.qty?.text(s), keys.length > 1 ? `${done} van ${keys.length} ingepakt` : trip.travelers[who[0]]);
    }
    if (!who.includes(view)) return null;
    return make([itemKey(catId, item.id, view)], `${item.qty?.each?.(s) ?? 1}×`);
  }

  const visible = visibleCategories(p.type, s);
  const activeCats = visible.filter((c) => !skipped.has(c.id));
  const skippedCats = visible.filter((c) => skipped.has(c.id));
  const catIds = new Set(activeCats.map((c) => c.id));
  const ownRow = (c: CustomItem): Row => ({ kind: "eigen", id: c.id, c, keys: [`eigen:${c.id}`], done: checked.has(`eigen:${c.id}`) });
  const customIn = (catId: string) => (shared ? trip.custom.filter((c) => (c.cat && catIds.has(c.cat) ? c.cat : OWN) === catId).map(ownRow) : []);

  const groups: Group[] = [
    { id: OWN, title: "Eigen spullen", emoji: "✨", rows: customIn(OWN), skipped: [] },
    ...activeCats.map((c) => ({
      id: c.id,
      title: c.title,
      emoji: c.emoji,
      rows: [...c.items.filter((i) => !skipped.has(itemKey(c.id, i.id))).flatMap((i) => rowFor(c.id, i) ?? []), ...customIn(c.id)],
      skipped: shared ? c.items.filter((i) => skipped.has(itemKey(c.id, i.id))) : [],
    })),
  ].filter((g) => g.rows.length > 0 || g.skipped.length > 0);

  const allKeys = groups.flatMap((g) => g.rows.flatMap((r) => r.keys));
  const doneCount = allKeys.filter((k) => checked.has(k)).length;
  const complete = (g: Group) => g.rows.length > 0 && g.rows.every((r) => r.done);

  // Welke categorieën open staan: bewaard op dit apparaat. Eerste keer: de eerste die nog niet af is.
  const openSet = open ?? new Set<string>();
  useEffect(() => {
    if (open) return;
    let stored: string[] | null = null;
    try {
      const raw = localStorage.getItem(openKey(trip.id));
      stored = raw ? (JSON.parse(raw) as string[]) : null;
    } catch {
      stored = null;
    }
    const first = groups.find((g) => !complete(g));
    setOpen(new Set(Array.isArray(stored) ? stored : first ? [first.id] : []));
  }, [trip.id]);
  const saveOpen = (next: Set<string>) => {
    setOpen(next);
    try {
      localStorage.setItem(openKey(trip.id), JSON.stringify([...next]));
    } catch {
      // opslag uit
    }
  };
  const toggleOpen = (id: string) => {
    const next = new Set(openSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    saveOpen(next);
  };
  const allOpen = groups.length > 0 && groups.every((g) => openSet.has(g.id));

  /** Afvinken. Is de categorie daarmee helemaal klaar, dan klapt hij dicht en gaat de volgende open. */
  function tick(g: Group, row: Row) {
    const on = !row.done;
    update((t) => {
      const set = new Set(t.checked);
      row.keys.forEach((k) => (on ? set.add(k) : set.delete(k)));
      return { ...t, checked: [...set] };
    });
    if (on && g.rows.every((r) => r === row || r.done)) {
      const next = new Set(openSet);
      next.delete(g.id);
      const i = groups.indexOf(g);
      const follow = [...groups.slice(i + 1), ...groups.slice(0, i)].find((x) => !complete(x));
      if (follow) next.add(follow.id);
      saveOpen(next);
      notify(`${g.emoji} ${g.title}: alles ingepakt`);
      if (follow)
        requestAnimationFrame(() => document.getElementById(`cat-${follow.id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    }
  }

  const setSkip = (key: string, on: boolean) =>
    update((t) => ({ ...t, skipped: on ? [...new Set([...t.skipped, key])] : t.skipped.filter((k) => k !== key) }));

  function addCustom(name: string, cat: string) {
    const clean = name.trim().slice(0, 120);
    if (!clean) return false;
    // Id buiten de wijziging maken: die wordt lokaal én op de server toegepast en moet hetzelfde artikel opleveren.
    const item: CustomItem = { id: newId(10), name: clean, ...(cat !== OWN ? { cat } : {}) };
    update((t) => ({ ...t, custom: [...t.custom.filter((c) => c.id !== item.id), item] }));
    if (!openSet.has(cat)) saveOpen(new Set([...openSet, cat]));
    notify(`"${clean}" toegevoegd`);
    return true;
  }

  // Sticky voortgangsbalk precies onder de tabs.
  const [stickyTop, setStickyTop] = useState(0);
  useLayoutEffect(() => {
    const tabs = document.getElementById("tabs");
    if (!tabs) return;
    const measure = () => setStickyTop((parseFloat(getComputedStyle(tabs).top) || 0) + tabs.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tabs);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const half = Math.ceil(groups.length / 2);
  const columns = [groups.slice(0, half), groups.slice(half)];
  const pct = allKeys.length ? Math.round((doneCount / allKeys.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Iets toevoegen: altijd bovenaan, niet onder 100+ regels */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (addCustom(newItem, newCat)) setNewItem("");
        }}
        className="no-print flex flex-wrap gap-2"
      >
        <input ref={addInput} value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Eigen artikel toevoegen…" aria-label="Eigen artikel toevoegen" className={`${btn.input} min-w-0 flex-[3_1_14rem] py-2.5`} maxLength={120} enterKeyHint="done" />
        {newItem.trim() && (
        <select value={newCat} onChange={(e) => setNewCat(e.target.value)} aria-label="Onder welke categorie" className={`${btn.input} w-auto min-w-0 flex-[1_1_9rem] py-2.5 text-sm`}>
          <option value={OWN}>✨ Eigen spullen</option>
          {activeCats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.title}
            </option>
          ))}
        </select>
        )}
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

      {/* Voortgang: blijft bovenin staan tijdens het scrollen */}
      <div className="sticky z-20 -mx-1 px-1 print:static" style={{ top: stickyTop }}>
        <Card className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
              <span className="truncate font-semibold">
                {typeof view === "number" ? `Lijstje van ${trip.travelers[view]}` : view === "samen" ? "Gezamenlijke spullen" : "Paklijst"}
              </span>
              <span className="shrink-0 tabular-nums text-ink-muted">
                {doneCount} van {allKeys.length} · {pct}%
              </span>
            </div>
            <Bar value={allKeys.length ? doneCount / allKeys.length : 0} />
          </div>
          <button type="button" onClick={() => saveOpen(allOpen ? new Set() : new Set(groups.map((g) => g.id)))} className="no-print shrink-0 rounded-full border border-sand-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-sea hover:text-sea">
            {allOpen ? "Alles dicht" : "Alles open"}
          </button>
        </Card>
      </div>

      <div className="no-print -mt-1 flex flex-wrap gap-x-5 gap-y-1 px-1 text-sm">
        <button type="button" onClick={() => setHideDone(!hideDone)} className="py-1 font-medium text-ink-soft hover:text-sea" aria-pressed={hideDone}>
          {hideDone ? "👁️ Toon ingepakt" : "🙈 Verberg ingepakt"}
        </button>
        <button type="button" onClick={() => window.print()} className="py-1 font-medium text-ink-soft hover:text-sea">
          🖨️ Printen
        </button>
      </div>

      {doneCount === allKeys.length && allKeys.length > 0 && (
        <div className="animate-pop rounded-2xl bg-sea p-5 text-center text-white">
          <p className="text-3xl">🎉</p>
          <p className="mt-1 font-display text-xl font-semibold">Alles ingepakt!</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start">
        {columns.map((col, ci) => (
          <div key={ci} className="min-w-0 space-y-3">
            {col.map((g) => (
              <CategoryCard
                key={g.id}
                g={g}
                open={openSet.has(g.id)}
                hideDone={hideDone}
                shared={shared}
                onToggleOpen={() => toggleOpen(g.id)}
                onTick={(r) => tick(g, r)}
                onSkip={(key, on, label) => {
                  setSkip(key, on);
                  if (on) notify(`"${label}" staat op niet nodig`);
                }}
                onAdd={(name) => addCustom(name, g.id)}
                onRename={(id, name) => update((t) => ({ ...t, custom: t.custom.map((c) => (c.id === id ? { ...c, name: name.slice(0, 120) } : c)) }))}
                onRemove={(id) => update((t) => ({ ...t, custom: t.custom.filter((c) => c.id !== id), checked: t.checked.filter((k) => k !== `eigen:${id}`) }))}
              />
            ))}
          </div>
        ))}
      </div>

      {shared && skippedCats.length > 0 && (
        <div className="no-print rounded-2xl bg-sand-100/70 px-4 py-3 text-sm text-ink-soft">
          <span className="font-medium">Niet nodig voor deze reis:</span>{" "}
          {skippedCats.map((c, i) => (
            <span key={c.id}>
              {i > 0 && " · "}
              {c.emoji} {c.title}{" "}
              <button type="button" className="font-semibold text-sea-dark underline-offset-2 hover:underline" onClick={() => setSkip(c.id, false)}>
                terugzetten
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryCard({
  g,
  open,
  hideDone,
  shared,
  onToggleOpen,
  onTick,
  onSkip,
  onAdd,
  onRename,
  onRemove,
}: {
  g: Group;
  open: boolean;
  hideDone: boolean;
  shared: boolean;
  onToggleOpen: () => void;
  onTick: (r: Row) => void;
  onSkip: (key: string, on: boolean, label: string) => void;
  onAdd: (name: string) => boolean;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [showSkipped, setShowSkipped] = useState(false);
  const done = g.rows.filter((r) => r.done).length;
  const total = g.rows.length;
  const allDone = total > 0 && done === total;
  // Nog te doen bovenaan, ingepakt zakt naar beneden.
  const rows = [...g.rows.filter((r) => !r.done), ...(hideDone ? [] : g.rows.filter((r) => r.done))];
  const bodyId = `cat-body-${g.id}`;

  return (
    <Card className="scroll-mt-40 break-inside-avoid">
      <h3 id={`cat-${g.id}`} className="scroll-mt-40">
        <button type="button" onClick={onToggleOpen} aria-expanded={open} aria-controls={bodyId} className="flex w-full items-center gap-3 rounded-[var(--radius-card)] px-4 py-3 text-left transition hover:bg-sand-50 sm:px-5">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl ${allDone ? "bg-sea-soft" : "bg-sand-100"}`} aria-hidden>
            {g.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className={`truncate font-semibold ${allDone ? "text-ink-muted" : ""}`}>{g.title}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${allDone ? "bg-sea text-white" : "bg-sand-100 text-ink-muted"}`}>
                {allDone ? "✓ " : ""}
                {done}/{total}
              </span>
            </span>
            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-sand-100">
              <span className="block h-full rounded-full bg-sea transition-all duration-500" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
            </span>
          </span>
          <svg viewBox="0 0 20 20" className={`no-print h-5 w-5 shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden>
            <path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </h3>

      <div id={bodyId} className={open ? "" : "hidden print:block"}>
        {rows.length > 0 && (
          <ul className="divide-y divide-sand-100 border-t border-sand-100">
            {rows.map((r) => (
              <RowLine key={`${r.kind}:${r.id}`} r={r} catId={g.id} onTick={() => onTick(r)} onSkip={onSkip} onRename={onRename} onRemove={onRemove} />
            ))}
          </ul>
        )}
        {hideDone && rows.length === 0 && total > 0 && <p className="border-t border-sand-100 px-5 py-3 text-sm text-ink-muted">Alles uit deze categorie is ingepakt.</p>}

        {shared && (
          <div className="no-print space-y-2 rounded-b-[var(--radius-card)] border-t border-sand-100 bg-sand-50/60 px-4 py-2.5 sm:px-5">
            {adding ? (
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (onAdd(draft)) setDraft("");
                }}
              >
                <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Toevoegen aan ${g.title.toLowerCase()}…`} aria-label={`Eigen artikel toevoegen aan ${g.title}`} maxLength={120} enterKeyHint="done" className={`${btn.input} py-2 text-sm`} />
                <button type="submit" className={`${btn.sea} px-4`} disabled={!draft.trim()}>
                  Voeg toe
                </button>
                <button type="button" className="px-2 text-sm text-ink-muted" onClick={() => (setAdding(false), setDraft(""))} aria-label="Stoppen met toevoegen">
                  ✕
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
                <button type="button" className="py-1.5 font-semibold text-sea-dark" onClick={() => setAdding(true)}>
                  + Eigen artikel
                </button>
                <span className="flex flex-wrap gap-x-4">
                  {g.skipped.length > 0 && (
                    <button type="button" className="py-1.5 text-ink-muted hover:text-ink" onClick={() => setShowSkipped(!showSkipped)} aria-expanded={showSkipped}>
                      {g.skipped.length} niet nodig {showSkipped ? "▴" : "▾"}
                    </button>
                  )}
                  {g.id !== OWN && (
                    <button type="button" className="py-1.5 text-ink-muted hover:text-ink" onClick={() => onSkip(g.id, true, g.title)}>
                      Hele categorie niet nodig
                    </button>
                  )}
                </span>
              </div>
            )}
            {showSkipped && g.skipped.length > 0 && (
              <ul className="space-y-1 pb-1">
                {g.skipped.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 text-sm text-ink-muted">
                    <span className="line-through decoration-sand-300">{i.name}</span>
                    <button type="button" className="shrink-0 py-1 font-semibold text-sea-dark" onClick={() => onSkip(itemKey(g.id, i.id), false, i.name)}>
                      Terugzetten
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

function RowLine({
  r,
  catId,
  onTick,
  onSkip,
  onRename,
  onRemove,
}: {
  r: Row;
  catId: string;
  onTick: () => void;
  onSkip: (key: string, on: boolean, label: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const name = r.kind === "item" ? r.item.name : r.c.name;
  const [draft, setDraft] = useState(name);

  if (r.kind === "eigen" && editing) {
    const save = () => {
      const v = draft.trim();
      if (v && v !== name) onRename(r.c.id, v);
      setEditing(false);
    };
    return (
      <li className="px-4 py-2.5 sm:px-5">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={save} maxLength={120} aria-label="Naam van het artikel" enterKeyHint="done" className={`${btn.input} py-2 text-sm`} />
          <button type="submit" className={`${btn.sea} px-4`}>
            Opslaan
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={`flex flex-wrap items-start gap-x-2 px-4 transition sm:flex-nowrap sm:px-5 ${r.done ? "bg-sand-50/50" : ""}`}>
      <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-start gap-3 py-3">
        <Check on={r.done} onChange={onTick} />
        <span className={`min-w-0 transition ${r.done ? "text-ink-muted line-through decoration-sand-300 opacity-70" : ""}`}>
          {name}
          {r.kind === "item" && r.qty && <span className="ml-2 whitespace-nowrap text-sm text-ink-muted no-underline">{r.qty}</span>}
          {r.kind === "eigen" && catId !== OWN && <span className="ml-2 rounded-full bg-sun/10 px-1.5 py-0.5 text-[11px] font-semibold text-sun-dark">eigen</span>}
          {r.kind === "item" && r.who && <span className="block text-xs text-ink-muted">{r.who}</span>}
        </span>
      </label>
      <span className="no-print flex shrink-0 items-center gap-1 py-2.5">
        {r.kind === "item" && r.item.shop && !r.done && (
          <a href={bolLink(r.item.shop)} target="_blank" rel="sponsored noopener noreferrer" className="hidden rounded-full border border-sand-200 px-2.5 py-1 text-xs font-semibold text-[#0000a4] hover:bg-sand-50 sm:inline-block" aria-label={`${name} bekijken bij bol`}>
            Koop bij bol
          </a>
        )}
        {r.kind === "item" ? (
          <RowMenu
            label={name}
            items={[
              { text: "Niet nodig voor deze reis", onClick: () => onSkip(itemKey(catId, r.item.id), true, name) },
            ]}
          />
        ) : (
          <RowMenu
            label={name}
            items={[
              { text: "Naam aanpassen", onClick: () => (setDraft(name), setEditing(true)) },
              { text: "Verwijderen", onClick: () => onRemove(r.c.id) },
            ]}
          />
        )}
      </span>
      {r.kind === "item" && r.item.shop && !r.done && (
        <div className="no-print -mt-1.5 basis-full pb-3 pl-9 sm:hidden">
          <a href={bolLink(r.item.shop)} target="_blank" rel="sponsored noopener noreferrer" className="inline-block rounded-full border border-sand-200 px-2.5 py-1 text-xs font-semibold text-[#0000a4] hover:bg-sand-50" aria-label={`${name} bekijken bij bol`}>
            Koop bij bol
          </a>
        </div>
      )}
    </li>
  );
}

/** Klein menu (⋯) per regel: houdt de lijst rustig, maar alles blijft met één tik bereikbaar. */
function RowMenu({ label, items }: { label: string; items: { text: string; onClick: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={`Meer opties voor ${label}`} aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)} className="grid h-9 w-9 place-items-center rounded-full text-lg leading-none text-ink-muted transition hover:bg-sand-100 hover:text-ink">
        ⋯
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-30 w-56 overflow-hidden rounded-2xl border border-sand-200 bg-white py-1 text-sm shadow-[var(--shadow-lift)]">
          {items.map((it) => (
            <button
              key={it.text}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              className="block w-full px-4 py-3 text-left hover:bg-sand-50"
            >
              {it.text}
            </button>
          ))}
        </div>
      )}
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
