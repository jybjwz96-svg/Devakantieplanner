/** Beeldmerk: een V die ook een vinkje is (vakantie + afvinken), met de zon aan het eind. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden>
      <rect width="100" height="100" rx="26" fill="#145f73" />
      <path d="M25 51 L43 70 L66 40" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="75" cy="29" r="9.5" fill="#f0a24a" />
    </svg>
  );
}

/** Woordmerk op één regel, goed leesbaar op een kleine telefoon: "de Vakantieplanner". */
export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className="h-8 w-8 md:h-9 md:w-9" />
      <span className={`whitespace-nowrap font-display text-[20px] font-semibold leading-none tracking-tight md:text-[22px] ${light ? "text-white" : "text-ink"}`}>
        <span className={`font-normal italic ${light ? "text-white/75" : "text-ink-soft"}`}>de </span>
        Vakantie<span className={light ? "text-sun-bright" : "text-sea"}>planner</span>
      </span>
    </span>
  );
}
