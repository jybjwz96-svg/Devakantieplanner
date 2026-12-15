"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  ["/#types", "Vakantietypes"],
  ["/winkel", "Vakantiewinkel"],
  ["/mijn-vakanties", "Mijn vakanties"],
] as const;

/** Navigatie: op desktop een rij links, op mobiel een nette uitklapmenu. */
export function SiteNav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <nav className="hidden items-center gap-1 text-[15px] font-medium md:flex" aria-label="Hoofdmenu">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className={`rounded-full px-4 py-2 transition hover:bg-sand-100 ${path === href ? "text-sea" : "text-ink-soft hover:text-ink"}`}>
            {label}
          </Link>
        ))}
        <Link href="/nieuw" className="ml-2 rounded-full bg-sea px-5 py-2.5 text-white shadow-sm transition hover:bg-sea-dark">
          Plan je vakantie
        </Link>
      </nav>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Menu sluiten" : "Menu openen"}
        className="grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-sand-100 md:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-50 bg-sand-50 md:hidden">
          <nav className="container-page flex flex-col gap-1 py-6" aria-label="Hoofdmenu">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-sand-200 py-4 font-display text-2xl font-semibold text-ink">
                {label}
              </Link>
            ))}
            <Link href="/nieuw" onClick={() => setOpen(false)} className="mt-6 rounded-full bg-sun px-6 py-4 text-center text-lg font-semibold text-white">
              Plan je vakantie
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
