export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 100 100" className="h-8 w-8 shrink-0" aria-hidden>
        <circle cx="50" cy="50" r="50" fill="#1d6a85" />
        <circle cx="50" cy="44" r="17" fill="#f0a24a" />
        <path d="M8 64q10-8 21 0t21 0 21 0 21 0V100H8Z" fill="#fbf7f0" />
        <path d="M8 76q10-8 21 0t21 0 21 0 21 0" fill="none" stroke="#dcc7a6" strokeWidth="4" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight text-ink">
        De <span className="text-sea">Vakantieplanners</span>
      </span>
    </span>
  );
}
