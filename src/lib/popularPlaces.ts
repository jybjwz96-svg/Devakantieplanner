/**
 * Populaire vakantiebestemmingen met hun Nederlandse naam. De plaatszoeker (OpenStreetMap) kent vooral
 * Engelse en lokale namen, waardoor "Kreta" of "Toscane" anders niet bovenaan komt.
 * Coördinaten wijzen naar het midden van het gebied: genoeg voor weer en klimaat.
 */
export type PopularKind = "plaats" | "regio" | "land" | "natuur";
type Row = [name: string, country: string, lat: number, lon: number, kind: PopularKind];

const ROWS: Row[] = [
  // Landen
  ["Frankrijk", "", 46.6, 2.4, "land"], ["Spanje", "", 40.2, -3.6, "land"], ["Italië", "", 42.8, 12.6, "land"], ["Duitsland", "", 51.1, 10.4, "land"],
  ["Oostenrijk", "", 47.6, 14.1, "land"], ["Griekenland", "", 39.1, 22.0, "land"], ["Portugal", "", 39.6, -8.0, "land"], ["Kroatië", "", 45.1, 15.6, "land"],
  ["Turkije", "", 39.0, 35.2, "land"], ["Zwitserland", "", 46.8, 8.2, "land"], ["België", "", 50.6, 4.6, "land"], ["Nederland", "", 52.2, 5.3, "land"],
  ["Noorwegen", "", 61.5, 9.0, "land"], ["Zweden", "", 62.0, 15.0, "land"], ["Denemarken", "", 56.0, 9.5, "land"], ["Engeland", "Verenigd Koninkrijk", 52.5, -1.5, "land"],
  ["Ierland", "", 53.2, -8.0, "land"], ["IJsland", "", 64.9, -18.6, "land"], ["Marokko", "", 31.8, -6.5, "land"], ["Egypte", "", 26.8, 30.8, "land"],
  ["Thailand", "", 15.0, 101.0, "land"], ["Slovenië", "", 46.1, 14.8, "land"], ["Tsjechië", "", 49.8, 15.5, "land"], ["Polen", "", 52.0, 19.4, "land"],
  ["Hongarije", "", 47.2, 19.4, "land"], ["Malta", "", 35.9, 14.4, "land"], ["Cyprus", "", 35.0, 33.2, "land"], ["Luxemburg", "", 49.8, 6.1, "land"],
  ["Schotland", "Verenigd Koninkrijk", 56.8, -4.2, "land"], ["Montenegro", "", 42.7, 19.4, "land"], ["Albanië", "", 41.2, 20.0, "land"],
  // Eilanden
  ["Kreta", "Griekenland", 35.24, 24.81, "natuur"], ["Rhodos", "Griekenland", 36.17, 27.92, "natuur"], ["Corfu", "Griekenland", 39.62, 19.92, "natuur"],
  ["Kos", "Griekenland", 36.85, 27.14, "natuur"], ["Zakynthos", "Griekenland", 37.78, 20.9, "natuur"], ["Santorini", "Griekenland", 36.4, 25.46, "natuur"],
  ["Mallorca", "Spanje", 39.62, 2.98, "natuur"], ["Ibiza", "Spanje", 38.98, 1.43, "natuur"], ["Menorca", "Spanje", 39.95, 4.05, "natuur"],
  ["Tenerife", "Spanje", 28.29, -16.63, "natuur"], ["Gran Canaria", "Spanje", 27.96, -15.59, "natuur"], ["Lanzarote", "Spanje", 29.04, -13.63, "natuur"],
  ["Fuerteventura", "Spanje", 28.36, -14.05, "natuur"], ["Sardinië", "Italië", 40.05, 9.1, "natuur"], ["Sicilië", "Italië", 37.55, 14.25, "natuur"],
  ["Corsica", "Frankrijk", 42.15, 9.1, "natuur"], ["Madeira", "Portugal", 32.75, -16.95, "natuur"], ["Texel", "Nederland", 53.08, 4.8, "natuur"],
  ["Terschelling", "Nederland", 53.4, 5.35, "natuur"], ["Ameland", "Nederland", 53.45, 5.75, "natuur"], ["Vlieland", "Nederland", 53.26, 5.0, "natuur"],
  ["Schiermonnikoog", "Nederland", 53.48, 6.2, "natuur"], ["Curaçao", "", 12.17, -68.98, "natuur"], ["Aruba", "", 12.52, -69.97, "natuur"],
  ["Bonaire", "", 12.15, -68.27, "natuur"], ["Bali", "Indonesië", -8.4, 115.2, "natuur"],
  // Streken
  ["Toscane", "Italië", 43.4, 11.1, "regio"], ["Gardameer", "Italië", 45.63, 10.67, "natuur"], ["Zuid-Tirol", "Italië", 46.65, 11.35, "regio"],
  ["Dolomieten", "Italië", 46.45, 11.85, "natuur"], ["Umbrië", "Italië", 42.95, 12.5, "regio"], ["Cinque Terre", "Italië", 44.12, 9.72, "regio"],
  ["Bretagne", "Frankrijk", 48.1, -2.9, "regio"], ["Normandië", "Frankrijk", 49.1, 0.1, "regio"], ["Dordogne", "Frankrijk", 44.9, 0.75, "regio"],
  ["Ardèche", "Frankrijk", 44.75, 4.4, "regio"], ["Provence", "Frankrijk", 43.95, 5.85, "regio"], ["Côte d'Azur", "Frankrijk", 43.55, 7.0, "regio"],
  ["Vendée", "Frankrijk", 46.65, -1.4, "regio"], ["Elzas", "Frankrijk", 48.3, 7.45, "regio"], ["Bourgondië", "Frankrijk", 47.05, 4.4, "regio"],
  ["Franse Alpen", "Frankrijk", 45.5, 6.4, "natuur"], ["Costa Brava", "Spanje", 41.9, 3.1, "regio"], ["Costa del Sol", "Spanje", 36.55, -4.75, "regio"],
  ["Costa Blanca", "Spanje", 38.55, -0.1, "regio"], ["Andalusië", "Spanje", 37.45, -4.5, "regio"], ["Algarve", "Portugal", 37.1, -8.25, "regio"],
  ["Tirol", "Oostenrijk", 47.25, 11.4, "regio"], ["Salzburgerland", "Oostenrijk", 47.4, 13.1, "regio"], ["Karinthië", "Oostenrijk", 46.75, 13.85, "regio"],
  ["Zwarte Woud", "Duitsland", 48.3, 8.15, "natuur"], ["Moezel", "Duitsland", 49.95, 7.1, "regio"], ["Beieren", "Duitsland", 48.8, 11.5, "regio"],
  ["Sauerland", "Duitsland", 51.2, 8.3, "regio"], ["Eifel", "Duitsland", 50.3, 6.7, "regio"], ["Istrië", "Kroatië", 45.2, 13.9, "regio"],
  ["Dalmatië", "Kroatië", 43.5, 16.4, "regio"], ["Ardennen", "België", 50.2, 5.6, "natuur"], ["Zeeland", "Nederland", 51.5, 3.85, "regio"],
  ["Veluwe", "Nederland", 52.2, 5.85, "natuur"], ["Limburg", "Nederland", 50.95, 5.85, "regio"], ["Drenthe", "Nederland", 52.85, 6.6, "regio"],
  ["Turkse Rivièra", "Turkije", 36.85, 30.7, "regio"], ["Lapland", "Finland", 67.5, 26.0, "regio"], ["Schotse Hooglanden", "Verenigd Koninkrijk", 57.2, -4.8, "natuur"],
  // Steden
  ["Parijs", "Frankrijk", 48.86, 2.35, "plaats"], ["Rome", "Italië", 41.9, 12.5, "plaats"], ["Venetië", "Italië", 45.44, 12.33, "plaats"],
  ["Florence", "Italië", 43.77, 11.25, "plaats"], ["Milaan", "Italië", 45.46, 9.19, "plaats"], ["Napels", "Italië", 40.85, 14.27, "plaats"],
  ["Lissabon", "Portugal", 38.72, -9.14, "plaats"], ["Londen", "Verenigd Koninkrijk", 51.51, -0.13, "plaats"], ["Praag", "Tsjechië", 50.08, 14.43, "plaats"],
  ["Wenen", "Oostenrijk", 48.21, 16.37, "plaats"], ["Kopenhagen", "Denemarken", 55.68, 12.57, "plaats"], ["Athene", "Griekenland", 37.98, 23.73, "plaats"],
  ["Keulen", "Duitsland", 50.94, 6.96, "plaats"], ["München", "Duitsland", 48.14, 11.58, "plaats"], ["Brussel", "België", 50.85, 4.35, "plaats"],
  ["Antwerpen", "België", 51.22, 4.4, "plaats"], ["Brugge", "België", 51.21, 3.22, "plaats"], ["Boedapest", "Hongarije", 47.5, 19.04, "plaats"],
];

export interface PopularPlace {
  label: string;
  detail: string;
  kind: PopularKind;
  lat: number;
  lon: number;
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const INDEX = ROWS.map(([name, country, lat, lon, kind]) => ({ key: norm(name), place: { label: country && kind !== "land" ? `${name}, ${country}` : name, detail: kind === "land" ? "Land" : country, kind, lat, lon } }));

/** Populaire bestemmingen waarvan de naam (of een woord ervan) begint met wat je typt. Beste match eerst. */
export function popularMatches(q: string, max = 3): PopularPlace[] {
  const n = norm(q);
  if (n.length < 2) return [];
  return INDEX.filter((x) => x.key.startsWith(n) || x.key.split(" ").some((w) => w.startsWith(n)))
    .sort((a, b) => Number(!a.key.startsWith(n)) - Number(!b.key.startsWith(n)) || a.key.length - b.key.length)
    .slice(0, max)
    .map((x) => x.place);
}
