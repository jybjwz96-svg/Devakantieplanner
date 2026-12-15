/**
 * Alle vakantietypes met paklijsten en tijdlijnen.
 *
 * Elk punt kan een `when` hebben (alleen tonen als...) en een `qty` (hoeveel, berekend uit de instellingen).
 * `shop` is de zoekterm voor de bol- en Amazon-knoppen; laat weg als kopen niet logisch is.
 */

export type Transport = "auto" | "vliegtuig";

export interface Settings {
  adults: number;
  kids: number;
  nights: number;
  dog: boolean;
  transport: Transport;
}

export interface Item {
  id: string;
  name: string;
  qty?: (s: Settings) => string;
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

/* ---------- hulpjes voor hoeveelheden ---------- */

export const persons = (s: Settings) => s.adults + s.kids;
/** Dagen kleding: na een week ga je meestal wassen. */
export const clothesDays = (s: Settings) => Math.min(s.nights + 1, 7);

const perPerson = (n = 1) => (s: Settings) => {
  const total = n * persons(s);
  return n === 1 ? `${total}×` : `${n} p.p. (${total} totaal)`;
};
const perDay = (s: Settings) => `${clothesDays(s)} p.p. (${clothesDays(s) * persons(s)} totaal)`;
const perDayHalf = (s: Settings) => {
  const n = Math.max(1, Math.ceil(clothesDays(s) / 2));
  return `${n} p.p. (${n * persons(s)} totaal)`;
};

const car = (s: Settings) => s.transport === "auto";
const plane = (s: Settings) => s.transport === "vliegtuig";
const withKids = (s: Settings) => s.kids > 0;

/* ---------- onderdelen die bij elke vakantie horen ---------- */

const documents: Category = {
  id: "documenten",
  title: "Documenten en geld",
  emoji: "🛂",
  items: [
    { id: "paspoort", name: "Paspoort of ID-kaart", qty: perPerson() },
    { id: "zorgpas", name: "Zorgpas (EHIC) en reisverzekeringspas", qty: perPerson() },
    { id: "boeking", name: "Boekingsbevestiging (geprint of op je telefoon)" },
    { id: "pinpas", name: "Pinpas en creditcard" },
    { id: "contant", name: "Wat contant geld" },
    { id: "rijbewijs", name: "Rijbewijs", when: car },
    { id: "kenteken", name: "Kentekenbewijs en groene kaart", when: car },
    { id: "boardingpass", name: "Boardingpasses", when: plane },
    { id: "toestemming", name: "Toestemmingsformulier als één ouder alleen reist met kinderen", when: withKids },
  ],
};

const toiletries: Category = {
  id: "toilettas",
  title: "Toilettas",
  emoji: "🧴",
  items: [
    { id: "tandenborstel", name: "Tandenborstels en tandpasta", qty: perPerson() },
    { id: "douche", name: "Douchegel en shampoo (reisformaat)", shop: "reisflesjes set" },
    { id: "deo", name: "Deodorant" },
    { id: "haarborstel", name: "Haarborstel en elastiekjes" },
    { id: "scheer", name: "Scheerspullen" },
    { id: "lenzen", name: "Lenzen, vloeistof of bril" },
    { id: "toilettas-tas", name: "Toilettas om alles in te doen", shop: "toilettas ophangbaar" },
  ],
};

const pharmacy = (extra: Item[] = []): Category => ({
  id: "apotheek",
  title: "Apotheek",
  emoji: "🩹",
  items: [
    { id: "medicijnen", name: "Eigen medicijnen (genoeg voor de hele reis)" },
    { id: "pijnstillers", name: "Paracetamol" },
    { id: "pleisters", name: "Pleisters en EHBO-setje", shop: "ehbo set reis" },
    { id: "muggen", name: "Muggenspray", shop: "muggenspray deet" },
    { id: "reisziekte", name: "Tabletten tegen wagenziekte", when: withKids },
    { id: "kinderparacetamol", name: "Kinderparacetamol en thermometer", when: withKids },
    ...extra,
  ],
});

const electronics: Category = {
  id: "elektronica",
  title: "Elektronica",
  emoji: "🔌",
  items: [
    { id: "telefoon", name: "Telefoon en opladers" },
    { id: "powerbank", name: "Powerbank", shop: "powerbank 20000mah" },
    { id: "koptelefoon", name: "Koptelefoon of oordopjes" },
    { id: "autolader", name: "Autolader en telefoonhouder", when: car, shop: "telefoonhouder auto" },
    { id: "wereldstekker", name: "Wereldstekker (buiten Europa of naar het VK)", shop: "wereldstekker" },
    { id: "ebook", name: "E-reader of boek" },
  ],
};

const kidsCat: Category = {
  id: "kinderen",
  title: "Kinderen",
  emoji: "🧸",
  when: withKids,
  items: [
    { id: "knuffel", name: "Knuffel en slaapspulletjes", qty: (s) => `${s.kids}×` },
    { id: "tablet", name: "Tablet met gedownloade films", shop: "kindertablet hoes" },
    { id: "spelletjes", name: "Reisspelletjes en kleurboek", shop: "reisspelletjes kinderen" },
    { id: "snacks-kids", name: "Tussendoortjes en drinkbekers" },
    { id: "luiers", name: "Luiers en doekjes (als nodig)" },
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
    { id: "hondenvoer", name: "Voer voor de hele reis", qty: (s) => `${s.nights + 1} dagen` },
    { id: "bakken", name: "Voer- en drinkbak (opvouwbaar)", shop: "opvouwbare drinkbak hond" },
    { id: "riem", name: "Riem, halsband met adreslabel" },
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
    { id: "hesjes", name: "Veiligheidshesjes (in veel landen verplicht)", qty: perPerson(), shop: "veiligheidshesjes set" },
    { id: "lampjes", name: "Reservelampjes", shop: "reservelampen set auto" },
    { id: "verbanddoos", name: "Verbanddoos voor in de auto", shop: "verbanddoos auto" },
    { id: "vignet", name: "Vignet of tolbadge (afhankelijk van het land)" },
    { id: "milieusticker", name: "Milieusticker (bv. Crit'Air in Frankrijk)" },
    { id: "zonneschermpjes", name: "Zonneschermpjes voor de ramen", when: withKids, shop: "zonnescherm auto kinderen" },
    ...extra,
  ],
});

const baseTimeline = (extra: Partial<Record<string, Item[]>> = {}): Phase[] => [
  {
    id: "8w",
    title: "8 weken van tevoren",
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
    tasks: [
      { id: "t-dierenarts", name: "Naar de dierenarts: dierenpaspoort, rabiës en tekenmiddel", when: (s) => s.dog },
      { id: "t-vignet", name: "Vignet of tol voor de route regelen", when: car },
      { id: "t-auto", name: "Auto laten nakijken (banden, olie, lampen)", when: car },
      { id: "t-stoel", name: "Stoelen reserveren of extra bagage bijboeken", when: plane },
      { id: "t-vervoer", name: "Vervoer naar het vliegveld of parkeren regelen", when: plane },
      ...(extra["4w"] ?? []),
    ],
  },
  {
    id: "1w",
    title: "1 week van tevoren",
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

const carryOn: Category = {
  id: "handbagage",
  title: "Handbagage",
  emoji: "🎒",
  when: plane,
  items: [
    { id: "vloeistoffen", name: "Doorzichtig zakje voor vloeistoffen (max. 100 ml per flesje)", shop: "vloeistoffenzakje handbagage" },
    { id: "nekkussen", name: "Nekkussen", shop: "nekkussen reizen" },
    { id: "waterfles", name: "Lege waterfles (na de controle vullen)", shop: "opvouwbare waterfles" },
    { id: "vest", name: "Vest of trui voor in het vliegtuig" },
    { id: "pen", name: "Pen voor formulieren" },
    { id: "kofferlabel", name: "Kofferlabels en slotjes", shop: "kofferslot tsa" },
  ],
};

/* ---------- de drie vakantietypes ---------- */

export const TRIPS: TripType[] = [
  {
    slug: "kamperen",
    name: "Kamperen",
    emoji: "⛺",
    short: "Met de tent naar de camping",
    intro: "Van haringen tot koelbox: alles voor een fijne kampeervakantie met de tent, aangepast aan jullie gezelschap.",
    defaults: { adults: 2, kids: 2, nights: 10, dog: false, transport: "auto" },
    categories: [
      documents,
      {
        id: "tent",
        title: "Tent en slapen",
        emoji: "⛺",
        items: [
          { id: "tent", name: "Tent", qty: (s) => (persons(s) > 4 ? "familietent of 2 tenten" : `${persons(s)}-persoons`), shop: "tent" },
          { id: "haringen", name: "Extra haringen en een rubberen hamer", shop: "haringen tent set" },
          { id: "grondzeil", name: "Grondzeil", shop: "grondzeil tent" },
          { id: "slaapzak", name: "Slaapzakken", qty: perPerson(), shop: "slaapzak" },
          { id: "matje", name: "Luchtbedden of zelfopblazende matjes", qty: perPerson(), shop: "zelfopblazende matras" },
          { id: "pomp", name: "Pomp voor de luchtbedden", shop: "elektrische luchtpomp" },
          { id: "kussen", name: "Kussens", qty: perPerson(), shop: "opblaasbaar kussen kamperen" },
          { id: "stoelen", name: "Campingstoelen", qty: perPerson(), shop: "campingstoel" },
          { id: "tafel", name: "Campingtafel", shop: "campingtafel opvouwbaar" },
          { id: "lamp", name: "Lantaarn en hoofdlampjes", shop: "campinglamp oplaadbaar" },
          { id: "kabel", name: "Kabelhaspel met CEE-stekker en verloopstekker", shop: "cee kabelhaspel camping" },
          { id: "waslijn", name: "Waslijn en knijpers" },
          { id: "zeil", name: "Luifel of schaduwdoek", shop: "schaduwdoek camping" },
        ],
      },
      {
        id: "keuken",
        title: "Kampeerkeuken",
        emoji: "🍳",
        items: [
          { id: "kooktoestel", name: "Kooktoestel en gasfles", shop: "kampeer kooktoestel" },
          { id: "pannen", name: "Pannenset en koekenpan", shop: "kampeer pannenset" },
          { id: "servies", name: "Borden, bekers en bestek", qty: perPerson(), shop: "kampeerservies set" },
          { id: "koelbox", name: "Koelbox en koelelementen", shop: "elektrische koelbox" },
          { id: "afwas", name: "Afwasteil, afwasmiddel, borstel en theedoeken", shop: "opvouwbare afwasteil" },
          { id: "snijplank", name: "Snijplank, mes, blikopener en schaar" },
          { id: "aansteker", name: "Aansteker of lucifers" },
          { id: "jerrycan", name: "Waterjerrycan", shop: "water jerrycan kraan" },
          { id: "vuilniszakken", name: "Vuilniszakken" },
          { id: "boodschappen", name: "Basisvoorraad: koffie, thee, olie, zout en peper" },
        ],
      },
      {
        id: "kleding",
        title: "Kleding",
        emoji: "👕",
        items: [
          { id: "ondergoed", name: "Ondergoed", qty: perDay },
          { id: "sokken", name: "Sokken", qty: perDay },
          { id: "tshirts", name: "T-shirts", qty: perDay },
          { id: "korte-broek", name: "Korte broeken", qty: perDayHalf },
          { id: "lange-broek", name: "Lange broek", qty: perPerson(2) },
          { id: "trui", name: "Trui of fleece voor de avond", qty: perPerson() },
          { id: "regenjas", name: "Regenjas", qty: perPerson(), shop: "regenjas" },
          { id: "zwemkleding", name: "Zwemkleding", qty: perPerson() },
          { id: "pyjama", name: "Pyjama", qty: perPerson() },
          { id: "slippers", name: "Slippers voor de douche", qty: perPerson() },
          { id: "schoenen", name: "Wandelschoenen of sneakers", qty: perPerson() },
          { id: "pet", name: "Pet of zonnehoed", qty: perPerson() },
        ],
      },
      { ...toiletries, items: [...toiletries.items, { id: "handdoeken", name: "Microvezel handdoeken", qty: perPerson(), shop: "microvezel handdoek" }, { id: "toiletrol", name: "Toiletpapier voor op de camping" }] },
      pharmacy([
        { id: "zonnebrand", name: "Zonnebrand en aftersun", shop: "zonnebrand factor 30" },
        { id: "tekenpincet", name: "Tekenpincet", shop: "tekenpincet" },
      ]),
      electronics,
      kidsCat,
      dogCat,
      carCat(),
    ],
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
    slug: "wintersport",
    name: "Wintersport",
    emoji: "⛷️",
    short: "Skiën of snowboarden in de sneeuw",
    intro: "Thermo, skibril en sneeuwkettingen: alles voor een zorgeloze week in de sneeuw, aangepast aan jullie gezelschap.",
    defaults: { adults: 2, kids: 2, nights: 7, dog: false, transport: "auto" },
    categories: [
      documents,
      {
        id: "skispullen",
        title: "Ski en snowboard",
        emoji: "🎿",
        items: [
          { id: "ski", name: "Ski's of snowboard (of ter plekke huren)", shop: "skitas" },
          { id: "skischoenen", name: "Skischoenen", qty: perPerson(), shop: "skischoentas" },
          { id: "helm", name: "Skihelm", qty: perPerson(), shop: "skihelm" },
          { id: "skibril", name: "Skibril", qty: perPerson(), shop: "skibril" },
          { id: "zonnebril", name: "Zonnebril", qty: perPerson() },
          { id: "rugzak", name: "Kleine rugzak voor op de piste", shop: "ski rugzak" },
          { id: "skipas-houder", name: "Skipashouder", qty: perPerson(), shop: "skipashouder" },
        ],
      },
      {
        id: "kleding",
        title: "Kleding",
        emoji: "🧥",
        items: [
          { id: "skijas", name: "Skijas", qty: perPerson(), shop: "skijas" },
          { id: "skibroek", name: "Skibroek", qty: perPerson(), shop: "skibroek" },
          { id: "thermo", name: "Thermo-ondergoed (shirt en broek)", qty: (s) => `2 sets p.p. (${2 * persons(s)} totaal)`, shop: "thermo ondergoed set" },
          { id: "skisokken", name: "Skisokken", qty: perDayHalf, shop: "skisokken" },
          { id: "fleece", name: "Fleece of midlayer", qty: perPerson(), shop: "fleece vest" },
          { id: "handschoenen", name: "Skihandschoenen (en een reservepaar)", qty: perPerson(2), shop: "skihandschoenen" },
          { id: "muts", name: "Muts en nekwarmer (buff)", qty: perPerson(), shop: "buff nekwarmer" },
          { id: "snowboots", name: "Snowboots", qty: perPerson(), shop: "snowboots" },
          { id: "ondergoed", name: "Ondergoed en gewone sokken", qty: perDay },
          { id: "apres", name: "Kleding voor après-ski en 's avonds", qty: perDayHalf },
          { id: "pyjama", name: "Pyjama", qty: perPerson() },
          { id: "zwemkleding", name: "Zwemkleding (voor zwembad of sauna)", qty: perPerson() },
        ],
      },
      toiletries,
      pharmacy([
        { id: "zonnebrand", name: "Zonnebrand factor 30+ (de zon is fel op de berg)", shop: "zonnebrand factor 50 gezicht" },
        { id: "lippen", name: "Lippenbalsem met SPF", qty: perPerson(), shop: "lippenbalsem spf" },
        { id: "blaren", name: "Blarenpleisters", shop: "blarenpleisters" },
        { id: "spierbalsem", name: "Spierbalsem of tijgerbalsem" },
      ]),
      { ...electronics, items: [...electronics.items, { id: "handwarmers", name: "Handwarmers", shop: "handwarmers" }] },
      kidsCat,
      dogCat,
      carCat([
        { id: "sneeuwkettingen", name: "Sneeuwkettingen (op veel bergwegen verplicht)", shop: "sneeuwkettingen" },
        { id: "ijskrabber", name: "IJskrabber en handveger", shop: "ijskrabber" },
        { id: "antivries", name: "Antivries ruitenvloeistof", shop: "ruitensproeiervloeistof winter" },
        { id: "dakkoffer", name: "Dakkoffer of skidrager", shop: "skidrager auto" },
      ]),
    ],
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
    slug: "strandvakantie",
    name: "Strandvakantie",
    emoji: "🏖️",
    short: "Zon, zee en strand",
    intro: "Van zonnebrand tot snorkelset: alles voor een heerlijke strandvakantie, met de auto of het vliegtuig.",
    defaults: { adults: 2, kids: 2, nights: 10, dog: false, transport: "vliegtuig" },
    categories: [
      documents,
      carryOn,
      {
        id: "strand",
        title: "Strand",
        emoji: "🏖️",
        items: [
          { id: "strandlaken", name: "Strandlakens", qty: perPerson(), shop: "strandlaken" },
          { id: "strandtas", name: "Strandtas", shop: "strandtas" },
          { id: "parasol", name: "Parasol of strandtent", when: car, shop: "strandtent uv" },
          { id: "zonnebril", name: "Zonnebril", qty: perPerson() },
          { id: "hoed", name: "Zonnehoed of pet", qty: perPerson() },
          { id: "waterschoenen", name: "Waterschoenen", qty: perPerson(), shop: "waterschoenen" },
          { id: "snorkel", name: "Snorkelset", shop: "snorkelset" },
          { id: "telefoonhoes", name: "Waterdichte telefoonhoes", shop: "waterdichte telefoonhoes" },
          { id: "strandspeelgoed", name: "Emmer, schepjes en strandspeelgoed", when: withKids, shop: "strandspeelgoed set" },
          { id: "zwembandjes", name: "Zwembandjes of zwemvest", when: withKids, shop: "zwemvest kinderen" },
          { id: "uv-shirt", name: "UV-zwemshirts", when: withKids, qty: (s) => `${s.kids}×`, shop: "uv zwemshirt kind" },
          { id: "koeltas", name: "Koeltasje voor drinken", shop: "koeltas" },
        ],
      },
      {
        id: "kleding",
        title: "Kleding",
        emoji: "👗",
        items: [
          { id: "zwemkleding", name: "Zwemkleding", qty: perPerson(2) },
          { id: "ondergoed", name: "Ondergoed", qty: perDay },
          { id: "tshirts", name: "T-shirts en tops", qty: perDay },
          { id: "korte-broek", name: "Korte broeken en rokjes", qty: perDayHalf },
          { id: "avond", name: "Iets nettere kleding voor 's avonds", qty: perPerson(2) },
          { id: "vest", name: "Dun vest voor de avond", qty: perPerson() },
          { id: "pyjama", name: "Pyjama", qty: perPerson() },
          { id: "slippers", name: "Slippers", qty: perPerson() },
          { id: "sandalen", name: "Sandalen of sneakers", qty: perPerson() },
        ],
      },
      toiletries,
      pharmacy([
        { id: "zonnebrand", name: "Zonnebrand (factor 30 of hoger)", shop: "zonnebrand factor 50" },
        { id: "aftersun", name: "Aftersun", shop: "aftersun" },
        { id: "diarree", name: "Middel tegen diarree en ORS" },
      ]),
      electronics,
      kidsCat,
      dogCat,
      carCat(),
    ],
    timeline: baseTimeline({
      "8w": [{ id: "t-boeken", name: "Bestemming kiezen en hotel of appartement boeken" }],
      "4w": [{ id: "t-uitstapjes", name: "Uitstapjes en restaurants alvast uitzoeken" }],
      "1w": [{ id: "t-zonnebrand", name: "Zonnebrand en aftersun kopen (thuis vaak goedkoper)" }],
    }),
  },
];

export const tripBySlug = (slug: string) => TRIPS.find((t) => t.slug === slug) ?? null;

/** Alleen de categorieën en punten die bij deze instellingen horen. */
export function visibleCategories(trip: TripType, s: Settings) {
  return trip.categories
    .filter((c) => !c.when || c.when(s))
    .map((c) => ({ ...c, items: c.items.filter((i) => !i.when || i.when(s)) }))
    .filter((c) => c.items.length > 0);
}

export function visibleTimeline(trip: TripType, s: Settings) {
  return trip.timeline
    .map((p) => ({ ...p, tasks: p.tasks.filter((t) => !t.when || t.when(s)) }))
    .filter((p) => p.tasks.length > 0);
}

/** Alle punten die je kunt afvinken (paklijst + tijdlijn), voor de voortgang. */
export function allCheckIds(trip: TripType, s: Settings): string[] {
  const items = visibleCategories(trip, s).flatMap((c) => c.items.map((i) => `${c.id}:${i.id}`));
  const tasks = visibleTimeline(trip, s).flatMap((p) => p.tasks.map((t) => `${p.id}:${t.id}`));
  return [...items, ...tasks];
}

/** Instellingen binnen redelijke grenzen houden. */
export function cleanSettings(raw: Partial<Settings> | undefined, fallback: Settings): Settings {
  const num = (v: unknown, min: number, max: number, d: number) => {
    const n = typeof v === "number" && Number.isFinite(v) ? Math.round(v) : d;
    return Math.min(max, Math.max(min, n));
  };
  return {
    adults: num(raw?.adults, 1, 12, fallback.adults),
    kids: num(raw?.kids, 0, 10, fallback.kids),
    nights: num(raw?.nights, 1, 60, fallback.nights),
    dog: typeof raw?.dog === "boolean" ? raw.dog : fallback.dog,
    transport: raw?.transport === "auto" || raw?.transport === "vliegtuig" ? raw.transport : fallback.transport,
  };
}
