"use client";

import Link from "next/link";
import { Scene } from "@/components/Scene";
import { photoUrl, type TripSummary } from "@/lib/sync";
import { daysUntil, fmtDate, parseDate } from "@/lib/trip";
import { tripTypeBySlug } from "@/lib/trips";

export function countdownText(start: string, end: string): string {
  const d = daysUntil(start);
  if (d === null) return "Nog geen datum";
  if (d > 1) return `Nog ${d} nachtjes slapen`;
  if (d === 1) return "Morgen gaan we!";
  if (d === 0) return "Vandaag vertrekken!";
  const back = end ? daysUntil(end) : null;
  if (back !== null && back >= 0) return "Fijne vakantie! 🌴";
  return "Welkom thuis";
}

export function TripCard({ t }: { t: TripSummary }) {
  const type = tripTypeBySlug(t.type);
  const dates = t.start ? `${fmtDate(parseDate(t.start), { day: "numeric", month: "short" })}${t.end ? ` – ${fmtDate(parseDate(t.end), { day: "numeric", month: "short", year: "numeric" })}` : ""}` : "";
  return (
    <Link href={`/v/${t.id}`} className="group block overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <div className="relative h-40 overflow-hidden">
        {t.coverPath ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(t.coverPath)} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <Scene type={t.type} sizes="(min-width: 1024px) 33vw, 100vw" className="h-full w-full transition duration-700 group-hover:scale-105" />
        )}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink shadow-sm">{countdownText(t.start, t.end)}</span>
      </div>
      <div className="p-4">
        <p className="text-xs font-medium text-ink-muted">
          {type?.name}
        </p>
        <h3 className="mt-0.5 font-display text-lg font-semibold group-hover:text-sea">{t.name}</h3>
        <p className="text-sm text-ink-soft">{[t.destination, dates].filter(Boolean).join(" · ") || "Nog geen bestemming"}</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-200">
            <div className="h-full rounded-full bg-sea" style={{ width: `${t.progress}%` }} />
          </div>
          <span className="text-xs font-medium text-ink-muted">{t.progress}% klaar</span>
        </div>
      </div>
    </Link>
  );
}
