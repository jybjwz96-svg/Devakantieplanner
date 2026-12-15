/** Eenvoudige lijniconen in één stijl (24×24, 1.8 lijndikte). */
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
type P = { className?: string };

export const IconSuitcase = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><rect x="4" y="7" width="16" height="13" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M9 11v5M15 11v5" /></svg>
);
export const IconCalendar = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" /></svg>
);
export const IconTicket = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4Z" /><path d="M14 6v12" strokeDasharray="2 2" /></svg>
);
export const IconSun = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><circle cx="9" cy="9" r="3.2" /><path d="M9 2.5v1.5M9 14v1.5M2.5 9H4M14 9h1.5M4.4 4.4l1 1M12.6 12.6l1 1M4.4 13.6l1-1M12.6 5.4l1-1" /><path d="M12.5 20h6a3 3 0 0 0 0-6 4 4 0 0 0-7.5 1.2A2.4 2.4 0 0 0 12.5 20Z" /></svg>
);
export const IconMap = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M9 5 3.5 7v12L9 17l6 2 5.5-2V5L15 7 9 5Z" /><path d="M9 5v12M15 7v12" /></svg>
);
export const IconCamera = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z" /><circle cx="12" cy="12.5" r="3.5" /></svg>
);
export const IconWallet = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11v3" /><rect x="4" y="8" width="16" height="11" rx="2.5" /><path d="M16 13.5h1.5" /></svg>
);
export const IconUsers = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden><circle cx="9" cy="8.5" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><circle cx="17" cy="9.5" r="2.4" /><path d="M16 14.2A4.5 4.5 0 0 1 20.5 19" /></svg>
);
export const IconCheck = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} strokeWidth={2.4} className={className} aria-hidden><path d="M5 12.5l4.2 4L19 7" /></svg>
);
export const IconArrow = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} strokeWidth={2} className={className} aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
