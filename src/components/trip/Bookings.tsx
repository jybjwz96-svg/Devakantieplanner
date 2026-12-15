"use client";

import { useEffect, useRef, useState } from "react";
import { Card, Empty, btn } from "@/components/ui";
import { uploadDocument } from "@/lib/photos";
import { docUrl, online } from "@/lib/sync";
import { BOOKING_KINDS, euro, fmtDate, newId, parseDate, type Booking, type Doc, type Trip } from "@/lib/trip";
import type { TabProps, Update } from "./TripApp";

const kindOf = (id: string) => BOOKING_KINDS.find((k) => k.id === id) ?? BOOKING_KINDS[BOOKING_KINDS.length - 1];
const sizeText = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} kB`);

export function bookingWhen(b: Booking) {
  if (!b.date) return "Geen datum";
  const a = fmtDate(parseDate(b.date), { weekday: "short", day: "numeric", month: "short" });
  const e = b.endDate && b.endDate !== b.date ? ` – ${fmtDate(parseDate(b.endDate), { weekday: "short", day: "numeric", month: "short" })}` : "";
  return `${a}${e}${b.time ? ` · ${b.time}` : ""}`;
}

const blankBooking = (trip: Trip): Booking => ({ id: newId(10), kind: "verblijf", title: "", date: trip.start, endDate: trip.end, time: "", reference: "", address: "", cost: 0, paid: false, notes: "" });

export function Bookings({ trip, update, notify, intent }: TabProps) {
  // Via de snelle actie "+ Boeking" op het overzicht: meteen het formulier open.
  const [editing, setEditing] = useState<Booking | null>(() => (intent === "toevoegen" ? blankBooking(trip) : null));
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const sorted = [...trip.bookings].sort((a, b) => (a.date || "9").localeCompare(b.date || "9") || a.time.localeCompare(b.time));
  const loose = trip.documents.filter((d) => !d.bookingId || !trip.bookings.some((b) => b.id === d.bookingId));
  const total = trip.bookings.reduce((s, b) => s + b.cost, 0);
  const open = trip.bookings.filter((b) => !b.paid && b.cost > 0).reduce((s, b) => s + b.cost, 0);

  const blank = () => blankBooking(trip);

  async function addDocs(files: FileList | null, bookingId = "") {
    if (!files?.length) return;
    if (!online) return notify("Documenten toevoegen kan alleen met internet.");
    setBusy(true);
    const added: Doc[] = [];
    for (const f of Array.from(files).slice(0, 10)) {
      try {
        added.push(await uploadDocument(trip.id, f, bookingId));
      } catch (e) {
        notify(e instanceof Error ? e.message : "Uploaden lukte niet.");
      }
    }
    setBusy(false);
    if (added.length) {
      update((t) => ({ ...t, documents: [...t.documents, ...added].slice(0, 200) }));
      notify(added.length === 1 ? "Document bewaard 📎" : `${added.length} documenten bewaard 📎`);
    }
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Boekingen en documenten</h2>
          <p className="mt-1 text-sm text-ink-soft">Alles wat geboekt is op één plek, met boekingsnummers en tickets bij de hand.</p>
        </div>
        <button type="button" onClick={() => setEditing(blank())} className={btn.primary}>
          + Boeking
        </button>
      </div>

      {trip.bookings.length > 0 && (
        <div className="grid grid-cols-3 gap-3 text-center">
          <Card className="p-4">
            <p className="font-display text-2xl font-semibold">{trip.bookings.length}</p>
            <p className="text-xs text-ink-muted">boekingen</p>
          </Card>
          <Card className="p-4">
            <p className="font-display text-2xl font-semibold">{euro(total)}</p>
            <p className="text-xs text-ink-muted">totaal</p>
          </Card>
          <Card className="p-4">
            <p className={`font-display text-2xl font-semibold ${open ? "text-sun-dark" : "text-sea"}`}>{open ? euro(open) : "✓"}</p>
            <p className="text-xs text-ink-muted">{open ? "nog te betalen" : "alles betaald"}</p>
          </Card>
        </div>
      )}

      {sorted.length === 0 ? (
        <Empty emoji="🎫" title="Nog geen boekingen" text="Zet hier je camping, vlucht, huurauto en tickets neer. De kosten tellen vanzelf mee in je budget en alles komt in de kalender.">
          <button type="button" onClick={() => setEditing(blank())} className={btn.sea}>
            Eerste boeking toevoegen
          </button>
        </Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {sorted.map((b) => {
            const k = kindOf(b.kind);
            const docs = trip.documents.filter((d) => d.bookingId === b.id);
            return (
              <li key={b.id}>
                <Card className="relative overflow-hidden">
                  <div className="absolute inset-y-0 left-0 w-1.5 bg-sun-bright" aria-hidden />
                  <button type="button" onClick={() => setEditing(b)} className="block w-full p-5 pl-6 text-left">
                    <div className="flex items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sun-soft text-xl" aria-hidden>
                        {k.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-ink-muted">
                          {k.label} · {bookingWhen(b)}
                        </p>
                        <p className="truncate text-lg font-semibold">{b.title}</p>
                        {b.reference && (
                          <p className="mt-1 inline-block rounded-lg bg-sand-100 px-2 py-0.5 font-mono text-sm">
                            #{b.reference}
                          </p>
                        )}
                        {b.address && <p className="mt-1 truncate text-sm text-ink-soft">📍 {b.address}</p>}
                      </div>
                      {b.cost > 0 && (
                        <div className="text-right">
                          <p className="font-semibold">{euro(b.cost)}</p>
                          <p className={`text-xs ${b.paid ? "text-sea" : "text-sun-dark"}`}>{b.paid ? "betaald" : "nog betalen"}</p>
                        </div>
                      )}
                    </div>
                  </button>
                  {docs.length > 0 && (
                    <ul className="flex flex-wrap gap-2 border-t border-sand-100 px-5 py-3 pl-6">
                      {docs.map((d) => (
                        <DocChip key={d.id} d={d} />
                      ))}
                    </ul>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">📁 Documentenmap</h3>
            <p className="text-sm text-ink-soft">Tickets, boardingpasses en bevestigingen (PDF of foto, max. 10 MB).</p>
          </div>
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className={btn.ghost}>
            {busy ? "Uploaden…" : "+ Document"}
          </button>
          <input ref={input} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addDocs(e.target.files)} />
        </div>
        {loose.length > 0 && (
          <ul className="mt-4 divide-y divide-sand-100">
            {loose.map((d) => (
              <DocRow key={d.id} d={d} trip={trip} update={update} />
            ))}
          </ul>
        )}
        <p className="mt-4 rounded-xl bg-sand-50 p-3 text-xs text-ink-soft">
          🔒 Iedereen met de link van deze vakantie kan deze documenten openen. Zet er daarom geen kopie van je paspoort of andere gevoelige papieren in.
        </p>
      </Card>

      {editing && (
        <BookingEditor
          trip={trip}
          initial={editing}
          onClose={() => setEditing(null)}
          onAddDocs={(files, id) => addDocs(files, id)}
          busy={busy}
          update={update}
          onSave={(b) => {
            update((t) => ({ ...t, bookings: t.bookings.some((x) => x.id === b.id) ? t.bookings.map((x) => (x.id === b.id ? b : x)) : [...t.bookings, b].slice(0, 200) }));
            notify("Boeking opgeslagen");
            setEditing(null);
          }}
          onDelete={(id) => {
            update((t) => ({ ...t, bookings: t.bookings.filter((x) => x.id !== id), documents: t.documents.map((d) => (d.bookingId === id ? { ...d, bookingId: "" } : d)) }));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function DocChip({ d }: { d: Doc }) {
  return (
    <li>
      <a href={docUrl(d.path)} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-[16rem] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3 py-1.5 text-xs font-medium hover:border-sea">
        <span aria-hidden>{d.mime === "application/pdf" ? "📄" : "🖼️"}</span>
        <span className="truncate">{d.name}</span>
      </a>
    </li>
  );
}

function DocRow({ d, trip, update }: { d: Doc; trip: Trip; update: Update }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sand-100 text-lg" aria-hidden>
        {d.mime === "application/pdf" ? "📄" : "🖼️"}
      </span>
      <a href={docUrl(d.path)} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 hover:text-sea">
        <p className="truncate font-medium">{d.name}</p>
        <p className="text-xs text-ink-muted">{sizeText(d.size)}</p>
      </a>
      {trip.bookings.length > 0 && (
        <select
          aria-label={`${d.name} koppelen aan een boeking`}
          value={d.bookingId}
          onChange={(e) => update((t) => ({ ...t, documents: t.documents.map((x) => (x.id === d.id ? { ...x, bookingId: e.target.value } : x)) }))}
          className="max-w-36 rounded-lg border border-sand-200 bg-white px-2 py-1.5 text-xs"
        >
          <option value="">Koppel aan…</option>
          {trip.bookings.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        aria-label={`${d.name} verwijderen`}
        className="text-ink-muted hover:text-sun-dark"
        onClick={() => window.confirm(`"${d.name}" verwijderen uit de documentenmap?`) && update((t) => ({ ...t, documents: t.documents.filter((x) => x.id !== d.id) }))}
      >
        ×
      </button>
    </li>
  );
}

function BookingEditor({
  trip,
  initial,
  onClose,
  onSave,
  onDelete,
  onAddDocs,
  busy,
  update,
}: {
  trip: Trip;
  initial: Booking;
  onClose: () => void;
  onSave: (b: Booking) => void;
  onDelete: (id: string) => void;
  onAddDocs: (files: FileList | null, bookingId: string) => void;
  busy: boolean;
  update: Update;
}) {
  const [b, setB] = useState(initial);
  const [cost, setCost] = useState(initial.cost ? String(initial.cost).replace(".", ",") : "");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const exists = trip.bookings.some((x) => x.id === initial.id);
  const docs = trip.documents.filter((d) => d.bookingId === b.id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!b.title.trim()) return setError("Geef de boeking een naam, bijvoorbeeld de naam van de camping.");
    const t = cost.trim().replace(/[€\s]/g, "");
    const c = t ? Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t) : 0;
    if (!Number.isFinite(c) || c < 0) return setError("Vul bij kosten een bedrag in, bijvoorbeeld 450 of 12,50.");
    if (b.date && b.endDate && b.endDate < b.date) return setError("De einddatum ligt voor de begindatum.");
    onSave({ ...b, title: b.title.trim(), cost: Math.round(c * 100) / 100 });
  }

  const field = "mb-1.5 block text-sm font-medium text-ink-soft";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal
        aria-label={exists ? "Boeking bewerken" : "Nieuwe boeking"}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[1.75rem] bg-sand-50 p-5 shadow-[var(--shadow-lift)] sm:rounded-[1.75rem] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">{exists ? "Boeking bewerken" : "Nieuwe boeking"}</h2>
          <button type="button" onClick={onClose} aria-label="Sluiten" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-100">
            ×
          </button>
        </div>
        <div className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
          {BOOKING_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={b.kind === k.id}
              onClick={() => setB({ ...b, kind: k.id })}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${b.kind === k.id ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft"}`}
            >
              {k.emoji} {k.label}
            </button>
          ))}
        </div>
        <div className="mt-4 space-y-4">
          <label className="block">
            <span className={field}>Naam</span>
            <input autoFocus className={btn.input} value={b.title} onChange={(e) => setB({ ...b, title: e.target.value })} placeholder="Bijvoorbeeld: Camping La Plage" maxLength={120} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={field}>{b.kind === "verblijf" ? "Inchecken" : "Datum"}</span>
              <input type="date" className={btn.input} value={b.date} onChange={(e) => setB({ ...b, date: e.target.value })} />
            </label>
            <label className="block">
              <span className={field}>{b.kind === "verblijf" ? "Uitchecken" : "Tot (optioneel)"}</span>
              <input type="date" className={btn.input} value={b.endDate} min={b.date || undefined} onChange={(e) => setB({ ...b, endDate: e.target.value })} />
            </label>
          </div>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <label className="block">
              <span className={field}>Boekingsnummer</span>
              <input className={`${btn.input} font-mono`} value={b.reference} onChange={(e) => setB({ ...b, reference: e.target.value })} placeholder="ABC123" maxLength={80} />
            </label>
            <label className="block">
              <span className={field}>Tijd</span>
              <input type="time" className={btn.input} value={b.time} onChange={(e) => setB({ ...b, time: e.target.value })} />
            </label>
          </div>
          <label className="block">
            <span className={field}>Adres</span>
            <input className={btn.input} value={b.address} onChange={(e) => setB({ ...b, address: e.target.value })} placeholder="Straat, plaats" maxLength={200} />
          </label>
          <div className="grid grid-cols-2 items-end gap-3">
            <label className="block">
              <span className={field}>Kosten (€)</span>
              <input inputMode="decimal" className={btn.input} value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0" />
            </label>
            <label className="flex cursor-pointer items-center gap-2 pb-3 text-sm">
              <input type="checkbox" checked={b.paid} onChange={() => setB({ ...b, paid: !b.paid })} className="h-5 w-5 accent-[#145f73]" />
              Al betaald
            </label>
          </div>
          <label className="block">
            <span className={field}>Notities</span>
            <textarea className={`${btn.input} min-h-20`} value={b.notes} onChange={(e) => setB({ ...b, notes: e.target.value })} placeholder="Inchecktijd, wifi-code, wat er bij de prijs zit…" maxLength={1000} />
          </label>

          <div>
            <span className={field}>Tickets en bevestigingen</span>
            <ul className="space-y-1.5">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center gap-2 text-sm">
                  <a href={docUrl(d.path)} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-sea underline">
                    {d.mime === "application/pdf" ? "📄" : "🖼️"} {d.name}
                  </a>
                  <button type="button" className="text-ink-muted" aria-label="Loskoppelen" onClick={() => update((t) => ({ ...t, documents: t.documents.map((x) => (x.id === d.id ? { ...x, bookingId: "" } : x)) }))}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" disabled={busy} onClick={() => input.current?.click()} className={`${btn.ghost} mt-2`}>
              {busy ? "Uploaden…" : "📎 Bestand toevoegen"}
            </button>
            {!exists && <p className="mt-1 text-xs text-ink-muted">Het bestand komt in de documentenmap en hoort bij deze boeking zodra je opslaat.</p>}
            <input ref={input} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => onAddDocs(e.target.files, b.id)} />
          </div>
        </div>

        {error && (
          <p className="mt-3 text-sm font-medium text-sun-dark" role="alert">
            {error}
          </p>
        )}
        <div className="mt-6 flex items-center justify-between gap-3">
          {exists ? (
            <button type="button" className="text-sm text-ink-muted underline hover:text-sun-dark" onClick={() => window.confirm("Deze boeking verwijderen?") && onDelete(b.id)}>
              Verwijderen
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className={btn.sea}>
            Opslaan
          </button>
        </div>
      </form>
    </div>
  );
}
