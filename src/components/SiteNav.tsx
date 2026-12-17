"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/mijn-vakantie", label: "Mijn vakantie", icon: "trip" },
  { href: "/inspiratie", label: "Inspiratie", icon: "compass" },
  { href: "/winkel", label: "Vakantiewinkel", short: "Winkel", icon: "shop" },
] as const;

export const isActive = (path: string, href: string) => {
  if (href === "/") return path === "/";
  if (href === "/mijn-vakantie") return path.startsWith("/mijn-vakantie") || path.startsWith("/v/") || path.startsWith("/account");
  if (href === "/inspiratie") return path.startsWith("/inspiratie") || path.startsWith("/vakanties/") || path.startsWith("/bestemmingen") || path.startsWith("/gidsen");
  return path.startsWith(href);
};

/** Compacte navigatie bovenaan (desktop). Op mobiel staat de navigatie onderaan (BottomNav). */
export function SiteNav() {
  const path = usePathname();
  return (
    <nav className="hidden items-center gap-1 text-[15px] font-medium md:flex" aria-label="Hoofdmenu">
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-current={isActive(path, n.href) ? "page" : undefined}
          className={`rounded-full px-4 py-2 transition hover:bg-sand-100 ${isActive(path, n.href) ? "bg-sand-100 text-ink" : "text-ink-soft hover:text-ink"}`}
        >
          {n.label}
        </Link>
      ))}
      <Link href="/nieuw" className="ml-2 rounded-full bg-sun px-5 py-2.5 text-white shadow-sm transition hover:bg-sun-dark">
        + Nieuwe vakantie
      </Link>
    </nav>
  );
}

const ICONS: Record<string, React.ReactNode> = {
  home: <path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1Z" />,
  trip: (
    <>
      <rect x="4" y="7" width="16" height="13" rx="2.5" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
      <path d="m9 13.5 2 2 4-4" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5Z" />
    </>
  ),
  shop: (
    <>
      <path d="M5 8h14l-1.2 11a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9Z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
    </>
  ),
};

/**
 * Vaste navigatiebalk onderaan op mobiel, zoals in een app.
 * In het midden staat altijd de knop om een nieuwe vakantie te plannen.
 */
export function BottomNav() {
  const path = usePathname();
  if (path.startsWith("/nieuw")) return null; // daar staat de knop "Maak mijn vakantie" onderaan
  const item = (n: (typeof NAV)[number]) => {
    const on = isActive(path, n.href);
    return (
      <li key={n.href}>
        <Link href={n.href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] font-medium transition ${on ? "text-sea" : "text-ink-muted"}`}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={on ? 2.1 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {ICONS[n.icon]}
          </svg>
          {"short" in n ? n.short : n.label}
        </Link>
      </li>
    );
  };
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Hoofdmenu">
      <ul className="grid grid-cols-5 items-end">
        {NAV.slice(0, 2).map(item)}
        <li>
          <Link href="/nieuw" className="flex flex-col items-center gap-0.5 pb-1.5 pt-1 text-[11px] font-medium text-sun-dark">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sun text-2xl leading-none text-white shadow-sm" aria-hidden>
              +
            </span>
            Plannen
          </Link>
        </li>
        {NAV.slice(2).map(item)}
      </ul>
    </nav>
  );
}
