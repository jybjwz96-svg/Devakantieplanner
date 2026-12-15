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

export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className={`font-display text-[19px] font-semibold leading-none tracking-tight ${light ? "text-white" : "text-ink"}`}>
        <span className="font-sans text-[13px] font-medium uppercase tracking-[0.14em] opacity-70">De </span>
        Vakantie<span className={light ? "text-sun-bright" : "text-sea"}>planners</span>
      </span>
    </span>
  );
}
