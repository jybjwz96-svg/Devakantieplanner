"use client";

import { useEffect, useRef, useState } from "react";
import { Scene } from "@/components/Scene";
import { btn } from "@/components/ui";
import { photoUrl } from "@/lib/sync";
import { addDays, dayCount, euro, fmtDate, newId, type Activity, type Trip } from "@/lib/trip";
import { useUpload } from "./Photos";
import type { TabProps } from "./TripApp";

const dayLabel = (trip: Trip, day: number) => (day < 0 ? "Ideeën" : trip.start ? fmtDate(addDays(trip.start, day), { weekday: "long", day: "numeric", month: "long" }) : `Dag ${day + 1}`);

const blankActivity = (day: number): Activity => ({ id: newId(10), day, time: "", title: "", description: "", cost: 0, photoId: "" });

export function Days({ trip, update, notify, intent }: TabProps) {
  // Via de snelle actie "+ Activiteit": meteen het formulier open, op de eerste dag (dag kies je in het formulier).
  const [editing, setEditing] = useState<Activity | null>(() => (intent === "toevoegen" ? blankActivity(trip.start ? 0 : -1) : null));
  const days = Array.from({ length: dayCount(trip) }, (_, i) => i);
  const n = dayCount(trip);
  // Activiteiten op een dag die (na het inkorten van de reis) niet meer bestaat, komen bij de ideeën.
  const byDay = (d: number) => trip.activities.filter((a) => (d < 0 ? a.day < 0 || a.day >= n : a.day === d)).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  const ideas = byDay(-1);
  const blank = blankActivity;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Dagplanning</h2>
          <p className="mt-1 text-sm text-ink-soft">Zet uitjes op een dag, met foto, tijd en kosten. Kosten tellen vanzelf mee in het budget.</p>
        </div>
        <button type="button" onClick={() => setEditing(blank(-1))} className={btn.primary}>
          + Activiteit
        </button>
      </div>

      {/* Ideeën */}
      <section className="rounded-[var(--radius-card)] bg-sun-soft/60 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">💡 Ideeën en wensen</h3>
          <button type="button" onClick={() => setEditing(blank(-1))} className="text-sm font-semibold text-sun-dark hover:underline">
            + Idee
          </button>
        </div>
        {ideas.length === 0 ? (
          <p className="mt-2 text-sm text-ink-soft">Wat willen jullie graag doen? Zet het hier en plan het later op een dag.</p>
        ) : (
          <div className="no-scrollbar -mx-1 mt-3 flex gap-3 overflow-x-auto px-1 pb-1">
            {ideas.map((a) => (
              <ActivityCard key={a.id} a={a} trip={trip} onClick={() => setEditing(a)} compact />
            ))}
          </div>
        )}
      </section>

      {/* Tijdlijn per dag */}
      <ol className="relative space-y-4 border-l-2 border-sand-200 pl-6 sm:ml-3">
        {days.map((d) => {
          const list = byDay(d);
          return (
            <li key={d} className="relative">
              <span className={`absolute -left-[33px] top-1.5 grid h-4 w-4 rounded-full border-4 border-sand-50 ${list.length ? "bg-sun" : "bg-sand-300"}`} aria-hidden />
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-lg font-semibold first-letter:uppercase">
                  {dayLabel(trip, d)}
                  {d === 0 && <span className="ml-2 font-sans text-xs font-medium text-ink-muted">aankomst</span>}
                  {d === days.length - 1 && d > 0 && <span className="ml-2 font-sans text-xs font-medium text-ink-muted">terugreis</span>}
                </h3>
                <button type="button" onClick={() => setEditing(blank(d))} className="shrink-0 text-sm font-semibold text-sea hover:underline">
                  + Toevoegen
                </button>
              </div>
              {list.length > 0 && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((a) => (
                    <ActivityCard key={a.id} a={a} trip={trip} onClick={() => setEditing(a)} />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {editing && (
        <ActivityEditor
          trip={trip}
          initial={editing}
          notify={notify}
          onClose={() => setEditing(null)}
          onSave={(a, photo) => {
            update((t) => ({
              ...t,
              photos: photo ? [photo, ...t.photos] : t.photos,
              coverPhotoId: t.coverPhotoId || photo?.id || "",
              activities: t.activities.some((x) => x.id === a.id) ? t.activities.map((x) => (x.id === a.id ? a : x)) : [...t.activities, a].slice(0, 500),
            }));
            notify("Opgeslagen");
            setEditing(null);
          }}
          onDelete={(id) => {
            update((t) => ({ ...t, activities: t.activities.filter((x) => x.id !== id) }));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function ActivityCard({ a, trip, onClick, compact }: { a: Activity; trip: Trip; onClick: () => void; compact?: boolean }) {
  const ph = trip.photos.find((p) => p.id === a.photoId);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group overflow-hidden rounded-2xl bg-white text-left shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${compact ? "w-48 shrink-0" : "w-full"}`}
    >
      <div className={`relative overflow-hidden ${compact ? "h-24" : "h-36"}`}>
        {ph ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(ph.path)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <Scene type={trip.type} className="h-full w-full" />
        )}
        {a.time && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold">🕐 {a.time}</span>}
        {a.cost > 0 && <span className="absolute right-2 top-2 rounded-full bg-ink/75 px-2.5 py-0.5 text-xs font-semibold text-white">{euro(a.cost)}</span>}
      </div>
      <div className="p-3">
        <p className="font-semibold leading-snug">{a.title}</p>
        {a.description && !compact && <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{a.description}</p>}
      </div>
    </button>
  );
}

function ActivityEditor({
  trip,
  initial,
  notify,
  onClose,
  onSave,
  onDelete,
}: {
  trip: Trip;
  initial: Activity;
  notify: (m: string) => void;
  onClose: () => void;
  onSave: (a: Activity, newPhoto?: import("@/lib/trip").Photo) => void;
  onDelete: (id: string) => void;
}) {
  const [a, setA] = useState(initial);
  const [cost, setCost] = useState(initial.cost ? String(initial.cost) : "");
  const [newPhoto, setNewPhoto] = useState<import("@/lib/trip").Photo | undefined>();
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { upload, busy } = useUpload(trip.id, notify);
  const exists = trip.activities.some((x) => x.id === initial.id);
  const photos = newPhoto ? [newPhoto, ...trip.photos] : trip.photos;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!a.title.trim()) return setError("Geef de activiteit een naam.");
    const c = cost.trim() ? Number(cost.replace(",", ".")) : 0;
    if (!Number.isFinite(c) || c < 0) return setError("Vul bij kosten een bedrag in, bijvoorbeeld 45 of 12,50.");
    onSave({ ...a, title: a.title.trim(), cost: Math.round(c * 100) / 100 }, newPhoto && a.photoId === newPhoto.id ? newPhoto : undefined);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal
        aria-label={exists ? "Activiteit bewerken" : "Nieuwe activiteit"}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[1.75rem] bg-sand-50 p-5 shadow-[var(--shadow-lift)] sm:rounded-[1.75rem] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">{exists ? "Activiteit bewerken" : "Nieuwe activiteit"}</h2>
          <button type="button" onClick={onClose} aria-label="Sluiten" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-100">
            ×
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <input autoFocus className={btn.input} value={a.title} onChange={(e) => setA({ ...a, title: e.target.value })} placeholder="Bijvoorbeeld: dagje pretpark" maxLength={120} aria-label="Naam van de activiteit" />
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">Wanneer</span>
              <select className={btn.input} value={a.day} onChange={(e) => setA({ ...a, day: Number(e.target.value) })}>
                <option value={-1}>💡 Nog geen dag (idee)</option>
                {Array.from({ length: dayCount(trip) }, (_, i) => (
                  <option key={i} value={i}>
                    {dayLabel(trip, i)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block w-28">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">Tijd</span>
              <input type="time" className={btn.input} value={a.time} onChange={(e) => setA({ ...a, time: e.target.value })} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Omschrijving</span>
            <textarea className={`${btn.input} min-h-20`} value={a.description} onChange={(e) => setA({ ...a, description: e.target.value })} placeholder="Adres, tickets, wat meenemen…" maxLength={1000} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Kosten (€, voor iedereen samen)</span>
            <input inputMode="decimal" className={btn.input} value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0" />
          </label>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Foto</span>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              <button type="button" onClick={() => input.current?.click()} disabled={busy > 0} className="grid h-20 w-20 shrink-0 place-items-center rounded-xl border-2 border-dashed border-sand-300 text-sm text-ink-soft hover:border-sea">
                {busy ? "…" : "📷 Nieuw"}
              </button>
              {photos.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={a.photoId === p.id}
                  onClick={() => setA({ ...a, photoId: a.photoId === p.id ? "" : p.id })}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-4 transition ${a.photoId === p.id ? "border-sea" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoUrl(p.path)} alt={p.caption || "Foto"} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <input
              ref={input}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const [ph] = await upload(e.target.files);
                if (ph) {
                  setNewPhoto(ph);
                  setA((cur) => ({ ...cur, photoId: ph.id }));
                }
              }}
            />
          </div>
        </div>

        {error && (
          <p className="mt-3 text-sm font-medium text-sun-dark" role="alert">
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          {exists ? (
            <button type="button" className="text-sm text-ink-muted underline hover:text-sun-dark" onClick={() => window.confirm("Deze activiteit verwijderen?") && onDelete(a.id)}>
              Verwijderen
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className={btn.sea} disabled={busy > 0}>
            Opslaan
          </button>
        </div>
      </form>
    </div>
  );
}
