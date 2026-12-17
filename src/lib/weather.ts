/** Gedeelde typen en hulpjes voor het weer (MET Norway, CC BY 4.0). */

export interface WeatherDay {
  date: string;
  max: number;
  min: number;
  rain: number;
  symbol: string;
}

export interface WeatherResult {
  now: { temp: number; symbol: string } | null;
  days: WeatherDay[];
}

const EMOJI: [RegExp, string][] = [
  [/thunder/, "⛈️"],
  [/sleet/, "🌨️"],
  [/snow/, "❄️"],
  [/showers/, "🌦️"],
  [/rain/, "🌧️"],
  [/fog/, "🌫️"],
  [/partlycloudy/, "⛅"],
  [/fair/, "🌤️"],
  [/clearsky/, "☀️"],
  [/cloudy/, "☁️"],
];
export const weatherEmoji = (symbol: string) => EMOJI.find(([re]) => re.test(symbol))?.[1] ?? "🌡️";

const TEXT: [RegExp, string][] = [
  [/thunder/, "onweer"],
  [/sleet/, "natte sneeuw"],
  [/snow/, "sneeuw"],
  [/showers/, "buien"],
  [/heavyrain/, "veel regen"],
  [/rain/, "regen"],
  [/fog/, "mist"],
  [/partlycloudy/, "half bewolkt"],
  [/fair/, "overwegend zonnig"],
  [/clearsky/, "zonnig"],
  [/cloudy/, "bewolkt"],
];
export const weatherText = (symbol: string) => TEXT.find(([re]) => re.test(symbol))?.[1] ?? "";

/** Tips voor de paklijst op basis van de verwachting. */
export function weatherTips(days: WeatherDay[]): { emoji: string; text: string; item: string }[] {
  if (days.length === 0) return [];
  const maxT = Math.max(...days.map((d) => d.max));
  const minT = Math.min(...days.map((d) => d.min));
  const wet = days.filter((d) => d.rain >= 1).length;
  const tips: { emoji: string; text: string; item: string }[] = [];
  if (wet > 0) tips.push({ emoji: "☔", text: `${wet} ${wet === 1 ? "dag" : "dagen"} met regen verwacht`, item: "Paraplu" });
  if (maxT >= 25) tips.push({ emoji: "🧴", text: `Tot ${Math.round(maxT)}°: extra zonnebrand en een pet`, item: "Extra zonnebrand (factor 50)" });
  if (maxT >= 28) tips.push({ emoji: "🌀", text: "Echt warm: denk aan verkoeling", item: "Mini-ventilator" });
  if (minT <= 10) tips.push({ emoji: "🧥", text: `'s Nachts tot ${Math.round(minT)}°: neem iets warms mee`, item: "Extra warme trui" });
  if (minT <= 0) tips.push({ emoji: "🧤", text: "Vorst verwacht", item: "Handschoenen en muts" });
  return tips;
}

/** Normaal weer in een maand (meerjarig gemiddelde): middag- en nachttemperatuur en regen in mm per maand. */
export interface ClimateMonth {
  max: number;
  min: number;
  rain: number;
}

/** Hoe nat een maand gewoonlijk is, in gewone woorden. */
export function rainWords(mm: number): string {
  if (mm < 15) return "bijna altijd droog";
  if (mm < 40) return "weinig regen";
  if (mm < 80) return "af en toe regen";
  if (mm < 150) return "geregeld regen";
  return "veel regen";
}

/** "begin juli", "half juli" of "eind juli" voor een ISO-datum. */
export function periodOf(iso: string): string {
  const d = Number(iso.slice(8, 10));
  const month = new Date(`${iso.slice(0, 7)}-15T12:00:00`).toLocaleDateString("nl-NL", { month: "long" });
  return `${d <= 10 ? "begin" : d <= 20 ? "half" : "eind"} ${month}`;
}
