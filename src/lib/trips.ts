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

const documents: Category = {
  id: "documenten",
  title: "Documenten en geld",
  emoji: "🛂",
  items: [
    { id: "paspoort", name: "Paspoort of ID-kaart", qty: pp() },
    { id: "zorgpas", name: "Zorgpas (EHIC) en reisverzekeringspas", qty: pp() },
    { id: "boeking", name: "Boekingsbevestigingen (geprint of op je telefoon)" },
    { id: "pinpas", name: "Pinpas en creditcard" },
    { id: "contant", name: "Wat contant geld" },
    { id: "rijbewijs", name: "Rijbewijs", when: (s) => car(s) || inCamper(s) },
    { id: "kenteken", name: "Kentekenbewijs en groene kaart", when: (s) => car(s) || inCamper(s) },
    { id: "boardingpass", name: "Boardingpasses", when: plane },
    { id: "treinkaartjes", name: "Trein- of buskaartjes", when: (s) => s.transport === "trein" },
    { id: "toestemming", name: "Toestemmingsformulier als één ouder alleen reist met kinderen", when: withKids },
  ],
};

const toiletries: Category = {
  id: "toilettas",
  title: "Toilettas",
  emoji: "🧴",
  items: [
    { id: "tandenborstel", name: "Tandenborstel", qty: pp() },
    { id: "tandpasta", name: "Tandpasta" },
    { id: "douche", name: "Douchegel en shampoo (reisformaat)", shop: "reisflesjes set" },
    { id: "deo", name: "Deodorant" },
    { id: "haarborstel", name: "Haarborstel en elastiekjes" },
    { id: "scheer", name: "Scheerspullen" },
    { id: "lenzen", name: "Lenzen, lenzenvloeistof of bril" },
    { id: "handdoeken", name: "Handdoeken", qty: pp(), when: notHotel, shop: "microvezel handdoek" },
    { id: "toilettas-tas", name: "Toilettas om alles in te doen", shop: "toilettas ophangbaar" },
  ],
};

const pharmacy = (extra: Item[] = []): Category => ({
  id: "apotheek",
  title: "Medicijnen en EHBO",
  emoji: "🩹",
  items: [
    { id: "medicijnen", name: "Eigen medicijnen (genoeg voor de hele reis)" },
    { id: "pijnstillers", name: "Paracetamol" },
    { id: "pleisters", name: "Pleisters en EHBO-setje", shop: "ehbo set reis" },
    { id: "muggen", name: "Muggenspray", shop: "muggenspray deet" },
    { id: "zonnebrand", name: "Zonnebrand", shop: "zonnebrand factor 30" },
    { id: "reisziekte", name: "Tabletten tegen wagenziekte", when: withKids },
    { id: "kinderparacetamol", name: "Kinderparacetamol en thermometer", when: withKids },
    ...extra,
  ],
});

const electronics = (extra: Item[] = []): Category => ({
  id: "elektronica",
  title: "Elektronica",
  emoji: "🔌",
  items: [
    { id: "telefoon", name: "Telefoon en oplader", qty: pp() },
    { id: "powerbank", name: "Powerbank", shop: "powerbank 20000mah" },
    { id: "koptelefoon", name: "Koptelefoon of oordopjes" },
    { id: "autolader", name: "Autolader en telefoonhouder", when: car, shop: "telefoonhouder auto" },
    { id: "wereldstekker", name: "Wereldstekker (buiten Europa of naar het VK)", shop: "wereldstekker" },
    { id: "ebook", name: "E-reader of boek" },
    ...extra,
  ],
});

const clothing = (extra: Item[] = []): Category => ({
  id: "kleding",
  title: "Kleding",
  emoji: "👕",
  items: [
    { id: "ondergoed", name: "Ondergoed", qty: perDay },
    { id: "sokken", name: "Sokken", qty: perDay },
    { id: "tshirts", name: "T-shirts en tops", qty: perDay },
    { id: "broeken", name: "Broeken", qty: perHalfDay },
    { id: "trui", name: "Trui of vest", qty: pp() },
    { id: "regenjas", name: "Regenjas", qty: pp(), shop: "regenjas" },
    { id: "pyjama", name: "Pyjama", qty: pp() },
    { id: "schoenen", name: "Schoenen voor elke dag", qty: pp() },
    ...extra,
  ],
});

const food = (extra: Item[] = []): Category => ({
  id: "eten",
  title: "Eten en drinken",
  emoji: "🥪",
  items: [
    { id: "onderweg", name: "Eten en drinken voor onderweg" },
    { id: "drinkflessen", name: "Drinkflessen", qty: pp(), shop: "drinkfles" },
    { id: "ontbijt", name: "Ontbijt voor de eerste ochtend", when: selfCatering },
    { id: "basis", name: "Basisvoorraad: koffie, thee, olie, zout en peper", when: selfCatering },
    ...extra,
  ],
});

const kidsCat: Category = {
  id: "kinderen",
  title: "Kinderen",
  emoji: "🧸",
  when: withKids,
  items: [
    { id: "knuffel", name: "Knuffel en slaapspulletjes", qty: perKid() },
    { id: "tablet", name: "Tablet met gedownloade films", shop: "kindertablet hoes" },
    { id: "spelletjes", name: "Reisspelletjes en kleurboek", shop: "reisspelletjes kinderen" },
    { id: "snacks-kids", name: "Tussendoortjes en drinkbekers" },
    { id: "luiers", name: "Luiers, doekjes en verschoonmatje (als nodig)" },
    { id: "nachtlampje", name: "Nachtlampje", shop: "nachtlampje kinderen oplaadbaar" },
  ],
};

const dogCat: Category = {
  id: "hond",
  title: "Hond",
  emoji: "🐶",
  when: (s) => s.dog,
  items: [
    { id: "dierenpaspoort", name: "Dierenpaspoort (met rabiësvaccinatie)" },
    { id: "hondenvoer", name: "Voer voor de hele reis", qty: fixed((s) => `${s.nights + 1} dagen`) },
    { id: "bakken", name: "Voer- en drinkbak (opvouwbaar)", shop: "opvouwbare drinkbak hond" },
    { id: "riem", name: "Riem en halsband met adreslabel" },
    { id: "poepzakjes", name: "Poepzakjes", shop: "poepzakjes" },
    { id: "mand", name: "Mand of kleed" },
    { id: "tekenmiddel", name: "Teken- en vlooienmiddel" },
  ],
};

const carCat = (extra: Item[] = []): Category => ({
  id: "auto",
  title: "Auto",
  emoji: "🚗",
  when: car,
  items: [
    { id: "gevarendriehoek", name: "Gevarendriehoek", shop: "gevarendriehoek" },
    { id: "hesjes", name: "Veiligheidshesjes (in veel landen verplicht)", qty: fixed((s) => `${persons(s)}×`), shop: "veiligheidshesjes set" },
    { id: "lampjes", name: "Reservelampjes", shop: "reservelampen set auto" },
    { id: "verbanddoos", name: "Verbanddoos voor in de auto", shop: "verbanddoos auto" },
    { id: "vignet", name: "Vignet of tolbadge (afhankelijk van het land)" },
    { id: "milieusticker", name: "Milieusticker (bv. Crit'Air in Frankrijk)" },
    { id: "zonneschermpjes", name: "Zonneschermpjes voor de ramen", when: withKids, shop: "zonnescherm auto kinderen" },
    ...extra,
  ],
});

const carryOn: Category = {
  id: "handbagage",
  title: "Handbagage",
  emoji: "🎒",
  when: plane,
  items: [
    { id: "vloeistoffen", name: "Doorzichtig zakje voor vloeistoffen (max. 100 ml per flesje)", shop: "vloeistoffenzakje handbagage" },
    { id: "nekkussen", name: "Nekkussen", qty: pp(), shop: "nekkussen reizen" },
    { id: "waterfles", name: "Lege waterfles (na de controle vullen)", shop: "opvouwbare waterfles" },
    { id: "pen", name: "Pen voor formulieren" },
    { id: "kofferlabel", name: "Kofferlabels en slotjes", shop: "kofferslot tsa" },
    { id: "kofferweegschaal", name: "Kofferweegschaal", shop: "kofferweegschaal" },
  ],
};

const tentCat: Category = {
  id: "tent",
  title: "Tent en slapen",
  emoji: "⛺",
  when: inTent,
  items: [
    { id: "tent", name: "Tent", qty: fixed((s) => (persons(s) > 4 ? "familietent of 2 tenten" : `${persons(s)}-persoons`)), shop: "tent" },
    { id: "haringen", name: "Extra haringen en een rubberen hamer", shop: "haringen tent set" },
    { id: "grondzeil", name: "Grondzeil", shop: "grondzeil tent" },
    { id: "slaapzak", name: "Slaapzak", qty: pp(), shop: "slaapzak" },
    { id: "matje", name: "Luchtbed of zelfopblazend matje", qty: pp(), shop: "zelfopblazende matras" },
    { id: "pomp", name: "Pomp voor de luchtbedden", shop: "elektrische luchtpomp" },
    { id: "kussen", name: "Kussen", qty: pp(), shop: "opblaasbaar kussen kamperen" },
    { id: "stoelen", name: "Campingstoelen", qty: fixed((s) => `${persons(s)}×`), shop: "campingstoel" },
    { id: "tafel", name: "Campingtafel", shop: "campingtafel opvouwbaar" },
    { id: "lamp", name: "Lantaarn en hoofdlampjes", shop: "campinglamp oplaadbaar" },
    { id: "kabel", name: "Kabelhaspel met CEE-stekker en verloopstekker", shop: "cee kabelhaspel camping" },
    { id: "waslijn", name: "Waslijn en knijpers" },
    { id: "zeil", name: "Luifel of schaduwdoek", shop: "schaduwdoek camping" },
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
    { id: "koelbox", name: "Koelbox en koelelementen", when: inTent, shop: "elektrische koelbox" },
    { id: "afwas", name: "Afwasteil, afwasmiddel, borstel en theedoeken", shop: "opvouwbare afwasteil" },
    { id: "snijplank", name: "Snijplank, mes, blikopener en schaar" },
    { id: "aansteker", name: "Aansteker of lucifers" },
    { id: "jerrycan", name: "Waterjerrycan", when: inTent, shop: "water jerrycan kraan" },
    { id: "vuilniszakken", name: "Vuilniszakken" },
  ],
};

const camperCat: Category = {
  id: "camper",
  title: "Camper en caravan",
  emoji: "🚐",
  when: inCamper,
  items: [
    { id: "campingkaart", name: "Campingkaart (bv. ACSI) of camperplaatsen-app" },
    { id: "drinkwaterslang", name: "Drinkwaterslang en kraanstukken", shop: "drinkwaterslang camper" },
    { id: "kabel", name: "Kabelhaspel met CEE-stekker", shop: "cee kabelhaspel camping" },
    { id: "nivelleer", name: "Oprijblokken om waterpas te staan", shop: "oprijblokken camper" },
    { id: "toiletvloeistof", name: "Toiletvloeistof en toiletpapier", shop: "toiletvloeistof camper" },
    { id: "gas", name: "Gasflessen (vol) en drukregelaar" },
    { id: "beddengoed", name: "Beddengoed of slaapzakken", qty: pp() },
    { id: "stoelen", name: "Campingstoelen en tafel", shop: "campingstoel" },
    { id: "luifel", name: "Luifel of voortent", shop: "luifel camper" },
  ],
};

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
    { id: "spelletjes", name: "Gezelschapsspel voor de avond", shop: "gezelschapsspel" },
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
      ...(extra["dag"] ?? []),
    ],
  },
  {
    id: "vertrek",
    title: "Vertrekdag",
    daysBefore: 0,
    tasks: [
      { id: "t-check", name: "Ramen dicht, kranen dicht, thermostaat laag" },
      { id: "t-laatste", name: "Laatste spullen: telefoon, opladers, medicijnen, paspoorten" },
      { id: "t-snacks", name: "Eten en drinken voor onderweg" },
      { id: "t-route", name: "Route en files checken", when: car },
      { id: "t-vertrektijd", name: "Op tijd vertrekken: 2 uur voor vertrek op het vliegveld (3 uur buiten Europa)", when: plane },
      ...(extra["vertrek"] ?? []),
    ],
  },
];

/** Standaardset die bij (bijna) elke vakantie hoort. Zet het type-eigen deel ervoor. */
const standard = (opts: { first?: Category[]; clothes?: Category; pharmacyExtra?: Item[]; electronicsExtra?: Item[]; carExtra?: Item[]; foodExtra?: Item[] } = {}): Category[] => [
  documents,
  carryOn,
  ...(opts.first ?? []),
  tentCat,
  camperCat,
  campKitchen,
  rentalHome,
  opts.clothes ?? clothing(),
  toiletries,
  pharmacy(opts.pharmacyExtra),
  electronics(opts.electronicsExtra),
  food(opts.foodExtra),
  kidsCat,
  dogCat,
  carCat(opts.carExtra),
];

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
            { id: "strandspeelgoed", name: "Emmer, schepjes en strandspeelgoed", when: withKids, shop: "strandspeelgoed set" },
            { id: "zwembandjes", name: "Zwembandjes of zwemvest", qty: perKid(), shop: "zwemvest kinderen" },
            { id: "uv-shirt", name: "UV-zwemshirt", qty: perKid(), shop: "uv zwemshirt kind" },
            { id: "koeltas", name: "Koeltasje voor drinken", shop: "koeltas" },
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
            { id: "skipas-houder", name: "Skipashouder", qty: pp(), shop: "skipashouder" },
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
        { id: "lippen", name: "Lippenbalsem met SPF", qty: pp(), shop: "lippenbalsem spf" },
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
      first: [
        {
          id: "onderweg",
          title: "Onderweg",
          emoji: "🛣️",
          items: [
            { id: "koelbox", name: "Koelbox voor in de auto", shop: "elektrische koelbox auto" },
            { id: "playlist", name: "Playlists en podcasts downloaden" },
            { id: "zonnebril", name: "Zonnebril", qty: pp() },
            { id: "reiskussen", name: "Reiskussen en dekentje", shop: "reiskussen" },
            { id: "afvalbakje", name: "Afvalzakjes en natte doekjes" },
            { id: "parkeerschijf", name: "Parkeerschijf", shop: "parkeerschijf" },
            { id: "weekendtas", name: "Kleine overnachtingstas (zodat de koffer in de auto kan blijven)", shop: "weekendtas" },
          ],
        },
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
      first: [
        {
          id: "koffer",
          title: "Koffer",
          emoji: "🧳",
          items: [
            { id: "koffer", name: "Koffer", qty: fixed((s) => `${Math.max(1, Math.ceil(persons(s) / 2))}×`), shop: "koffer" },
            { id: "packingcubes", name: "Packing cubes", shop: "packing cubes" },
            { id: "kofferriem", name: "Kofferriem", shop: "kofferriem" },
            { id: "waszakje", name: "Waszak voor vuile kleding" },
            { id: "zwemkleding", name: "Zwemkleding", qty: pp() },
            { id: "zonnebril", name: "Zonnebril", qty: pp() },
          ],
        },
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
      first: [
        {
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
            { id: "flesjes", name: "Flesjes, speentjes en flessenwarmer" },
            { id: "potje", name: "Potje of wc-verkleiner" },
          ],
        },
      ],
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
            { id: "spel", name: "Kaartspel of gezelschapsspel", shop: "kaartspel" },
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
      first: [
        {
          id: "festival",
          title: "Festival",
          emoji: "🎪",
          items: [
            { id: "ticket", name: "Ticket of polsbandje", qty: pp() },
            { id: "poncho", name: "Regenponcho", qty: pp(), shop: "regenponcho" },
            { id: "oordoppen", name: "Muziekoordoppen", qty: pp(), shop: "muziek oordoppen" },
            { id: "heuptas", name: "Heuptas of klein tasje", shop: "heuptas" },
            { id: "laarzen", name: "Regenlaarzen", qty: pp(), shop: "regenlaarzen" },
            { id: "toiletpapier", name: "Toiletpapier en handgel" },
            { id: "glitter", name: "Glitters en zonnebril" },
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

/** Alleen de categorieën en punten die bij deze instellingen horen. */
export function visibleCategories(type: TripType, s: Settings) {
  return type.categories
    .filter((c) => !c.when || c.when(s))
    .map((c) => ({ ...c, items: c.items.filter((i) => (!i.when || i.when(s)) && !(i.qty?.who === "kinderen" && s.kids === 0)) }))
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

/** Alle afvinkpunten van de paklijst. */
export function packIds(type: TripType, s: Settings, custom: { id: string }[] = []): string[] {
  const ids: string[] = [];
  for (const c of visibleCategories(type, s)) {
    for (const i of c.items) {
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
