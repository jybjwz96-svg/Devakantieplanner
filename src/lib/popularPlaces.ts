/**
 * Populaire vakantiebestemmingen met hun Nederlandse naam. De plaatszoeker (OpenStreetMap) kent vooral
 * Engelse en lokale namen, waardoor "Kreta" of "Toscane" anders niet bovenaan komt.
 * Coördinaten wijzen naar het midden van het gebied: genoeg voor weer en klimaat.
 *
 * Kenmerken (voor "Verras me"): zon = strand en zon, stad = stedentrip, kamp = kamperen/camper met de auto,
 * ski = wintersport, natuur = wandelen en natuur, dicht = binnen een paar uur rijden (weekendje weg),
 * vlieg = je vliegt er (meestal) heen. Of het in jouw maand ook echt warm of koud is, rekenen we uit
 * met echte klimaatcijfers; de kenmerken zeggen alleen waar een plek om bekend staat.
 */
export type PopularKind = "plaats" | "regio" | "land" | "natuur";
export type Tag = "zon" | "stad" | "kamp" | "ski" | "natuur" | "dicht" | "vlieg";
type Row = [name: string, country: string, lat: number, lon: number, kind: PopularKind, tags?: string];

const ROWS: Row[] = [
  // Landen (alleen voor de zoeker, niet voor "Verras me")
  ["Frankrijk", "", 46.6, 2.4, "land"], ["Spanje", "", 40.2, -3.6, "land"], ["Italië", "", 42.8, 12.6, "land"], ["Duitsland", "", 51.1, 10.4, "land"],
  ["Oostenrijk", "", 47.6, 14.1, "land"], ["Griekenland", "", 39.1, 22.0, "land"], ["Portugal", "", 39.6, -8.0, "land"], ["Kroatië", "", 45.1, 15.6, "land"],
  ["Turkije", "", 39.0, 35.2, "land"], ["Zwitserland", "", 46.8, 8.2, "land"], ["België", "", 50.6, 4.6, "land"], ["Nederland", "", 52.2, 5.3, "land"],
  ["Noorwegen", "", 61.5, 9.0, "land"], ["Zweden", "", 62.0, 15.0, "land"], ["Denemarken", "", 56.0, 9.5, "land"], ["Engeland", "Verenigd Koninkrijk", 52.5, -1.5, "land"],
  ["Ierland", "", 53.2, -8.0, "land"], ["IJsland", "", 64.9, -18.6, "land"], ["Marokko", "", 31.8, -6.5, "land"], ["Egypte", "", 26.8, 30.8, "land"],
  ["Thailand", "", 15.0, 101.0, "land"], ["Slovenië", "", 46.1, 14.8, "land"], ["Tsjechië", "", 49.8, 15.5, "land"], ["Polen", "", 52.0, 19.4, "land"],
  ["Hongarije", "", 47.2, 19.4, "land"], ["Cyprus", "", 35.0, 33.2, "land"], ["Luxemburg", "", 49.8, 6.1, "land"],
  ["Schotland", "Verenigd Koninkrijk", 56.8, -4.2, "land"], ["Montenegro", "", 42.7, 19.4, "land"], ["Albanië", "", 41.2, 20.0, "land"],

  // Zon en strand
  ["Kreta", "Griekenland", 35.24, 24.81, "natuur", "zon vlieg"], ["Rhodos", "Griekenland", 36.17, 27.92, "natuur", "zon vlieg"],
  ["Corfu", "Griekenland", 39.62, 19.92, "natuur", "zon vlieg"], ["Kos", "Griekenland", 36.85, 27.14, "natuur", "zon vlieg"],
  ["Zakynthos", "Griekenland", 37.78, 20.9, "natuur", "zon vlieg"], ["Santorini", "Griekenland", 36.4, 25.46, "natuur", "zon vlieg"],
  ["Naxos", "Griekenland", 37.05, 25.48, "natuur", "zon vlieg"], ["Peloponnesos", "Griekenland", 37.5, 22.3, "regio", "zon kamp"],
  ["Mallorca", "Spanje", 39.62, 2.98, "natuur", "zon vlieg"], ["Ibiza", "Spanje", 38.98, 1.43, "natuur", "zon vlieg"], ["Menorca", "Spanje", 39.95, 4.05, "natuur", "zon vlieg"],
  ["Tenerife", "Spanje", 28.29, -16.63, "natuur", "zon vlieg"], ["Gran Canaria", "Spanje", 27.96, -15.59, "natuur", "zon vlieg"],
  ["Lanzarote", "Spanje", 29.04, -13.63, "natuur", "zon vlieg"], ["Fuerteventura", "Spanje", 28.36, -14.05, "natuur", "zon vlieg"],
  ["La Palma", "Spanje", 28.68, -17.86, "natuur", "zon natuur vlieg"],
  ["Costa Brava", "Spanje", 41.9, 3.1, "regio", "zon kamp"], ["Costa del Sol", "Spanje", 36.55, -4.75, "regio", "zon vlieg"],
  ["Costa Blanca", "Spanje", 38.55, -0.1, "regio", "zon vlieg"], ["Costa Dorada", "Spanje", 41.07, 1.1, "regio", "zon kamp"],
  ["Andalusië", "Spanje", 37.45, -4.5, "regio", "zon stad vlieg"],
  ["Sardinië", "Italië", 40.05, 9.1, "natuur", "zon kamp"], ["Sicilië", "Italië", 37.55, 14.25, "natuur", "zon vlieg"],
  ["Puglia", "Italië", 40.95, 16.9, "regio", "zon vlieg"], ["Amalfikust", "Italië", 40.63, 14.6, "regio", "zon vlieg"],
  ["Elba", "Italië", 42.78, 10.25, "natuur", "zon kamp"], ["Corsica", "Frankrijk", 42.15, 9.1, "natuur", "zon kamp natuur"],
  ["Côte d'Azur", "Frankrijk", 43.55, 7.0, "regio", "zon kamp"], ["Algarve", "Portugal", 37.1, -8.25, "regio", "zon vlieg"],
  ["Madeira", "Portugal", 32.75, -16.95, "natuur", "zon natuur vlieg"], ["Azoren", "Portugal", 37.78, -25.5, "natuur", "natuur vlieg"],
  ["Istrië", "Kroatië", 45.2, 13.9, "regio", "zon kamp"], ["Dalmatië", "Kroatië", 43.5, 16.4, "regio", "zon kamp"],
  ["Malta", "", 35.9, 14.4, "natuur", "zon stad vlieg"], ["Paphos", "Cyprus", 34.77, 32.42, "plaats", "zon vlieg"],
  ["Turkse Rivièra", "Turkije", 36.85, 30.7, "regio", "zon vlieg"], ["Bodrum", "Turkije", 37.04, 27.43, "plaats", "zon vlieg"],
  ["Marmaris", "Turkije", 36.85, 28.27, "plaats", "zon vlieg"], ["Hurghada", "Egypte", 27.26, 33.81, "plaats", "zon vlieg"],
  ["Marrakech", "Marokko", 31.63, -8.0, "plaats", "zon stad vlieg"], ["Agadir", "Marokko", 30.42, -9.6, "plaats", "zon vlieg"],
  ["Sal", "Kaapverdië", 16.6, -22.9, "natuur", "zon vlieg"], ["Dubai", "Verenigde Arabische Emiraten", 25.2, 55.27, "plaats", "zon stad vlieg"],
  ["Curaçao", "", 12.17, -68.98, "natuur", "zon vlieg"], ["Aruba", "", 12.52, -69.97, "natuur", "zon vlieg"], ["Bonaire", "", 12.15, -68.27, "natuur", "zon vlieg"],
  ["Bali", "Indonesië", -8.4, 115.2, "natuur", "zon natuur vlieg"], ["Phuket", "Thailand", 7.88, 98.39, "natuur", "zon vlieg"],
  ["Montenegrijnse kust", "Montenegro", 42.28, 18.84, "regio", "zon vlieg"], ["Albanese Rivièra", "Albanië", 40.0, 19.8, "regio", "zon vlieg"],
  ["Texel", "Nederland", 53.08, 4.8, "natuur", "kamp dicht natuur"], ["Terschelling", "Nederland", 53.4, 5.35, "natuur", "kamp dicht natuur"],
  ["Ameland", "Nederland", 53.45, 5.75, "natuur", "kamp dicht natuur"], ["Vlieland", "Nederland", 53.26, 5.0, "natuur", "kamp dicht natuur"],
  ["Schiermonnikoog", "Nederland", 53.48, 6.2, "natuur", "dicht natuur"], ["Zeeland", "Nederland", 51.5, 3.85, "regio", "kamp dicht"],
  ["Belgische kust", "België", 51.2, 2.9, "regio", "dicht"], ["Noordzeekust Duitsland", "Duitsland", 53.7, 8.0, "regio", "kamp dicht"],
  ["Bretagne", "Frankrijk", 48.1, -2.9, "regio", "kamp natuur"], ["Vendée", "Frankrijk", 46.65, -1.4, "regio", "kamp zon"],
  ["Landes", "Frankrijk", 44.1, -1.2, "regio", "kamp zon"],

  // Kamperen, natuur en rondreizen met de auto
  ["Toscane", "Italië", 43.4, 11.1, "regio", "kamp stad"], ["Gardameer", "Italië", 45.63, 10.67, "natuur", "kamp natuur"],
  ["Comomeer", "Italië", 46.0, 9.26, "natuur", "kamp natuur"], ["Lago Maggiore", "Italië", 45.95, 8.65, "natuur", "kamp natuur"],
  ["Zuid-Tirol", "Italië", 46.65, 11.35, "regio", "kamp natuur ski"], ["Dolomieten", "Italië", 46.45, 11.85, "natuur", "natuur ski"],
  ["Umbrië", "Italië", 42.95, 12.5, "regio", "kamp"], ["Cinque Terre", "Italië", 44.12, 9.72, "regio", "natuur"],
  ["Normandië", "Frankrijk", 49.1, 0.1, "regio", "kamp"], ["Dordogne", "Frankrijk", 44.9, 0.75, "regio", "kamp natuur"],
  ["Ardèche", "Frankrijk", 44.75, 4.4, "regio", "kamp natuur"], ["Provence", "Frankrijk", 43.95, 5.85, "regio", "kamp"],
  ["Gorges du Verdon", "Frankrijk", 43.75, 6.33, "natuur", "kamp natuur"], ["Meer van Annecy", "Frankrijk", 45.86, 6.17, "natuur", "kamp natuur"],
  ["Elzas", "Frankrijk", 48.3, 7.45, "regio", "kamp"], ["Bourgondië", "Frankrijk", 47.05, 4.4, "regio", "kamp"],
  ["Loirevallei", "Frankrijk", 47.35, 0.7, "regio", "kamp"], ["Pyreneeën", "Frankrijk", 42.85, 0.5, "natuur", "kamp natuur"],
  ["Franse Alpen", "Frankrijk", 45.5, 6.4, "natuur", "kamp natuur ski"],
  ["Tirol", "Oostenrijk", 47.25, 11.4, "regio", "kamp natuur ski"], ["Salzburgerland", "Oostenrijk", 47.4, 13.1, "regio", "kamp natuur ski"],
  ["Karinthië", "Oostenrijk", 46.75, 13.85, "regio", "kamp natuur"], ["Zwitserse Alpen", "Zwitserland", 46.55, 8.0, "natuur", "natuur ski"],
  ["Zwarte Woud", "Duitsland", 48.3, 8.15, "natuur", "kamp natuur"], ["Moezel", "Duitsland", 49.95, 7.1, "regio", "kamp dicht"],
  ["Beieren", "Duitsland", 48.8, 11.5, "regio", "kamp"], ["Sauerland", "Duitsland", 51.2, 8.3, "regio", "kamp dicht natuur ski"],
  ["Eifel", "Duitsland", 50.3, 6.7, "regio", "kamp dicht natuur"], ["Harz", "Duitsland", 51.75, 10.6, "natuur", "kamp natuur"],
  ["Ardennen", "België", 50.2, 5.6, "natuur", "kamp dicht natuur"], ["Veluwe", "Nederland", 52.2, 5.85, "natuur", "kamp dicht natuur"],
  ["Limburg", "Nederland", 50.95, 5.85, "regio", "kamp dicht"], ["Drenthe", "Nederland", 52.85, 6.6, "regio", "kamp dicht natuur"],
  ["Bled", "Slovenië", 46.37, 14.11, "natuur", "kamp natuur"], ["Plitvicemeren", "Kroatië", 44.88, 15.62, "natuur", "natuur"],
  ["Noorse fjorden", "Noorwegen", 61.2, 6.5, "natuur", "kamp natuur"], ["Lofoten", "Noorwegen", 68.2, 14.0, "natuur", "natuur"],
  ["Zweedse meren", "Zweden", 57.5, 14.5, "natuur", "kamp natuur"], ["Lapland", "Finland", 67.5, 26.0, "regio", "natuur ski"],
  ["Schotse Hooglanden", "Verenigd Koninkrijk", 57.2, -4.8, "natuur", "kamp natuur"], ["Lake District", "Verenigd Koninkrijk", 54.46, -3.09, "natuur", "kamp natuur"],
  ["Cornwall", "Verenigd Koninkrijk", 50.4, -4.9, "regio", "kamp"], ["IJsland rondreis", "IJsland", 64.9, -18.6, "natuur", "natuur vlieg"],

  // Wintersport
  ["Zillertal", "Oostenrijk", 47.2, 11.85, "regio", "ski"], ["Ötztal", "Oostenrijk", 47.0, 10.95, "regio", "ski"],
  ["Saalbach", "Oostenrijk", 47.39, 12.64, "plaats", "ski"], ["Ischgl", "Oostenrijk", 46.97, 10.29, "plaats", "ski"],
  ["Kitzbühel", "Oostenrijk", 47.45, 12.39, "plaats", "ski"], ["Flachau", "Oostenrijk", 47.34, 13.39, "plaats", "ski"],
  ["Val di Fassa", "Italië", 46.43, 11.7, "regio", "ski"], ["Val Gardena", "Italië", 46.56, 11.75, "regio", "ski"],
  ["Les Trois Vallées", "Frankrijk", 45.33, 6.58, "regio", "ski"], ["Zermatt", "Zwitserland", 46.02, 7.75, "plaats", "ski"],
  ["Winterberg", "Duitsland", 51.19, 8.53, "plaats", "ski dicht"],

  // Steden
  ["Parijs", "Frankrijk", 48.86, 2.35, "plaats", "stad"], ["Rome", "Italië", 41.9, 12.5, "plaats", "stad vlieg"],
  ["Venetië", "Italië", 45.44, 12.33, "plaats", "stad"], ["Florence", "Italië", 43.77, 11.25, "plaats", "stad"],
  ["Milaan", "Italië", 45.46, 9.19, "plaats", "stad vlieg"], ["Napels", "Italië", 40.85, 14.27, "plaats", "stad vlieg"],
  ["Bologna", "Italië", 44.49, 11.34, "plaats", "stad vlieg"], ["Lissabon", "Portugal", 38.72, -9.14, "plaats", "stad vlieg"],
  ["Porto", "Portugal", 41.15, -8.61, "plaats", "stad vlieg"], ["Barcelona", "Spanje", 41.39, 2.17, "plaats", "stad vlieg"],
  ["Madrid", "Spanje", 40.42, -3.7, "plaats", "stad vlieg"], ["Sevilla", "Spanje", 37.39, -5.98, "plaats", "stad vlieg"],
  ["Valencia", "Spanje", 39.47, -0.38, "plaats", "stad zon vlieg"], ["Londen", "Verenigd Koninkrijk", 51.51, -0.13, "plaats", "stad"],
  ["Edinburgh", "Verenigd Koninkrijk", 55.95, -3.19, "plaats", "stad vlieg"], ["Dublin", "Ierland", 53.35, -6.26, "plaats", "stad vlieg"],
  ["Praag", "Tsjechië", 50.08, 14.43, "plaats", "stad"], ["Wenen", "Oostenrijk", 48.21, 16.37, "plaats", "stad"],
  ["Boedapest", "Hongarije", 47.5, 19.04, "plaats", "stad vlieg"], ["Krakau", "Polen", 50.06, 19.94, "plaats", "stad vlieg"],
  ["Kopenhagen", "Denemarken", 55.68, 12.57, "plaats", "stad"], ["Stockholm", "Zweden", 59.33, 18.07, "plaats", "stad vlieg"],
  ["Berlijn", "Duitsland", 52.52, 13.4, "plaats", "stad"], ["Hamburg", "Duitsland", 53.55, 10.0, "plaats", "stad"],
  ["Keulen", "Duitsland", 50.94, 6.96, "plaats", "stad dicht"], ["München", "Duitsland", 48.14, 11.58, "plaats", "stad"],
  ["Aken", "Duitsland", 50.78, 6.08, "plaats", "stad dicht"], ["Düsseldorf", "Duitsland", 51.23, 6.78, "plaats", "stad dicht"],
  ["Brussel", "België", 50.85, 4.35, "plaats", "stad dicht"], ["Antwerpen", "België", 51.22, 4.4, "plaats", "stad dicht"],
  ["Gent", "België", 51.05, 3.72, "plaats", "stad dicht"], ["Brugge", "België", 51.21, 3.22, "plaats", "stad dicht"],
  ["Luxemburg-stad", "Luxemburg", 49.61, 6.13, "plaats", "stad dicht"], ["Athene", "Griekenland", 37.98, 23.73, "plaats", "stad zon vlieg"],
  ["Nice", "Frankrijk", 43.7, 7.27, "plaats", "stad zon"], ["Lyon", "Frankrijk", 45.76, 4.84, "plaats", "stad"],
  ["Dubrovnik", "Kroatië", 42.65, 18.09, "plaats", "stad zon vlieg"], ["Split", "Kroatië", 43.51, 16.44, "plaats", "stad zon"],
  ["Ljubljana", "Slovenië", 46.05, 14.51, "plaats", "stad"], ["Istanbul", "Turkije", 41.01, 28.98, "plaats", "stad vlieg"],
  ["New York", "Verenigde Staten", 40.71, -74.0, "plaats", "stad vlieg"],

  // Verder weg
  ["Kaapstad", "Zuid-Afrika", -33.92, 18.42, "plaats", "zon stad natuur vlieg"], ["Zanzibar", "Tanzania", -6.16, 39.2, "natuur", "zon vlieg"],
  ["Mauritius", "", -20.25, 57.55, "natuur", "zon vlieg"], ["Malediven", "", 3.2, 73.22, "natuur", "zon vlieg"],
  ["Gambia", "", 13.44, -16.68, "natuur", "zon vlieg"], ["Cancún", "Mexico", 21.16, -86.85, "plaats", "zon vlieg"],
  ["Punta Cana", "Dominicaanse Republiek", 18.58, -68.4, "plaats", "zon vlieg"], ["Miami", "Verenigde Staten", 25.76, -80.19, "plaats", "zon stad vlieg"],
  ["Sri Lanka", "", 7.0, 80.7, "natuur", "zon natuur vlieg"], ["Hoi An", "Vietnam", 15.88, 108.33, "plaats", "zon stad vlieg"],
  ["Tokio", "Japan", 35.68, 139.69, "plaats", "stad vlieg"], ["Bangkok", "Thailand", 13.76, 100.5, "plaats", "stad vlieg"],
  ["Vancouver", "Canada", 49.28, -123.12, "plaats", "stad natuur vlieg"], ["Jordanië", "", 30.6, 36.2, "natuur", "natuur vlieg"],
];

/** Landen en plekken buiten Europa (Turkije en Cyprus rekenen we tot Europa: zo kiezen Nederlanders ze ook). */
const FAR = new Set([
  "Marokko", "Egypte", "Kaapverdië", "Verenigde Arabische Emiraten", "Indonesië", "Thailand", "Verenigde Staten", "Curaçao", "Aruba", "Bonaire",
  "Zuid-Afrika", "Tanzania", "Mauritius", "Malediven", "Gambia", "Mexico", "Dominicaanse Republiek", "Sri Lanka", "Vietnam", "Japan", "Canada", "Jordanië",
]);
export type Region = "europa" | "ver";
const regionOf = (name: string, country: string): Region => (FAR.has(country || name) ? "ver" : "europa");

export interface PopularPlace {
  label: string;
  detail: string;
  kind: PopularKind;
  lat: number;
  lon: number;
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const INDEX = ROWS.map(([name, country, lat, lon, kind, tags = ""]) => ({
  key: norm(name),
  tags: tags.split(" ").filter(Boolean) as Tag[],
  region: regionOf(name, country),
  place: { label: country && kind !== "land" ? `${name}, ${country}` : name, detail: kind === "land" ? "Land" : country, kind, lat, lon },
}));

/** Bestemmingen met een van deze kenmerken (voor "Verras me"). */
export function placesWithTags(any: Tag[], without: Tag[] = [], region?: Region): (PopularPlace & { tags: Tag[] })[] {
  return INDEX.filter((x) => x.tags.some((t) => any.includes(t)) && !x.tags.some((t) => without.includes(t)) && (!region || x.region === region)).map((x) => ({ ...x.place, tags: x.tags }));
}

/** Populaire bestemmingen waarvan de naam (of een woord ervan) begint met wat je typt. Beste match eerst. */
export function popularMatches(q: string, max = 3): PopularPlace[] {
  const n = norm(q);
  if (n.length < 2) return [];
  return INDEX.filter((x) => x.key.startsWith(n) || x.key.split(" ").some((w) => w.startsWith(n)))
    .sort((a, b) => Number(!a.key.startsWith(n)) - Number(!b.key.startsWith(n)) || a.key.length - b.key.length)
    .slice(0, max)
    .map((x) => x.place);
}
