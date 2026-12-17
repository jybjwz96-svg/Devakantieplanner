/** Zonbestemmingen die we dagelijks vergelijken: populaire warme plekken vanaf Nederland. */
export const WARM_PLACES = [
  { name: "Gran Canaria", country: "Spanje", lat: 27.76, lon: -15.58 },
  { name: "Tenerife", country: "Spanje", lat: 28.08, lon: -16.73 },
  { name: "Madeira", country: "Portugal", lat: 32.65, lon: -16.91 },
  { name: "Algarve", country: "Portugal", lat: 37.09, lon: -8.25 },
  { name: "Málaga", country: "Spanje", lat: 36.72, lon: -4.42 },
  { name: "Malta", country: "Malta", lat: 35.9, lon: 14.51 },
  { name: "Kreta", country: "Griekenland", lat: 35.51, lon: 24.02 },
  { name: "Paphos", country: "Cyprus", lat: 34.77, lon: 32.42 },
  { name: "Antalya", country: "Turkije", lat: 36.9, lon: 30.7 },
  { name: "Marrakech", country: "Marokko", lat: 31.63, lon: -8.01 },
  { name: "Hurghada", country: "Egypte", lat: 27.26, lon: 33.81 },
  { name: "Sal", country: "Kaapverdië", lat: 16.6, lon: -22.9 },
  { name: "Dubai", country: "VAE", lat: 25.2, lon: 55.27 },
  { name: "Curaçao", country: "Caribisch gebied", lat: 12.11, lon: -68.93 },
  { name: "Aruba", country: "Caribisch gebied", lat: 12.52, lon: -70.03 },
  { name: "Phuket", country: "Thailand", lat: 7.88, lon: 98.39 },
];

export interface WarmPlace {
  name: string;
  country: string;
  /** Gemiddelde middagtemperatuur van de komende dagen */
  max: number;
  /** Droge dagen (minder dan 1 mm) van de komende dagen */
  dry: number;
  days: number;
  symbol: string;
}

/** Tijd in Nederland, los van de servertijd. */
function amsterdamParts(now: Date) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, secs: Number(p.hour) * 3600 + Number(p.minute) * 60 + Number(p.second) };
}

/**
 * De verwachting ververst elke dag om 18:00 Nederlandse tijd.
 * Geeft de "editie" (datum van de laatste 18:00) en hoeveel seconden tot de volgende.
 */
export function warmEdition(now = new Date()): { edition: string; secondsLeft: number } {
  const { date, secs } = amsterdamParts(now);
  const six = 18 * 3600;
  if (secs >= six) return { edition: date, secondsLeft: 24 * 3600 - secs + six };
  const prev = new Date(`${date}T12:00:00Z`);
  prev.setUTCDate(prev.getUTCDate() - 1);
  return { edition: prev.toISOString().slice(0, 10), secondsLeft: six - secs };
}

const WET = /rain|shower|sleet|snow|thunder/;

/**
 * Het weerbeeld dat het best past bij de hele week.
 * Een droge dag (minder dan 1 mm) telt niet als regendag, ook als er rond het middaguur een buitje voorspeld was:
 * anders stond er een regenwolk bij "7 van 7 dagen droog".
 */
export function mainSymbol(days: { symbol: string; rain: number }[]): string {
  const symbols = days.map((d) => (d.rain < 1 && WET.test(d.symbol) ? "partlycloudy" : d.symbol));
  const count = (s: string) => symbols.filter((x) => x === s).length;
  return [...symbols].sort((a, b) => count(b) - count(a))[0] ?? "";
}
