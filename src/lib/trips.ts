/**
 * Alle vakantietypes met paklijsten en tijdlijnen.
 *
 * - `when`: alleen tonen als... (op basis van de instellingen).
 * - `qty`: hoeveel. Met `pp()` geldt het punt per persoon: iedere reiziger vinkt het dan zelf af.
 * - `shop`: zoekterm voor de bol- en Amazon-knoppen. Weglaten als kopen niet logisch is.
 */

export type Transport = "auto" | "vliegtuig" | "trein";
export type Accommodation = "tent" | "camper" | "hotel" | "appartement" | "vakantiehuis";

export interface Settings {
  adults: number;
  kids: number;
  nights: number;
  dog: boolean;
  transport: Transport;
  accommodation: Accommodation;
}

export interface Qty {
  text: (s: Settings) => string;
  /** Per persoon: hoeveel per reiziger. Afwezig = gezamenlijk punt. */
  each?: (s: Settings) => number;
  /** Voor wie per persoon: iedereen of alleen de kinderen. */
  who?: "iedereen" | "kinderen";
}

export interface Item {
  id: string;
  name: string;
  qty?: Qty;
  when?: (s: Settings) => boolean;
  shop?: string;
  /** Punten met dezelfde groep (of id) staan maar één keer op de lijst. */
  group?: string;
}

export interface Category {
  id: string;
  title: string;
  emoji: string;
  when?: (s: Settings) => boolean;
  items: Item[];
}

export interface Phase {
  id: string;
  title: string;
  /** Hoeveel dagen voor vertrek deze fase begint. */
  daysBefore: number;
  tasks: Item[];
}

export interface TripType {
  slug: string;
  name: string;
  emoji: string;
  short: string;
  intro: string;
  defaults: Settings;
  categories: Category[];
  timeline: Phase[];
}

export const TRANSPORTS: { id: Transport; label: string; emoji: string }[] = [
  { id: "auto", label: "Auto", emoji: "🚗" },
  { id: "vliegtuig", label: "Vliegtuig", emoji: "✈️" },
  { id: "trein", label: "Trein of bus", emoji: "🚆" },
];

export const ACCOMMODATIONS: { id: Accommodation; label: string; emoji: string }[] = [
  { id: "tent", label: "Tent", emoji: "⛺" },
  { id: "camper", label: "Camper of caravan", emoji: "🚐" },
  { id: "hotel", label: "Hotel", emoji: "🏨" },
  { id: "appartement", label: "Appartement", emoji: "🏢" },
  { id: "vakantiehuis", label: "Vakantiehuis", emoji: "🏡" },
];

/* ---------- hulpjes ---------- */

export const persons = (s: Settings) => s.adults + s.kids;
/** Dagen kleding: na een week ga je meestal wassen. */
export const clothesDays = (s: Settings) => Math.min(s.nights + 1, 7);

/** Per persoon (iedereen). */
export function pp(n: number | ((s: Settings) => number) = 1): Qty {
  const each = (s: Settings) => (typeof n === "number" ? n : n(s));
  return {
    who: "iedereen",
    each,
    text: (s) => {
      const e = each(s);
      return e === 1 ? `${persons(s)}×` : `${e} p.p. (${e * persons(s)} totaal)`;
    },
  };
}
/** Per kind. */
export function perKid(n = 1): Qty {
  return { who: "kinderen", each: () => n, text: (s) => `${n * s.kids}×` };
}
/** Gezamenlijk, met een tekst. */
export const fixed = (text: (s: Settings) => string): Qty => ({ text });

const perDay = pp(clothesDays);
const perHalfDay = pp((s) => Math.max(1, Math.ceil(clothesDays(s) / 2)));

const car = (s: Settings) => s.transport === "auto";
const plane = (s: Settings) => s.transport === "vliegtuig";
const withKids = (s: Settings) => s.kids > 0;
const selfCatering = (s: Settings) => s.accommodation !== "hotel";
const notHotel = (s: Settings) => s.accommodation !== "hotel";
const inTent = (s: Settings) => s.accommodation === "tent";
const inCamper = (s: Settings) => s.accommodation === "camper";

/* ---------- onderdelen die bij elke vakantie horen ---------- */

/**
 * Basislijst plus extra's per vakantietype. Een extra met dezelfde id vervangt het basispunt
 * (op dezelfde plek), zodat afgevinkte punten van bestaande vakanties blijven kloppen.
 */
function merge(base: Item[], extra: Item[] = []): Item[] {
  const byId = new Map(extra.map((i) => [i.id, i]));
  const out = base.map((i) => byId.get(i.id) ?? i);
  const have = new Set(base.map((i) => i.id));
  return [...out, ...extra.filter((i) => !have.has(i.id))];
}

const documents = (extra: Item[] = []): Category => ({
  id: "documenten",
  title: "Documenten en reserveringen",
  emoji: "🛂",
  items: merge(
    [
      // Eén afvinkpunt: je weet zelf hoeveel paspoorten er mee moeten.
      { id: "paspoort", name: "Paspoorten of ID-kaarten (geldig tot na de reis)" },
      { id: "zorgpas", name: "Zorgpassen (EHIC) en reisverzekeringspas" },
      { id: "boeking", name: "Boekingsbevestigingen (geprint of op je telefoon)" },
      { id: "pinpas", name: "Pinpas en creditcard" },
      { id: "contant", name: "Wat contant geld" },
      { id: "rijbewijs", name: "Rijbewijs", when: (s) => car(s) || inCamper(s) },
      { id: "kenteken", name: "Kentekenbewijs en groene kaart", when: (s) => car(s) || inCamper(s) },
      { id: "pechhulp", name: "Nummer van de pechhulp (ANWB of je verzekeraar)", when: (s) => car(s) || inCamper(s) },
      { id: "boardingpass", name: "Boardingpasses", when: plane },
      { id: "visum", name: "Visum of ESTA (alleen als je bestemming dat vraagt)", when: plane },
      { id: "treinkaartjes", name: "Trein- of buskaartjes", when: (s) => s.transport === "trein" },
      { id: "alarmnummer", name: "Polisnummer en alarmnummer van de reisverzekering in je telefoon" },
      { id: "kopieen", name: "Foto of kopie van paspoorten en belangrijke papieren" },
      { id: "adres-verblijf", name: "Adres en telefoonnummer van het verblijf" },
      { id: "toestemming", name: "Toestemmingsformulier als één ouder alleen reist met kinderen", when: withKids },
    ],
    extra,
  ),
});

const carryOn: Category = {
  id: "handbagage",
  title: "Handbagage en vliegveld",
  emoji: "🎒",
  when: plane,
  items: [
    { id: "handbagagetas", name: "Handbagagekoffer of rugzak (check de maten van je maatschappij)", shop: "handbagage koffer" },
    { id: "vloeistoffen", name: "Doorzichtig zakje voor vloeistoffen (max. 100 ml per flesje; check de regels van je vliegveld)", shop: "vloeistoffenzakje handbagage" },
    { id: "medicijnen-hb", name: "Medicijnen in de handbagage, niet in de koffer" },
    { id: "powerbank-hb", name: "Powerbank in de handbagage (mag niet in de koffer)" },
    { id: "schone-set", name: "Schone set kleding in de handbagage (voor als je koffer later komt)" },
    { id: "nekkussen", name: "Nekkussen", qty: pp(), shop: "nekkussen reizen" },
    { id: "oordopjes", name: "Oordopjes en slaapmasker", shop: "slaapmasker" },
    { id: "vest-vlucht", name: "Vest of trui voor in het vliegtuig" },
    { id: "kauwgom", name: "Kauwgom of snoepjes tegen drukoren" },
    { id: "snacks-vlucht", name: "Snacks voor de vlucht" },
    { id: "waterfles", name: "Lege waterfles (na de controle vullen)", shop: "opvouwbare waterfles" },
    { id: "vlucht-kids", name: "Speelgoedje, boekje en koptelefoon voor de kinderen", when: withKids },
    { id: "pen", name: "Pen voor formulieren" },
  ],
};

const luggage = (extra: Item[] = [], always = false): Category => ({
  id: "koffer",
  title: "Koffer en ruimbagage",
  emoji: "🧳",
  when: always ? undefined : plane,
  items: merge(
    [
      { id: "koffer", name: "Koffer", qty: fixed((s) => `${Math.max(1, Math.ceil(persons(s) / 2))}×`), shop: "koffer" },
      { id: "kofferlabel", name: "Kofferlabels en slotjes", shop: "kofferslot tsa" },
      { id: "kofferweegschaal", name: "Kofferweegschaal (koffers vooraf wegen)", shop: "kofferweegschaal" },
      { id: "packingcubes", name: "Packing cubes", shop: "packing cubes" },
      { id: "kofferriem", name: "Kofferriem of opvallend label (sneller je koffer vinden)", shop: "kofferriem" },
      { id: "bagagetracker", name: "Bagagetracker in de koffer", shop: "bagage tracker" },
      { id: "waszakje", name: "Waszak voor vuile kleding" },
    ],
    extra,
  ),
});

const toiletries = (extra: Item[] = []): Category => ({
  id: "toilettas",
  title: "Persoonlijke verzorging",
  emoji: "🧴",
  items: merge(
    [
      { id: "tandenborstel", name: "Tandenborstel", qty: pp() },
      { id: "tandpasta", name: "Tandpasta en floss" },
      { id: "douche", name: "Douchegel en shampoo (reisformaat)", shop: "reisflesjes set" },
      { id: "deo", name: "Deodorant" },
      { id: "haarborstel", name: "Haarborstel en elastiekjes" },
      { id: "scheer", name: "Scheerspullen" },
      { id: "lenzen", name: "Lenzen, lenzenvloeistof of bril (en een reservebril)" },
      { id: "dagcreme", name: "Dagcrème en bodylotion" },
      { id: "lippen", name: "Lippenbalsem" },
      { id: "nagelschaar", name: "Nagelschaartje, nagelvijl en pincet" },
      { id: "wattenstaafjes", name: "Wattenstaafjes en wattenschijfjes" },
      { id: "make-up", name: "Make-up en remover" },
      { id: "menstruatie", name: "Tampons of maandverband" },
      { id: "handdoeken", name: "Handdoeken", qty: pp(), when: notHotel, shop: "microvezel handdoek" },
      { id: "toilettas-tas", name: "Toilettas om alles in te doen", shop: "toilettas ophangbaar" },
    ],
    extra,
  ),
});

const pharmacy = (extra: Item[] = []): Category => ({
  id: "apotheek",
  title: "Medicijnen en EHBO",
  emoji: "🩹",
  items: merge(
    [
      { id: "medicijnen", name: "Eigen medicijnen (genoeg voor de hele reis, plus wat extra)" },
      { id: "medicijnpaspoort", name: "Medicijnpaspoort of recept (handig bij de douane en de dokter)" },
      { id: "pijnstillers", name: "Paracetamol of ibuprofen" },
      { id: "pleisters", name: "Pleisters en EHBO-setje", shop: "ehbo set reis" },
      { id: "muggen", name: "Muggenspray", shop: "muggenspray deet" },
      { id: "zonnebrand", name: "Zonnebrand", shop: "zonnebrand factor 30" },
      { id: "allergie", name: "Antihistamine (tegen allergie en insectenbeten)" },
      { id: "diarree", name: "Middel tegen diarree en ORS" },
      { id: "tekenpincet", name: "Tekenpincet", when: (s) => inTent(s) || inCamper(s) || s.dog, shop: "tekenpincet" },
      { id: "reisziekte", name: "Tabletten tegen wagen- of zeeziekte", when: withKids },
      { id: "kinderparacetamol", name: "Kinderparacetamol en thermometer", when: withKids },
    ],
    extra,
  ),
});

const electronics = (extra: Item[] = []): Category => ({
  id: "elektronica",
  title: "Elektronica en opladers",
  emoji: "🔌",
  items: merge(
    [
      { id: "telefoon", name: "Telefoon en oplader", qty: pp() },
      { id: "powerbank", name: "Powerbank", shop: "powerbank 20000mah" },
      { id: "kabels", name: "Extra oplaadkabels en een stekker met meerdere USB-poorten", shop: "usb lader meerdere poorten" },
      { id: "koptelefoon", name: "Koptelefoon of oordopjes" },
      { id: "andere-laders", name: "Opladers voor horloge, tablet of e-reader" },
      { id: "autolader", name: "Autolader en telefoonhouder", when: car, shop: "telefoonhouder auto" },
      { id: "wereldstekker", name: "Wereldstekker (buiten Europa of naar het VK)", shop: "wereldstekker" },
      { id: "camera", name: "Camera met geheugenkaart en lader" },
      { id: "ebook", name: "E-reader of boek" },
    ],
    extra,
  ),
});

const clothing = (extra: Item[] = []): Category => ({
  id: "kleding",
  title: "Kleding en schoenen",
  emoji: "👕",
  items: merge(
    [
      { id: "ondergoed", name: "Ondergoed", qty: perDay },
      { id: "sokken", name: "Sokken", qty: perDay },
      { id: "tshirts", name: "T-shirts en tops", qty: perDay },
      { id: "broeken", name: "Broeken", qty: perHalfDay },
      { id: "trui", name: "Trui of vest", qty: pp() },
      { id: "regenjas", name: "Regenjas", qty: pp(), shop: "regenjas" },
      { id: "pyjama", name: "Pyjama", qty: pp() },
      { id: "schoenen", name: "Schoenen voor elke dag", qty: pp() },
      { id: "zwemkleding", name: "Zwemkleding (voor zwembad of sauna)", qty: pp() },
      { id: "slippers", name: "Slippers of sandalen", qty: pp() },
      { id: "zonnebril", name: "Zonnebril", qty: pp() },
    ],
    extra,
  ),
});

const food = (extra: Item[] = []): Category => ({
  id: "eten",
  title: "Eten en drinken",
  emoji: "🥪",
  items: merge(
    [
      { id: "onderweg", name: "Eten en drinken voor onderweg" },
      { id: "drinkflessen", name: "Drinkflessen", qty: pp(), shop: "drinkfles" },
      { id: "thermosfles", name: "Thermosfles met koffie of thee", when: car, shop: "thermosfles" },
      { id: "ontbijt", name: "Ontbijt voor de eerste ochtend", when: selfCatering },
      { id: "basis", name: "Basisvoorraad: koffie, thee, olie, zout en peper", when: selfCatering },
      { id: "boodschappentas", name: "Opvouwbare boodschappentas" },
    ],
    extra,
  ),
});

const handy: Category = {
  id: "handig",
  title: "Handig en veilig",
  emoji: "🧰",
  items: [
    { id: "sleutels", name: "Huissleutels (en een reserve bij de buren)" },
    { id: "dagrugzak", name: "Dagrugzak voor uitstapjes", shop: "dagrugzak" },
    { id: "zaklamp", name: "Zaklamp of hoofdlampje", when: (s) => !inTent(s), shop: "hoofdlamp oplaadbaar" },
    { id: "slotje", name: "Hangslotje voor tas of kluisje", shop: "hangslot cijfer" },
    { id: "zakjes", name: "Plastic zakjes voor natte of vieze spullen" },
    { id: "wasmiddel", name: "Reiswasmiddel (bij meer dan een week weg)", when: (s) => s.nights >= 7, shop: "reiswasmiddel" },
    { id: "zakmes", name: "Zakmes of multitool (niet in de handbagage)", shop: "multitool" },
    { id: "naaisetje", name: "Klein naaisetje en veiligheidsspelden" },
    { id: "paraplu", name: "Opvouwbare paraplu", shop: "opvouwbare paraplu" },
  ],
};

const kidsCat: Category = {
  id: "kinderen",
  title: "Kinderen",
  emoji: "🧸",
  when: withKids,
  items: [
    { id: "knuffel", name: "Knuffel en slaapspulletjes", qty: perKid() },
    { id: "tablet", name: "Tablet met gedownloade films", shop: "kindertablet hoes" },
    { id: "kinderkoptelefoon", name: "Kinderkoptelefoon (met volumebegrenzer)", shop: "kinderkoptelefoon" },
    { id: "spelletjes", name: "Reisspelletjes en kleurboek", shop: "reisspelletjes kinderen" },
    { id: "boekjes", name: "Boekjes en (voorlees)verhalen" },
    { id: "snacks-kids", name: "Tussendoortjes en drinkbekers" },
    { id: "reservekleding", name: "Extra set kleding binnen handbereik (voor ongelukjes)" },
    { id: "zonnehoedje", name: "Zonnehoedje en kinderzonnebrand", shop: "zonnehoed kind uv" },
    { id: "autostoeltje", name: "Autostoeltje of zitverhoger", when: car, shop: "zitverhoger" },
    { id: "polsbandje", name: "Polsbandje of kaartje met je telefoonnummer (bij drukte)", shop: "sos armband kind" },
    { id: "luiers", name: "Luiers, doekjes en verschoonmatje (als nodig)" },
    { id: "nachtlampje", name: "Nachtlampje", shop: "nachtlampje kinderen oplaadbaar" },
  ],
};

/** Baby en peuter: bij elke vakantie met kinderen. Niet nodig? Eén tik op "Niet nodig" en de hele groep is weg. */
const babyCat: Category = {
  id: "gezin",
  title: "Baby en peuter",
  emoji: "🍼",
  when: withKids,
  items: [
    { id: "buggy", name: "Buggy of wandelwagen", shop: "buggy lichtgewicht" },
    { id: "draagzak", name: "Draagzak", shop: "draagzak" },
    { id: "reisbedje", name: "Reisbedje (of vragen of het er is)", shop: "reisbedje" },
    { id: "kinderstoel", name: "Opvouwbare kinderstoel of verhoger", shop: "reis kinderstoel" },
    { id: "babyfoon", name: "Babyfoon", shop: "babyfoon" },
    { id: "luiertas", name: "Luiertas met verschoonspullen voor onderweg", shop: "luiertas" },
    { id: "flesjes", name: "Flesjes, speentjes en flessenwarmer" },
    { id: "babyvoeding", name: "Babyvoeding en hapjes in porties" },
    { id: "fopspeen", name: "Fopspenen (en een reserve)" },
    { id: "zwemluiers", name: "Zwemluiers", shop: "zwemluiers wasbaar" },
    { id: "slaapzakje", name: "Slaapzakje en vertrouwd dekentje" },
    { id: "klamboe", name: "Zonnescherm of klamboe voor buggy en bedje", shop: "zonnescherm kinderwagen" },
    { id: "potje", name: "Potje of wc-verkleiner" },
  ],
};

const dogCat: Category = {
  id: "hond",
  title: "Hond",
  emoji: "🐶",
  when: (s) => s.dog,
  items: [
    { id: "dierenpaspoort", name: "Dierenpaspoort (met rabiësvaccinatie)" },
    { id: "chip", name: "Chip geregistreerd met je mobiele nummer" },
    { id: "hondenvoer", name: "Voer voor de hele reis", qty: fixed((s) => `${s.nights + 1} dagen`) },
    { id: "bakken", name: "Voer- en drinkbak (opvouwbaar)", shop: "opvouwbare drinkbak hond" },
    { id: "riem", name: "Riem en halsband met adreslabel" },
    { id: "tuig", name: "Tuig en een lange lijn", shop: "hondentuig" },
    { id: "bench", name: "Reisbench of autogordel voor de hond", shop: "autogordel hond" },
    { id: "poepzakjes", name: "Poepzakjes", shop: "poepzakjes" },
    { id: "mand", name: "Mand of kleed" },
    { id: "medicijnen-hond", name: "Medicijnen van de hond" },
    { id: "tekenmiddel", name: "Teken- en vlooienmiddel" },
    { id: "hondenhanddoek", name: "Oude handdoek voor natte poten" },
    { id: "speeltje", name: "Speeltje, kauwbot en hondensnoepjes" },
    { id: "koelmat", name: "Koelmat voor warme dagen", shop: "koelmat hond" },
    { id: "dierenarts", name: "Adres van een dierenarts op de bestemming" },
  ],
};

const carCat = (extra: Item[] = []): Category => ({
  id: "auto",
  title: "Auto en veiligheid",
  emoji: "🚗",
  when: car,
  items: merge(
    [
      { id: "gevarendriehoek", name: "Gevarendriehoek", shop: "gevarendriehoek" },
      { id: "hesjes", name: "Veiligheidshesjes (in veel landen verplicht)", qty: fixed((s) => `${persons(s)}×`), shop: "veiligheidshesjes set" },
      { id: "lampjes", name: "Reservelampjes", shop: "reservelampen set auto" },
      { id: "verbanddoos", name: "Verbanddoos voor in de auto", shop: "verbanddoos auto" },
      { id: "bandenset", name: "Reservewiel of bandenreparatieset (en bandenspanning checken)", shop: "bandenreparatieset" },
      { id: "startkabels", name: "Startkabels", shop: "startkabels" },
      { id: "navigatie", name: "Navigatie met kaarten van de landen onderweg" },
      { id: "vignet", name: "Vignet of tolbadge (afhankelijk van het land)" },
      { id: "milieusticker", name: "Milieusticker (bv. Crit'Air in Frankrijk)" },
      { id: "zonneschermpjes", name: "Zonneschermpjes voor de ramen", when: withKids, shop: "zonnescherm auto kinderen" },
    ],
    extra,
  ),
});

/** Onderweg met de auto: tussenstops en lange ritten. */
const roadCat = (extra: Item[] = []): Category => ({
  id: "onderweg",
  title: "Onderweg met de auto",
  emoji: "🛣️",
  when: car,
  items: merge(
    [
      { id: "playlist", name: "Playlists, luisterboeken en podcasts downloaden" },
      { id: "reiskussen", name: "Reiskussen en dekentje", shop: "reiskussen" },
      { id: "afvalbakje", name: "Afvalzakjes en natte doekjes" },
      { id: "keukenpapier-auto", name: "Rol keukenpapier voor morsen" },
      { id: "muntgeld", name: "Kleingeld voor tol, parkeren en toiletten" },
      { id: "parkeerschijf", name: "Parkeerschijf", shop: "parkeerschijf" },
      { id: "autospelletjes", name: "Autospelletjes voor de kinderen (bingo, raadspel)", when: withKids, shop: "reisspel auto kinderen" },
      { id: "spuugzakjes", name: "Spuugzakjes", when: withKids, shop: "spuugzakjes" },
    ],
    extra,
  ),
});

/* ---------- kamperen en camper ---------- */

const tentCat: Category = {
  id: "tent",
  title: "Tent en slapen",
  emoji: "⛺",
  when: inTent,
  items: [
    { id: "tent", name: "Tent", qty: fixed((s) => (persons(s) > 4 ? "familietent of 2 tenten" : `${persons(s)}-persoons`)), shop: "tent" },
    { id: "haringen", name: "Extra haringen en een rubberen hamer", shop: "haringen tent set" },
    { id: "haringtrekker", name: "Haringtrekker", shop: "haringtrekker" },
    { id: "scheerlijnen", name: "Reserve scheerlijnen en spanners" },
    { id: "tentreparatie", name: "Reparatieset voor tent en luchtbed", shop: "tent reparatieset" },
    { id: "grondzeil", name: "Grondzeil", shop: "grondzeil tent" },
    { id: "slaapzak", name: "Slaapzak", qty: pp(), shop: "slaapzak" },
    { id: "matje", name: "Luchtbed of zelfopblazend matje", qty: pp(), shop: "zelfopblazende matras" },
    { id: "pomp", name: "Pomp voor de luchtbedden", shop: "elektrische luchtpomp" },
    { id: "kussen", name: "Kussen", qty: pp(), shop: "opblaasbaar kussen kamperen" },
    { id: "deken", name: "Extra deken of fleece voor koude nachten" },
    { id: "stoelen", name: "Campingstoelen", qty: fixed((s) => `${persons(s)}×`), shop: "campingstoel" },
    { id: "tafel", name: "Campingtafel", shop: "campingtafel opvouwbaar" },
    { id: "lamp", name: "Lantaarn en hoofdlampjes", shop: "campinglamp oplaadbaar" },
    { id: "kabel", name: "Kabelhaspel met CEE-stekker en verloopstekker", shop: "cee kabelhaspel camping" },
    { id: "waslijn", name: "Waslijn en knijpers" },
    { id: "zeil", name: "Luifel of schaduwdoek", shop: "schaduwdoek camping" },
    { id: "deurmat", name: "Deurmat, stoffer en blik voor de tent" },
  ],
};

const powerCat: Category = {
  id: "stroom",
  title: "Stroom en licht",
  emoji: "💡",
  when: (s) => inTent(s) || inCamper(s),
  items: [
    { id: "verloopstekker", name: "Verloopstekker CEE naar gewone stekker", shop: "cee verloopstekker" },
    { id: "stekkerdoos", name: "Spatwaterdichte stekkerdoos", shop: "spatwaterdichte stekkerdoos" },
    { id: "lichtslinger", name: "Lichtslinger of sfeerlampje", shop: "lichtsnoer buiten op batterij" },
    { id: "batterijen", name: "Reservebatterijen" },
    { id: "zonnepaneel", name: "Grote powerbank of zonnepaneel (als je zonder stroom staat)", shop: "powerstation camping" },
  ],
};

const campKitchen: Category = {
  id: "keuken",
  title: "Kampeerkeuken",
  emoji: "🍳",
  when: (s) => inTent(s) || inCamper(s),
  items: [
    { id: "kooktoestel", name: "Kooktoestel en gasfles", when: inTent, shop: "kampeer kooktoestel" },
    { id: "pannen", name: "Pannenset en koekenpan", shop: "kampeer pannenset" },
    { id: "servies", name: "Borden, bekers en bestek", qty: fixed((s) => `${persons(s)}×`), shop: "kampeerservies set" },
    { id: "koffiezetter", name: "Koffiezetter of percolator", shop: "percolator" },
    { id: "koelbox", name: "Koelbox en koelelementen", when: inTent, shop: "elektrische koelbox" },
    { id: "voorraadbox", name: "Afsluitbare voorraadbox (tegen mieren en dieren)", shop: "opbergbox met deksel" },
    { id: "afwas", name: "Afwasteil, afwasmiddel, borstel en theedoeken", shop: "opvouwbare afwasteil" },
    { id: "snijplank", name: "Snijplank, mes, blikopener en schaar" },
    { id: "folie", name: "Vershoudfolie, diepvrieszakjes en zakknijpers" },
    { id: "aansteker", name: "Aansteker of lucifers" },
    { id: "jerrycan", name: "Waterjerrycan", when: inTent, shop: "water jerrycan kraan" },
    { id: "bbq", name: "Barbecue of grillpan (check of het mag op de camping)", shop: "kampeer barbecue" },
    { id: "vuilniszakken", name: "Vuilniszakken" },
  ],
};

const sanitary: Category = {
  id: "sanitair",
  title: "Sanitair en schoonmaak",
  emoji: "🧽",
  when: (s) => inTent(s) || inCamper(s),
  items: [
    { id: "toiletpapier", name: "Toiletpapier", when: inTent },
    { id: "douchetas", name: "Douchetas om op te hangen (voor naar het toiletgebouw)", shop: "douchetas ophangbaar" },
    { id: "handgel", name: "Handgel" },
    { id: "wasmiddel", name: "Wasmiddel, wasknijpers en emmer voor de handwas", shop: "reiswasmiddel" },
    { id: "schoonmaak", name: "Schoonmaakdoekjes en allesreiniger" },
    { id: "emmer", name: "Opvouwbare emmer", shop: "opvouwbare emmer" },
  ],
};

const outdoor: Category = {
  id: "buiten",
  title: "Buitenleven en slecht weer",
  emoji: "🌦️",
  when: (s) => inTent(s) || inCamper(s),
  items: [
    { id: "tarp", name: "Tarp of extra zeil tegen de regen", shop: "tarp" },
    { id: "windscherm", name: "Windscherm", shop: "windscherm camping" },
    { id: "laarzen", name: "Regenlaarzen of waterdichte schoenen", qty: pp(), shop: "regenlaarzen" },
    { id: "kleed", name: "Picknickkleed", shop: "picknickkleed waterdicht" },
    { id: "citronella", name: "Citronellakaars of muggenstekker", shop: "citronella kaars" },
    { id: "buitenspel", name: "Buitenspel: bal, frisbee of badminton", shop: "badmintonset" },
    { id: "spel-regen", name: "Kaartspel of spelletje voor een regendag", shop: "kaartspel" },
  ],
};

const camperCat = (extra: Item[] = []): Category => ({
  id: "camper",
  title: "Camper en caravan",
  emoji: "🚐",
  when: inCamper,
  items: merge(
    [
      { id: "campingkaart", name: "Campingkaart (bv. ACSI) of camperplaatsen-app" },
      { id: "drinkwaterslang", name: "Drinkwaterslang en kraanstukken", shop: "drinkwaterslang camper" },
      { id: "kabel", name: "Kabelhaspel met CEE-stekker", shop: "cee kabelhaspel camping" },
      { id: "nivelleer", name: "Oprijblokken om waterpas te staan", shop: "oprijblokken camper" },
      { id: "toiletvloeistof", name: "Toiletvloeistof en toiletpapier", shop: "toiletvloeistof camper" },
      { id: "afvalwater", name: "Opvangbak of slang voor afvalwater", shop: "afvalwatertank camper" },
      { id: "gas", name: "Gasflessen (vol) en drukregelaar" },
      { id: "beddengoed", name: "Beddengoed of slaapzakken", qty: pp() },
      { id: "stoelen", name: "Campingstoelen en tafel", shop: "campingstoel" },
      { id: "luifel", name: "Luifel of voortent", shop: "luifel camper" },
      { id: "fietsdrager", name: "Fietsdrager en fietsslot", shop: "fietsslot" },
      { id: "camper-lijst", name: "Checklist voor vertrek: ramen, dakluik, gas dicht, stekker eruit" },
    ],
    extra,
  ),
});

const rentalHome: Category = {
  id: "verblijf",
  title: "Vakantiehuis en appartement",
  emoji: "🏡",
  when: (s) => s.accommodation === "vakantiehuis" || s.accommodation === "appartement",
  items: [
    { id: "beddengoed", name: "Beddengoed (check of het erbij zit)", qty: pp() },
    { id: "theedoeken", name: "Theedoeken en vaatdoekje" },
    { id: "vaatwastabletten", name: "Vaatwastabletten en afwasmiddel" },
    { id: "keukenrol", name: "Keukenrol en vuilniszakken" },
    { id: "koffiefilters", name: "Koffiefilters of cups voor het koffieapparaat" },
    { id: "spelletjes", group: "gezelschapsspel", name: "Gezelschapsspel voor de avond", shop: "gezelschapsspel" },
  ],
};

/* ---------- tijdlijn ---------- */

const baseTimeline = (extra: Partial<Record<string, Item[]>> = {}): Phase[] => [
  {
    id: "8w",
    title: "8 weken van tevoren",
    daysBefore: 56,
    tasks: [
      { id: "t-paspoort", name: "Check of paspoorten en ID-kaarten nog geldig zijn (aanvragen duurt weken)" },
      { id: "t-verzekering", name: "Reisverzekering en annuleringsverzekering checken" },
      { id: "t-vrij", name: "Vrij vragen op het werk" },
      { id: "t-oppas", name: "Hondvriendelijke accommodatie of oppas regelen", when: (s) => s.dog },
      ...(extra["8w"] ?? []),
    ],
  },
  {
    id: "4w",
    title: "4 weken van tevoren",
    daysBefore: 28,
    tasks: [
      { id: "t-dierenarts", name: "Naar de dierenarts: dierenpaspoort, rabiës en tekenmiddel", when: (s) => s.dog },
      { id: "t-vignet", name: "Vignet of tol voor de route regelen", when: car },
      { id: "t-auto", name: "Auto laten nakijken (banden, olie, lampen)", when: car },
      { id: "t-stoel", name: "Stoelen reserveren of extra bagage bijboeken", when: plane },
      { id: "t-vervoer", name: "Vervoer naar het vliegveld of parkeren regelen", when: plane },
      { id: "t-trein", name: "Trein- of buskaartjes kopen", when: (s) => s.transport === "trein" },
      ...(extra["4w"] ?? []),
    ],
  },
  {
    id: "1w",
    title: "1 week van tevoren",
    daysBefore: 7,
    tasks: [
      { id: "t-was", name: "Was doen, zodat alles schoon in de koffer kan" },
      { id: "t-medicijnen", name: "Medicijnen aanvullen bij de apotheek" },
      { id: "t-kaarten", name: "Offline kaarten en reisapps downloaden" },
      { id: "t-buren", name: "Buren vragen voor de post en de planten" },
      { id: "t-pinpas", name: "Pinpas instellen voor gebruik buiten Europa (als nodig)" },
      { id: "t-films", name: "Films en series downloaden voor onderweg", when: withKids },
      { id: "t-sleutel", name: "Reservesleutel bij buren of familie leggen" },
      { id: "t-kliko", name: "Afspreken wie de container aan de straat zet" },
      { id: "t-reisadvies", name: "Reisadvies voor je bestemming checken (Buitenlandse Zaken)" },
      { id: "t-bundel", name: "Bellen en internet in het buitenland checken (buiten de EU vaak duur)" },
      ...(extra["1w"] ?? []),
    ],
  },
  {
    id: "dag",
    title: "De dag ervoor",
    daysBefore: 1,
    tasks: [
      { id: "t-inchecken", name: "Online inchecken en boardingpasses opslaan", when: plane },
      { id: "t-wegen", name: "Koffers wegen", when: plane },
      { id: "t-laden", name: "Alle telefoons, powerbanks en tablets opladen" },
      { id: "t-koelkast", name: "Koelkast leegmaken en afval wegbrengen" },
      { id: "t-autoinpakken", name: "Auto alvast inpakken (zware spullen onderin)", when: car },
      { id: "t-tijdschakelaar", name: "Tijdschakelaar op een lamp (lijkt alsof er iemand thuis is)" },
      { id: "t-planten", name: "Planten water geven" },
      ...(extra["dag"] ?? []),
    ],
  },
  {
    id: "vertrek",
    title: "Vertrekdag",
    daysBefore: 0,
    tasks: [
      { id: "t-check", name: "Ramen dicht, kranen dicht, thermostaat laag" },
      { id: "t-stekkers", name: "Stekkers eruit (tv, koffiezetapparaat, opladers)" },
      { id: "t-afsluiten", name: "Alle deuren op slot en sleutels mee" },
      { id: "t-laatste", name: "Laatste spullen: telefoon, opladers, medicijnen, paspoorten" },
      { id: "t-snacks", name: "Eten en drinken voor onderweg" },
      { id: "t-route", name: "Route en files checken", when: car },
      { id: "t-vertrektijd", name: "Op tijd vertrekken: 2 uur voor vertrek op het vliegveld (3 uur buiten Europa)", when: plane },
      ...(extra["vertrek"] ?? []),
    ],
  },
];

interface StandardOpts {
  first?: Category[];
  clothes?: Category;
  documentsExtra?: Item[];
  luggageExtra?: Item[];
  /** Koffer-categorie ook zonder vliegtuig tonen (vliegvakantie). */
  luggageAlways?: boolean;
  roadExtra?: Item[];
  camperExtra?: Item[];
  toiletriesExtra?: Item[];
  pharmacyExtra?: Item[];
  electronicsExtra?: Item[];
  carExtra?: Item[];
  foodExtra?: Item[];
  /** Categorieën die bij dit type niet passen. */
  without?: string[];
}

/**
 * Standaardset die bij (bijna) elke vakantie hoort, met het type-eigen deel vooraan.
 * Wat niet past bij vervoer, verblijf, kinderen of hond valt vanzelf weg (`when`).
 */
const standard = (o: StandardOpts = {}): Category[] => {
  const cats = [
    documents(o.documentsExtra),
    carryOn,
    luggage(o.luggageExtra, o.luggageAlways),
    ...(o.first ?? []),
    roadCat(o.roadExtra),
    carCat(o.carExtra),
    tentCat,
    powerCat,
    campKitchen,
    sanitary,
    outdoor,
    camperCat(o.camperExtra),
    rentalHome,
    o.clothes ?? clothing(),
    toiletries(o.toiletriesExtra),
    pharmacy(o.pharmacyExtra),
    electronics(o.electronicsExtra),
    food(o.foodExtra),
    handy,
    kidsCat,
    babyCat,
    dogCat,
  ];
  // Elke categorie maar één keer (een type kan er zelf een vooraan zetten).
  return cats.filter((c, i) => cats.findIndex((x) => x.id === c.id) === i && !o.without?.includes(c.id));
};

/* ---------- de vakantietypes ---------- */

export const TRIPS: TripType[] = [
  {
    slug: "kamperen",
    name: "Kampeervakantie",
    emoji: "⛺",
    short: "Met de tent naar de camping",
    intro: "Van haringen tot koelbox: alles voor een fijne kampeervakantie, aangepast aan jullie gezelschap.",
    defaults: { adults: 2, kids: 2, nights: 10, dog: false, transport: "auto", accommodation: "tent" },
    categories: standard({
      clothes: clothing([
        { id: "korte-broek", name: "Korte broeken", qty: perHalfDay },
        { id: "zwemkleding", name: "Zwemkleding", qty: pp() },
        { id: "slippers", name: "Slippers voor de douche", qty: pp() },
        { id: "pet", name: "Pet of zonnehoed", qty: pp() },
        { id: "warme-avond", name: "Warme kleding voor de avond (lange broek, fleece)", qty: pp() },
        { id: "wandelschoenen", name: "Stevige schoenen of wandelschoenen", qty: pp() },
      ]),
      pharmacyExtra: [{ id: "tekenpincet", name: "Tekenpincet", shop: "tekenpincet" }],
    }),
    timeline: baseTimeline({
      "8w": [{ id: "t-camping", name: "Camping kiezen en plek reserveren" }],
      "4w": [
        { id: "t-tent", name: "Tent een keer opzetten in de tuin (alles compleet? geen gaten?)" },
        { id: "t-gas", name: "Gasfles laten vullen of nieuwe kopen" },
      ],
      dag: [{ id: "t-koelbox", name: "Koelbox en koelelementen alvast koud zetten" }],
    }),
  },
  {
    slug: "strandvakantie",
    name: "Strandvakantie",
    emoji: "🏖️",
    short: "Zon, zee en zand",
    intro: "Van zonnebrand tot snorkelset: alles voor een heerlijke strandvakantie, met de auto of het vliegtuig.",
    defaults: { adults: 2, kids: 2, nights: 10, dog: false, transport: "vliegtuig", accommodation: "hotel" },
    categories: standard({
      first: [
        {
          id: "strand",
          title: "Strand",
          emoji: "🏖️",
          items: [
            { id: "strandlaken", name: "Strandlaken", qty: pp(), shop: "strandlaken" },
            { id: "strandtas", name: "Strandtas", shop: "strandtas" },
            { id: "parasol", name: "Parasol of strandtent", when: car, shop: "strandtent uv" },
            { id: "zonnebril", name: "Zonnebril", qty: pp() },
            { id: "hoed", name: "Zonnehoed of pet", qty: pp() },
            { id: "waterschoenen", name: "Waterschoenen", qty: pp(), shop: "waterschoenen" },
            { id: "snorkel", name: "Snorkelset", shop: "snorkelset" },
            { id: "telefoonhoes", name: "Waterdichte telefoonhoes", shop: "waterdichte telefoonhoes" },
            { id: "strandzonnebrand", group: "zonnebrand", name: "Zonnebrand (hoge factor, waterproof)", shop: "zonnebrand factor 50 water resistant" },
            { id: "strandspeelgoed", name: "Emmer, schepjes en strandspeelgoed", when: withKids, shop: "strandspeelgoed set" },
            { id: "zwembandjes", name: "Zwembandjes of zwemvest", qty: perKid(), shop: "zwemvest kinderen" },
            { id: "uv-shirt", name: "UV-zwemshirt", qty: perKid(), shop: "uv zwemshirt kind" },
            { id: "koeltas", name: "Koeltasje voor drinken", shop: "koeltas" },
            { id: "drybag", name: "Waterdichte tas (dry bag) voor sleutels en telefoon", shop: "dry bag" },
            { id: "strandstoel", name: "Strandstoeltje of strandmat", when: car, shop: "strandstoel opvouwbaar" },
            { id: "strandspel", name: "Beachballset, frisbee of bal", shop: "beachball set" },
            { id: "opblaas", name: "Opblaasbare band of luchtbed voor in het water", when: withKids, shop: "opblaasbare zwemband" },
            { id: "afkoelen", name: "Waterverstuiver of koelhanddoek tegen de hitte", shop: "verkoelende handdoek" },
          ],
        },
      ],
      clothes: clothing([
        { id: "zwemkleding", name: "Zwemkleding", qty: pp(2) },
        { id: "avond", name: "Iets nettere kleding voor 's avonds", qty: pp(2) },
        { id: "slippers", name: "Slippers", qty: pp() },
      ]),
      pharmacyExtra: [
        { id: "aftersun", name: "Aftersun", shop: "aftersun" },
        { id: "diarree", name: "Middel tegen diarree en ORS" },
      ],
    }),
    timeline: baseTimeline({
      "8w": [{ id: "t-boeken", name: "Bestemming kiezen en hotel of appartement boeken" }],
      "4w": [{ id: "t-uitstapjes", name: "Uitstapjes en restaurants alvast uitzoeken" }],
      "1w": [{ id: "t-zonnebrand", name: "Zonnebrand en aftersun kopen (thuis vaak goedkoper)" }],
    }),
  },
  {
    slug: "wintersport",
    name: "Wintersport",
    emoji: "⛷️",
    short: "Skiën of snowboarden in de sneeuw",
    intro: "Thermo, skibril en sneeuwkettingen: alles voor een zorgeloze week in de sneeuw.",
    defaults: { adults: 2, kids: 2, nights: 7, dog: false, transport: "auto", accommodation: "appartement" },
    categories: standard({
      first: [
        {
          id: "skispullen",
          title: "Ski en snowboard",
          emoji: "🎿",
          items: [
            { id: "ski", name: "Ski's of snowboard (of ter plekke huren)", shop: "skitas" },
            { id: "skischoenen", name: "Skischoenen", qty: pp(), shop: "skischoentas" },
            { id: "helm", name: "Skihelm", qty: pp(), shop: "skihelm" },
            { id: "skibril", name: "Skibril", qty: pp(), shop: "skibril" },
            { id: "zonnebril", name: "Zonnebril", qty: pp() },
            { id: "rugzak", name: "Kleine rugzak voor op de piste", shop: "ski rugzak" },
            { id: "skipas", name: "Skipassen (of de bevestiging)" },
            { id: "skipas-houder", name: "Skipashouders", shop: "skipashouder" },
            { id: "slee", name: "Slee voor de kinderen", when: withKids, shop: "slee kinderen" },
          ],
        },
      ],
      clothes: {
        id: "kleding",
        title: "Kleding",
        emoji: "🧥",
        items: [
          { id: "skijas", name: "Skijas", qty: pp(), shop: "skijas" },
          { id: "skibroek", name: "Skibroek", qty: pp(), shop: "skibroek" },
          { id: "thermo", name: "Thermo-ondergoed (shirt en broek)", qty: pp(2), shop: "thermo ondergoed set" },
          { id: "skisokken", name: "Skisokken", qty: perHalfDay, shop: "skisokken" },
          { id: "fleece", name: "Fleece of midlayer", qty: pp(), shop: "fleece vest" },
          { id: "handschoenen", name: "Skihandschoenen (en een reservepaar)", qty: pp(2), shop: "skihandschoenen" },
          { id: "muts", name: "Muts en nekwarmer", qty: pp(), shop: "buff nekwarmer" },
          { id: "snowboots", name: "Snowboots", qty: pp(), shop: "snowboots" },
          { id: "ondergoed", name: "Ondergoed en gewone sokken", qty: perDay },
          { id: "apres", name: "Kleding voor après-ski en 's avonds", qty: perHalfDay },
          { id: "pyjama", name: "Pyjama", qty: pp() },
          { id: "zwemkleding", name: "Zwemkleding (voor zwembad of sauna)", qty: pp() },
        ],
      },
      pharmacyExtra: [
        { id: "lippen", name: "Lippenbalsem met SPF", shop: "lippenbalsem spf" },
        { id: "zonnebrand", name: "Zonnebrand met hoge factor (sneeuw weerkaatst de zon)", shop: "zonnebrand factor 50" },
        { id: "blaren", name: "Blarenpleisters", shop: "blarenpleisters" },
        { id: "spierbalsem", name: "Spierbalsem" },
      ],
      electronicsExtra: [{ id: "handwarmers", name: "Handwarmers", shop: "handwarmers" }],
      carExtra: [
        { id: "sneeuwkettingen", name: "Sneeuwkettingen (op veel bergwegen verplicht)", shop: "sneeuwkettingen" },
        { id: "ijskrabber", name: "IJskrabber en handveger", shop: "ijskrabber" },
        { id: "antivries", name: "Antivries ruitenvloeistof", shop: "ruitensproeiervloeistof winter" },
        { id: "skidrager", name: "Dakkoffer of skidrager", shop: "skidrager auto" },
      ],
    }),
    timeline: baseTimeline({
      "8w": [{ id: "t-accommodatie", name: "Accommodatie en skigebied kiezen" }],
      "4w": [
        { id: "t-skipas", name: "Skipassen online kopen (vaak goedkoper)" },
        { id: "t-skiles", name: "Skiles of skischool reserveren" },
        { id: "t-huur", name: "Ski's of snowboard huren en reserveren" },
        { id: "t-winterbanden", name: "Winterbanden checken (in veel landen verplicht)", when: car },
      ],
      "1w": [{ id: "t-passen", name: "Skikleding passen: past alles de kinderen nog?" }],
      dag: [{ id: "t-sneeuw", name: "Sneeuwberichten en wegen naar het skigebied checken" }],
    }),
  },
  {
    slug: "roadtrip",
    name: "Roadtrip",
    emoji: "🛣️",
    short: "Elke dag een nieuwe plek",
    intro: "Onderweg zijn is de vakantie. Alles voor een roadtrip zonder gedoe, met overnachtingen onderweg.",
    defaults: { adults: 2, kids: 0, nights: 12, dog: false, transport: "auto", accommodation: "hotel" },
    categories: standard({
      roadExtra: [
        { id: "koelbox", name: "Koelbox voor in de auto", shop: "elektrische koelbox auto" },
        { id: "zonnebril", name: "Zonnebril", qty: pp() },
        { id: "weekendtas", name: "Kleine overnachtingstas (zodat de koffer in de auto kan blijven)", shop: "weekendtas" },
        { id: "kleed", name: "Picknickkleed voor tussenstops", shop: "picknickkleed waterdicht" },
        { id: "zonnescherm-voorruit", name: "Zonnescherm voor de voorruit (auto blijft koeler)", shop: "zonnescherm voorruit" },
      ],
    }),
    timeline: baseTimeline({
      "8w": [{ id: "t-route", name: "Route en etappes uitstippelen" }],
      "4w": [{ id: "t-overnachtingen", name: "Overnachtingen onderweg boeken" }],
    }),
  },
  {
    slug: "stedentrip",
    name: "Stedentrip",
    emoji: "🏙️",
    short: "Musea, terrasjes en shoppen",
    intro: "Een paar dagen weg naar een mooie stad: licht reizen, goed lopen en alles bij de hand.",
    defaults: { adults: 2, kids: 0, nights: 3, dog: false, transport: "trein", accommodation: "hotel" },
    categories: standard({
      first: [
        {
          id: "stad",
          title: "In de stad",
          emoji: "🏙️",
          items: [
            { id: "wandelschoenen", name: "Comfortabele wandelschoenen", qty: pp() },
            { id: "dagrugzak", name: "Kleine dagrugzak of heuptas", shop: "anti diefstal rugzak" },
            { id: "paraplu", name: "Opvouwbare paraplu", shop: "opvouwbare paraplu" },
            { id: "ov", name: "OV-app of citypass van de stad" },
            { id: "musea", name: "Tickets voor musea en attracties" },
            { id: "netjes", name: "Iets nettere outfit voor een etentje", qty: pp() },
            { id: "stadsplattegrond", name: "Offline kaart van de stad op je telefoon" },
            { id: "blarenpleisters", name: "Blarenpleisters (je loopt veel)", shop: "blarenpleisters" },
          ],
        },
      ],
    }),
    timeline: baseTimeline({
      "4w": [{ id: "t-musea", name: "Tickets voor populaire musea alvast reserveren" }],
      "1w": [{ id: "t-restaurants", name: "Restaurants uitzoeken en reserveren" }],
    }),
  },
  {
    slug: "vliegvakantie",
    name: "Vliegvakantie",
    emoji: "✈️",
    short: "Ver weg, de zon tegemoet",
    intro: "Van handbagage tot kofferweegschaal: alles voor een ontspannen vliegvakantie.",
    defaults: { adults: 2, kids: 0, nights: 10, dog: false, transport: "vliegtuig", accommodation: "hotel" },
    categories: standard({
      luggageAlways: true,
      luggageExtra: [
        { id: "zwemkleding", name: "Zwemkleding", qty: pp() },
        { id: "zonnebril", name: "Zonnebril", qty: pp() },
      ],
      pharmacyExtra: [{ id: "diarree", name: "Middel tegen diarree en ORS" }],
    }),
    timeline: baseTimeline({
      "8w": [
        { id: "t-vaccinaties", name: "Checken of je vaccinaties of een visum nodig hebt" },
        { id: "t-vlucht", name: "Vlucht en verblijf boeken" },
      ],
    }),
  },
  {
    slug: "camper",
    name: "Campervakantie",
    emoji: "🚐",
    short: "Vrijheid op wielen",
    intro: "Met de camper of caravan op pad: alles om zelfvoorzienend en ontspannen te reizen.",
    defaults: { adults: 2, kids: 0, nights: 14, dog: true, transport: "auto", accommodation: "camper" },
    categories: standard(),
    timeline: baseTimeline({
      "8w": [{ id: "t-camperhuur", name: "Camper huren of laten keuren" }],
      "4w": [
        { id: "t-gasfles", name: "Gasflessen laten vullen" },
        { id: "t-banden", name: "Banden, verlichting en waterpomp checken" },
      ],
      dag: [{ id: "t-water", name: "Watertank vullen en koelkast aanzetten" }],
    }),
  },
  {
    slug: "gezinsvakantie",
    name: "Gezinsvakantie",
    emoji: "👨‍👩‍👧",
    short: "Samen met de kinderen erop uit",
    intro: "Met kinderen op vakantie vraagt om een goede voorbereiding. Hier vergeet je niks, van knuffel tot reisbedje.",
    defaults: { adults: 2, kids: 2, nights: 10, dog: false, transport: "auto", accommodation: "vakantiehuis" },
    categories: standard({
      first: [babyCat],
    }),
    timeline: baseTimeline({
      "8w": [{ id: "t-kindvriendelijk", name: "Kindvriendelijke accommodatie kiezen (zwembad, speeltuin)" }],
      "1w": [{ id: "t-uitjes", name: "Leuke uitjes in de buurt uitzoeken voor slechte-weer-dagen" }],
    }),
  },
  {
    slug: "weekendje-weg",
    name: "Weekendje weg",
    emoji: "🧺",
    short: "Even er tussenuit",
    intro: "Even weg van alles: een lichte paklijst voor een paar dagen in een huisje, hotel of B&B.",
    defaults: { adults: 2, kids: 0, nights: 2, dog: false, transport: "auto", accommodation: "vakantiehuis" },
    categories: standard({
      first: [
        {
          id: "weekend",
          title: "Weekend",
          emoji: "🧺",
          items: [
            { id: "weekendtas", name: "Weekendtas", qty: pp(), shop: "weekendtas" },
            { id: "wandelschoenen", name: "Wandelschoenen", qty: pp() },
            { id: "borrel", name: "Iets lekkers voor de borrel" },
            { id: "spel", group: "gezelschapsspel", name: "Kaartspel of gezelschapsspel", shop: "kaartspel" },
          ],
        },
      ],
    }),
    timeline: baseTimeline(),
  },
  {
    slug: "festival",
    name: "Festival of evenement",
    emoji: "🎪",
    short: "Muziek, vrienden en goede vibes",
    intro: "Polsbandje, regenponcho en oordoppen: alles voor een festival of evenement waar je niks mist.",
    defaults: { adults: 2, kids: 0, nights: 3, dog: false, transport: "trein", accommodation: "tent" },
    categories: standard({
      without: ["stroom"],
      first: [
        {
          id: "festival",
          title: "Festival",
          emoji: "🎪",
          items: [
            { id: "ticket", name: "Tickets of polsbandjes" },
            { id: "festival-app", name: "Festival-app met timetable en plattegrond" },
            { id: "poncho", name: "Regenponcho", qty: pp(), shop: "regenponcho" },
            { id: "oordoppen", name: "Muziekoordoppen", qty: pp(), shop: "muziek oordoppen" },
            { id: "heuptas", name: "Heuptas of klein tasje", shop: "heuptas" },
            { id: "laarzen", name: "Regenlaarzen", qty: pp(), shop: "regenlaarzen" },
            { id: "toiletpapier", name: "Toiletpapier en handgel" },
            { id: "glitter", name: "Glitters en zonnebril" },
            { id: "krukje", name: "Opvouwbaar krukje of zitkussen", shop: "opvouwbaar krukje" },
            { id: "contactpunt", name: "Vaste ontmoetingsplek afspreken (bereik valt vaak weg)" },
          ],
        },
      ],
    }),
    timeline: baseTimeline({
      "8w": [{ id: "t-tickets", name: "Tickets kopen voordat ze uitverkocht zijn" }],
      "1w": [{ id: "t-timetable", name: "Timetable bekijken en je favoriete acts kiezen" }],
    }),
  },
];

export const tripTypeBySlug = (slug: string) => TRIPS.find((t) => t.slug === slug) ?? null;

/**
 * Alleen de categorieën en punten die bij deze instellingen horen.
 * Hetzelfde punt (zelfde id of groep) staat er maar één keer in: de eerste plek wint.
 */
export function visibleCategories(type: TripType, s: Settings) {
  const seen = new Set<string>();
  return type.categories
    .filter((c) => !c.when || c.when(s))
    .map((c) => ({
      ...c,
      items: c.items.filter((i) => {
        if ((i.when && !i.when(s)) || (i.qty?.who === "kinderen" && s.kids === 0)) return false;
        const key = i.group ?? i.id;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }),
    }))
    .filter((c) => c.items.length > 0);
}

export function visibleTimeline(type: TripType, s: Settings) {
  return type.timeline
    .map((p) => ({ ...p, tasks: p.tasks.filter((t) => !t.when || t.when(s)) }))
    .filter((p) => p.tasks.length > 0);
}

/** Voor welke reizigers (index) een punt per persoon geldt. Leeg = gezamenlijk punt. */
export function itemPersons(item: Item, s: Settings): number[] {
  if (!item.qty?.each) return [];
  const all = Array.from({ length: persons(s) }, (_, i) => i);
  return item.qty.who === "kinderen" ? all.filter((i) => i >= s.adults) : all;
}

export const itemKey = (catId: string, itemId: string, person?: number) => (person === undefined ? `${catId}:${itemId}` : `${catId}:${itemId}@${person}`);

/**
 * Alle afvinkpunten van de paklijst.
 * `skipped`: wat de reizigers op "niet nodig" hebben gezet: een hele categorie ("tent") of één punt ("tent:pomp").
 */
export function packIds(type: TripType, s: Settings, custom: { id: string; cat?: string }[] = [], skipped: string[] = []): string[] {
  const skip = new Set(skipped);
  const ids: string[] = [];
  for (const c of visibleCategories(type, s)) {
    if (skip.has(c.id)) continue;
    for (const i of c.items) {
      if (skip.has(itemKey(c.id, i.id))) continue;
      const who = itemPersons(i, s);
      if (who.length === 0) ids.push(itemKey(c.id, i.id));
      else for (const p of who) ids.push(itemKey(c.id, i.id, p));
    }
  }
  for (const c of custom) ids.push(`eigen:${c.id}`);
  return ids;
}

export function taskIds(type: TripType, s: Settings): string[] {
  return visibleTimeline(type, s).flatMap((p) => p.tasks.map((t) => `${p.id}:${t.id}`));
}

/** Instellingen binnen redelijke grenzen houden (ook voor oude of gedeelde gegevens). */
export function cleanSettings(raw: Partial<Settings> | undefined, fallback: Settings): Settings {
  const num = (v: unknown, min: number, max: number, d: number) => {
    const n = typeof v === "number" && Number.isFinite(v) ? Math.round(v) : d;
    return Math.min(max, Math.max(min, n));
  };
  const transport = TRANSPORTS.some((t) => t.id === raw?.transport) ? (raw!.transport as Transport) : fallback.transport;
  const accommodation = ACCOMMODATIONS.some((a) => a.id === raw?.accommodation) ? (raw!.accommodation as Accommodation) : fallback.accommodation;
  return {
    adults: num(raw?.adults, 1, 12, fallback.adults),
    kids: num(raw?.kids, 0, 10, fallback.kids),
    nights: num(raw?.nights, 1, 90, fallback.nights),
    dog: typeof raw?.dog === "boolean" ? raw.dog : fallback.dog,
    transport,
    accommodation,
  };
}
