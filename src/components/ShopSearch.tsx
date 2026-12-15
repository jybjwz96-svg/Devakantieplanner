"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AFFILIATE_DISCLAIMER, amazonLink, bolLink, bolProductLink } from "@/lib/affiliate";
import type { BolProduct } from "@/lib/bolCatalog";
import { shortTitle } from "@/lib/bolMatch";

const IDEAS = ["koelbox", "campinglamp", "reiskussen", "powerbank", "zonnebrand", "opvouwbare stoel", "luchtbed", "reisspelletjes"];

interface Result {
  q: string;
  products: BolProduct[];
  configured: boolean;
  failed?: boolean;
  checked?: string;
}

export function SearchBox({ initial = "", autoFocus = false, className = "" }: { initial?: string; autoFocus?: boolean; className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  useEffect(() => setQ(initial), [initial]);
  return (
    <form
      role="search"
      className={`flex gap-2 ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const v = q.trim();
        if (v.length >= 2) router.push(`/winkel/zoeken?q=${encodeURIComponent(v)}`);
      }}
    >
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        enterKeyHint="search"
        placeholder="Zoek een artikel, bijv. koelbox"
        aria-label="Zoek een artikel"
        maxLength={60}
        className="w-full rounded-full border border-sand-200 bg-white px-5 py-3 text-base text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-sea focus:ring-4 focus:ring-sea/15"
      />
      <button type="submit" className="shrink-0 rounded-full bg-sea px-5 py-3 font-semibold text-white transition hover:bg-sea-dark">
        Zoek
      </button>
    </form>
  );
}

export function ShopSearch() {
  const q = (useSearchParams().get("q") ?? "").trim();
  const [res, setRes] = useState<Result | null>(null);
  const [cheap, setCheap] = useState(false);

  useEffect(() => {
    setRes(null);
    if (q.length < 2) return;
    let live = true;
    fetch(`/api/zoeken?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d: Result) => live && setRes(d))
      .catch(() => live && setRes({ q, products: [], configured: true, failed: true }));
    return () => {
      live = false;
    };
  }, [q]);

  const list = res ? (cheap ? [...res.products].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9)) : res.products) : [];

  return (
    <>
      <Link href="/winkel" className="text-sm font-semibold text-sea hover:underline">
        ← Vakantiewinkel
      </Link>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{q ? `Zoeken: ${q}` : "Zoek een artikel"}</h1>
      <SearchBox initial={q} autoFocus={!q} className="mt-5 max-w-2xl" />

      {!q && (
        <div className="mt-6">
          <p className="text-sm font-medium text-ink-soft">Populair</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {IDEAS.map((i) => (
              <Link key={i} href={`/winkel/zoeken?q=${encodeURIComponent(i)}`} className="rounded-full border border-sand-200 bg-white px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-sea hover:text-sea">
                {i}
              </Link>
            ))}
          </div>
        </div>
      )}

      {q && res === null && (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="h-72 animate-pulse rounded-[var(--radius-card)] bg-sand-100" />
          ))}
        </ul>
      )}

      {res && list.length > 0 && (
        <>
          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">{list.length} goed beoordeelde artikelen bij bol</p>
            <button type="button" aria-pressed={cheap} onClick={() => setCheap(!cheap)} className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${cheap ? "border-sea bg-sea-soft text-sea-dark" : "border-sand-200 bg-white text-ink-soft"}`}>
              Laagste prijs eerst
            </button>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((p) => (
              <li key={p.url} className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-sand-200/80 bg-white">
                <a href={bolProductLink(p.url)} target="_blank" rel="sponsored noopener noreferrer" className="block p-3" tabIndex={-1} aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image!} alt="" loading="lazy" className="mx-auto aspect-square w-full object-contain" />
                </a>
                <div className="flex flex-1 flex-col border-t border-sand-100 p-3">
                  <p className="line-clamp-2 text-sm font-medium leading-snug" title={p.title}>{shortTitle(p.title)}</p>
                  <div className="mt-auto pt-3">
                    {p.price !== null && <p className="text-lg font-semibold leading-none">{p.price.toLocaleString("nl-NL", { style: "currency", currency: "EUR" })}</p>}
                    {p.rating !== null && (
                      <p className="mt-1 text-xs text-ink-muted">
                        <span className="text-sun-bright">★</span> {p.rating.toLocaleString("nl-NL")}
                      </p>
                    )}
                    <a href={bolProductLink(p.url)} target="_blank" rel="sponsored noopener noreferrer" className="mt-3 block rounded-full bg-sea px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-sea-dark">
                      Bekijk bij bol
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {res && list.length === 0 && (
        <p className="mt-8 rounded-2xl bg-sand-100 p-4 text-ink-soft">{res.failed ? "Zoeken lukt nu even niet." : res.configured ? "Hier vonden we geen goed beoordeelde artikelen voor." : "Zoeken in de winkel is nog niet beschikbaar."} Bekijk alle resultaten direct bij bol.</p>
      )}

      {q && res && (
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <a href={bolLink(q)} target="_blank" rel="sponsored noopener noreferrer" className="font-semibold text-sea hover:underline">
            Alle resultaten voor &quot;{q}&quot; bij bol →
          </a>
          <a href={amazonLink(q)} target="_blank" rel="sponsored noopener noreferrer" className="text-ink-muted hover:text-ink">
            of bij Amazon
          </a>
        </div>
      )}

      <p className="mt-10 max-w-2xl text-xs text-ink-muted">
        {res?.checked && <>Prijzen en beoordelingen van bol, opgehaald op {new Date(res.checked).toLocaleString("nl-NL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}. De actuele prijs zie je bij bol. </>}
        {AFFILIATE_DISCLAIMER}
      </p>
    </>
  );
}
