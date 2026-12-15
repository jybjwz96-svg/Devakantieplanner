"use client";

import { useEffect, useMemo, useState } from "react";
import { amazonLink, bolLink } from "@/lib/affiliate";
import { decodeShare, encodeShare, loadPlan, removePlan, savePlan, type SavedPlan } from "@/lib/plan";
import { allCheckIds, tripBySlug, visibleCategories, visibleTimeline, type Settings, type Transport } from "@/lib/trips";

export function Planner({ slug }: { slug: string }) {
  const trip = tripBySlug(slug)!;
  const [plan, setPlan] = useState<SavedPlan>(() => ({ slug, settings: trip.defaults, checked: [], updated: 0 }));
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<"paklijst" | "planning">("paklijst");
  const [notice, setNotice] = useState("");

  // Planning ophalen: eerst een gedeelde link (#p=...), anders wat op dit apparaat bewaard is.
  useEffect(() => {
    const m = window.location.hash.match(/^#p=(.+)$/);
    const shared = m ? decodeShare(m[1], trip) : null;
    if (shared) {
      setPlan(shared);
      savePlan(shared);
      history.replaceState(null, "", window.location.pathname);
      setNotice("Gedeelde planning geopend en op dit apparaat bewaard.");
    } else {
      const saved = loadPlan(trip);
      if (saved) setPlan(saved);
    }
    setLoaded(true);
  }, [slug]);

  const update = (fn: (p: SavedPlan) => SavedPlan) =>
    setPlan((p) => {
      const next = { ...fn(p), updated: Date.now() };
      savePlan(next);
      return next;
    });

  const s = plan.settings;
  const setSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => update((p) => ({ ...p, settings: { ...p.settings, [key]: value } }));
  const checked = useMemo(() => new Set(plan.checked), [plan.checked]);
  const toggle = (id: string) => update((p) => ({ ...p, checked: checked.has(id) ? p.checked.filter((x) => x !== id) : [...p.checked, id] }));

  const categories = visibleCategories(trip, s);
  const timeline = visibleTimeline(trip, s);
  const ids = allCheckIds(trip, s);
  const done = ids.filter((id) => checked.has(id)).length;
  const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}#p=${encodeShare(plan)}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: `Onze ${trip.name.toLowerCase()}-planning`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNotice("Link gekopieerd! Stuur hem naar je reisgenoten.");
    } catch {
      // delen geannuleerd
    }
  }

  function reset() {
    if (!window.confirm("Weet je het zeker? Alle vinkjes en instellingen gaan weg.")) return;
    removePlan(slug);
    setPlan({ slug, settings: trip.defaults, checked: [], updated: 0 });
  }

  return (
    <div className={`space-y-6 transition-opacity ${loaded ? "opacity-100" : "opacity-60"}`}>
      {notice && (
        <p role="status" className="rounded-2xl bg-sea-soft px-4 py-3 text-sm text-sea-dark">
          {notice}
        </p>
      )}

      {/* Instellingen */}
      <section className="no-print rounded-[var(--radius-card)] border border-sand-200 bg-white p-5 shadow-[var(--shadow-soft)]">
        <h2 className="mb-4 text-xl font-semibold">Wie gaan er mee?</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Stepper label="Volwassenen" value={s.adults} min={1} max={12} onChange={(v) => setSetting("adults", v)} />
          <Stepper label="Kinderen" value={s.kids} min={0} max={10} onChange={(v) => setSetting("kids", v)} />
          <Stepper label="Nachten" value={s.nights} min={1} max={60} onChange={(v) => setSetting("nights", v)} />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <div className="inline-flex rounded-full bg-sand-100 p-1" role="group" aria-label="Vervoer">
            {(["auto", "vliegtuig"] as Transport[]).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={s.transport === t}
                onClick={() => setSetting("transport", t)}
                className={`rounded-full px-4 py-2 text-sm font-medium ${s.transport === t ? "bg-white text-ink shadow-sm" : "text-ink-soft"}`}
              >
                {t === "auto" ? "🚗 Met de auto" : "✈️ Met het vliegtuig"}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={s.dog}
            onClick={() => setSetting("dog", !s.dog)}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${s.dog ? "border-sea bg-sea-soft text-sea-dark" : "border-sand-200 text-ink-soft"}`}
          >
            🐶 Hond mee {s.dog ? "✓" : ""}
          </button>
        </div>
      </section>

      {/* Voortgang en knoppen */}
      <section className="flex flex-wrap items-center gap-3">
        <div className="min-w-48 flex-1">
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium">
              {done} van {ids.length} afgevinkt
            </span>
            <span className="text-ink-muted">{pct}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-sand-200">
            <div className="h-full rounded-full bg-sea transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="no-print flex gap-2">
          <button type="button" onClick={share} className="rounded-full bg-sun px-4 py-2 text-sm font-medium text-white hover:opacity-90">
            Delen
          </button>
          <button type="button" onClick={() => window.print()} className="rounded-full border border-sand-300 px-4 py-2 text-sm font-medium hover:bg-sand-100">
            Printen
          </button>
          <button type="button" onClick={reset} className="rounded-full px-3 py-2 text-sm text-ink-muted hover:text-ink">
            Opnieuw
          </button>
        </div>
      </section>

      {/* Tabs */}
      <div className="no-print inline-flex rounded-full bg-sand-100 p-1" role="tablist">
        {(["paklijst", "planning"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-sm font-medium ${tab === t ? "bg-white text-ink shadow-sm" : "text-ink-soft"}`}
          >
            {t === "paklijst" ? "🧳 Paklijst" : "🗓️ Planning"}
          </button>
        ))}
      </div>

      <div className={tab === "paklijst" ? "space-y-4" : "hidden space-y-4 print:block"}>
        {categories.map((c) => {
          const cDone = c.items.filter((i) => checked.has(`${c.id}:${i.id}`)).length;
          return (
            <details key={c.id} open className="group rounded-[var(--radius-card)] border border-sand-200 bg-white shadow-[var(--shadow-soft)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
                <h3 className="text-lg font-semibold">
                  <span aria-hidden>{c.emoji}</span> {c.title}
                </h3>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${cDone === c.items.length ? "bg-sea-soft text-sea-dark" : "bg-sand-100 text-ink-muted"}`}>
                  {cDone}/{c.items.length}
                </span>
              </summary>
              <ul className="divide-y divide-sand-100 border-t border-sand-100">
                {c.items.map((i) => {
                  const id = `${c.id}:${i.id}`;
                  return (
                    <CheckRow key={id} id={id} checked={checked.has(id)} onToggle={toggle} label={i.name} qty={i.qty?.(s)} shop={i.shop} />
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>

      <div className={tab === "planning" ? "space-y-4" : "hidden space-y-4 print:block"}>
        {timeline.map((p) => (
          <section key={p.id} className="rounded-[var(--radius-card)] border border-sand-200 bg-white shadow-[var(--shadow-soft)]">
            <h3 className="px-5 py-4 text-lg font-semibold">{p.title}</h3>
            <ul className="divide-y divide-sand-100 border-t border-sand-100">
              {p.tasks.map((t) => {
                const id = `${p.id}:${t.id}`;
                return <CheckRow key={id} id={id} checked={checked.has(id)} onToggle={toggle} label={t.name} />;
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function CheckRow({ id, checked, onToggle, label, qty, shop }: { id: string; checked: boolean; onToggle: (id: string) => void; label: string; qty?: string; shop?: string }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3">
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
        <input type="checkbox" checked={checked} onChange={() => onToggle(id)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#1d6a85]" />
        <span className={checked ? "text-ink-muted line-through" : ""}>
          {label}
          {qty && <span className="ml-2 whitespace-nowrap text-sm text-ink-muted">{qty}</span>}
        </span>
      </label>
      {shop && !checked && (
        <span className="no-print ml-8 flex gap-1.5 sm:ml-0">
          <a href={bolLink(shop)} target="_blank" rel="sponsored noopener noreferrer" className="rounded-full border border-sand-200 px-2.5 py-1 text-xs font-medium text-[#0000a4] hover:bg-sand-100">
            bol
          </a>
          <a href={amazonLink(shop)} target="_blank" rel="sponsored noopener noreferrer" className="rounded-full border border-sand-200 px-2.5 py-1 text-xs font-medium text-ink hover:bg-sand-100">
            Amazon
          </a>
        </span>
      )}
    </li>
  );
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink-soft">{label}</p>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`${label} minder`} disabled={value <= min} onClick={() => onChange(value - 1)} className="h-10 w-10 rounded-full border border-sand-200 text-lg disabled:opacity-40">
          −
        </button>
        <span className="w-10 text-center text-lg font-semibold tabular-nums">{value}</span>
        <button type="button" aria-label={`${label} meer`} disabled={value >= max} onClick={() => onChange(value + 1)} className="h-10 w-10 rounded-full border border-sand-200 text-lg disabled:opacity-40">
          +
        </button>
      </div>
    </div>
  );
}
