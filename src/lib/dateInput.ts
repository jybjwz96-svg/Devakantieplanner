/**
 * Een getypte datum begrijpen, zoals mensen hem intypen:
 * 12-7-2027, 12/07/27, 12.7, 12072027, 12 juli 2027, 12 jul.
 * Zonder jaar kiezen we de eerstvolgende keer dat die datum valt (na `after`, of na vandaag).
 * Geeft een ISO-datum (jjjj-mm-dd) terug, of null als het geen geldige datum is.
 */
const MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const ALIASES: Record<string, number> = { maa: 3, mar: 3, mei: 5, may: 5, oct: 10 };

const pad = (n: number) => String(n).padStart(2, "0");
export const isoOf = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

function valid(y: number, m: number, d: number) {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2200) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function monthFromWord(w: string): number | null {
  const k = w.toLowerCase().replace(/[^a-z]/g, "").slice(0, 3);
  if (!k) return null;
  const i = MONTHS.indexOf(k);
  if (i >= 0) return i + 1;
  return ALIASES[k] ?? null;
}

export function parseDateInput(raw: string, after?: string, today = new Date()): string | null {
  const s = raw.trim().toLowerCase();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split("-").map(Number);
    return valid(y, m, d) ? s : null;
  }
  let d: number, m: number, y: number | null = null;
  const digits = s.replace(/\s/g, "");
  if (/^\d{8}$/.test(digits)) [d, m, y] = [+digits.slice(0, 2), +digits.slice(2, 4), +digits.slice(4)];
  else if (/^\d{6}$/.test(digits)) [d, m, y] = [+digits.slice(0, 2), +digits.slice(2, 4), +digits.slice(4)];
  else if (/^\d{4}$/.test(digits)) [d, m] = [+digits.slice(0, 2), +digits.slice(2, 4)];
  else {
    const parts = s.split(/[\s\-/.,]+/).filter(Boolean);
    if (parts.length < 2 || parts.length > 3) return null;
    d = Number(parts[0]);
    m = /^\d+$/.test(parts[1]) ? Number(parts[1]) : (monthFromWord(parts[1]) ?? NaN);
    if (parts[2] !== undefined) {
      if (!/^\d{2}(\d{2})?$/.test(parts[2])) return null;
      y = Number(parts[2]);
    }
    if (!Number.isInteger(d) || !Number.isInteger(m)) return null;
  }
  if (y !== null && y < 100) y += 2000;
  if (y === null) {
    const ref = after && /^\d{4}-\d{2}-\d{2}$/.test(after) ? after : isoOf(today.getFullYear(), today.getMonth() + 1, today.getDate());
    const refYear = Number(ref.slice(0, 4));
    y = isoOf(refYear, m, d) >= ref ? refYear : refYear + 1;
  }
  return valid(y, m, d) ? isoOf(y, m, d) : null;
}

/** 2027-07-12 → 12-07-2027 (zo tonen we het in het invulveld) */
export const displayDate = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}` : "");

/**
 * Tijdens het typen netjes opmaken naar dd-mm-jjjj, zodat je op een telefoon met alleen cijfers
 * geen streepjes hoeft te zoeken: "15072027" wordt "15-07-2027", "1.7" wordt "1-7".
 * Met letters erin (12 juli) laten we de tekst met rust; bij wissen ook.
 */
export function formatTyping(prev: string, next: string): string {
  if (/[a-z]/i.test(next) || next.length < prev.length) return next;
  if (/^\d{4}-\d{2}-\d{2}$/.test(next.trim())) return next.trim();
  const segs: string[] = [""];
  for (const ch of next) {
    const i = segs.length - 1;
    if (/\d/.test(ch)) {
      if (i < 2 && segs[i].length === 2) segs.push(ch);
      else if (i < 2 || segs[i].length < 4) segs[i] += ch;
    } else if (/[\s\-/.,]/.test(ch) && segs[i] && i < 2) segs.push("");
  }
  // Na twee cijfers voor dag of maand alvast het streepje zetten.
  const last = segs.length - 1;
  if (last < 2 && segs[last].length === 2) segs.push("");
  return segs.join("-");
}
