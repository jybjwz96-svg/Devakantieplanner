import type { ImageKey } from "./images";

/**
 * De vakantiewinkel: redactionele lijstjes met handige spullen.
 * Geen verzonnen prijzen of reviews: elk idee linkt naar de zoekresultaten bij bol en Amazon (partnerlinks).
 */
export interface ShopItem {
  name: string;
  why: string;
  label?: string;
  /** Zoekterm bij bol / Amazon */
  q: string;
}

export interface ShopSection {
  id: string;
  title: string;
  /** Kort label voor de knoppen bovenaan de pagina */
  nav?: string;
  intro: string;
  items: ShopItem[];
}

export interface ShopCategory {
  slug: string;
  title: string;
  short: string;
  intro: string;
  image: ImageKey;
  /** Bij welke vakantietypes deze categorie het meest past */
  types: string[];
  sections: ShopSection[];
}

export const SHOP: ShopCategory[] = [
  {
    slug: "onderweg",
    title: "Handig voor onderweg",
    short: "Auto-accessoires, koelboxen en rust op de achterbank",
    intro: "De reis is het begin van de vakantie. Met deze spullen blijft het onderweg ontspannen, ook als de file langer is dan gepland.",
    image: "onderweg",
    types: ["roadtrip", "kamperen", "camper", "gezinsvakantie", "wintersport"],
    sections: [
      {
        id: "lange-autorit-met-kinderen",
        title: "Dit maakt een lange autorit met kinderen een stuk leuker",
        intro: "Minder 'zijn we er al?' en meer rust in de auto. Deze dingen helpen echt.",
        items: [
          { name: "Tablethouder voor de hoofdsteun", why: "Film kijken zonder dat de tablet steeds op schoot valt.", label: "Favoriet", q: "tablethouder hoofdsteun auto" },
          { name: "Kinderkoptelefoon met volumebegrenzer", why: "Ieder z'n eigen film, en de oren blijven beschermd.", q: "kinderkoptelefoon volumebegrenzer" },
          { name: "Zonneschermpjes voor de zijramen", why: "Geen zon in de ogen tijdens het middagslaapje.", q: "zonnescherm auto kinderen" },
          { name: "Organizer voor de rugleuning", why: "Drinkbekers, boekjes en doekjes binnen handbereik.", q: "+organizer auto rugleuning !tissue !zakdoek" },
          { name: "Snackbox met vakjes", why: "Afwisseling in kleine porties, zonder kruimels door de hele auto.", q: "snackbox kinderen vakjes" },
          { name: "Magnetische reisspelletjes", why: "Geen losse stukjes die onder de stoel verdwijnen.", label: "Slim", q: "magnetisch reisspel" },
          { name: "Acupressuurbandjes tegen wagenziekte", why: "Een simpel hulpmiddel dat veel ouders meenemen.", q: "acupressuur polsband wagenziekte" },
        ],
      },
      {
        id: "slim-in-de-auto",
        title: "Slim georganiseerd in de auto",
        intro: "Een goed ingepakte auto scheelt zoeken, stress en ruimte.",
        items: [
          { name: "Elektrische koelbox (12V)", why: "Koud drinken en verse lunch, de hele reis lang.", label: "Favoriet", q: "elektrische koelbox 12v" },
          { name: "Kofferbak-organizer", why: "Losse spullen blijven op hun plek, ook bij het remmen.", q: "kofferbak organizer" },
          { name: "Telefoonhouder voor het dashboard", why: "Navigatie in het zicht, handen aan het stuur.", q: "telefoonhouder auto" },
          { name: "Dubbele USB-C autolader", why: "Telefoons en tablets tegelijk opladen.", q: "usb c autolader dubbel" },
          { name: "Opvouwbare dakzak", why: "Extra ruimte op het dak voor een fractie van een dakkoffer, en thuis klein op te bergen.", q: "+dakzak waterdicht !speelgoed !hoes €90" },
          { name: "Afvalbakje voor in de auto", why: "Geen wikkels en klokhuizen meer in de portiervakken.", q: "+prullenbak auto !kliko !container !keuken !compost" },
        ],
      },
    ],
  },
  {
    slug: "camping",
    title: "Alles voor de camping",
    short: "Slapen, koken, stroom, regen en kinderen: alles voor de tent",
    intro: "Van de eerste haring tot de laatste kop koffie bij de tent: spullen die kamperen comfortabeler en gezelliger maken.",
    image: "camping",
    types: ["kamperen", "camper", "festival"],
    sections: [
      {
        id: "handige-spullen-kampeervakantie",
        nav: "Top 7",
        title: "7 handige spullen voor jouw volgende kampeervakantie",
        intro: "Klein in de auto, groot verschil op de camping.",
        items: [
          { name: "Oplaadbare campinglamp", why: "Licht in de tent en op tafel, vaak ook bruikbaar als powerbank.", label: "Favoriet", q: "lantaarn camping oplaadbaar !hoofdlamp !zaklamp !ventilator" },
          { name: "Zelfopblazend matje", why: "Veel beter slapen dan op een dun matje, zonder pomp.", q: "+zelfopblazend matje" },
          { name: "Opvouwbare afwasteil", why: "Neemt bijna geen ruimte in en is handig voor de afwas en de was.", q: "+afwasteil opvouwbaar" },
          { name: "Kabelhaspel met CEE-stekker", why: "Op de meeste Europese campings nodig voor stroom bij je plek.", q: "+cee kabel camping" },
          { name: "Inklapbare campingstoel", why: "Lekker zitten tijdens lange avonden bij de tent, en plat mee te nemen.", q: "+campingstoel inklapbaar !hoes !kinder !strandstoel !ligstoel !houten !tuinstoel !tafel €60" },
          { name: "Waterzak met kraantje", why: "Geen gesjouw naar de kraan voor elke pan water.", q: "waterzak met kraan camping" },
          { name: "Stevige haringen", why: "De standaard haringen buigen snel; deze houden de tent op z'n plek.", label: "Slim", q: "+haringen tent staal" },
        ],
      },
      {
        id: "beter-slapen-in-de-tent",
        nav: "Slapen",
        title: "Beter slapen in de tent",
        intro: "Goed geslapen is het halve kampeerplezier.",
        items: [
          { name: "Luchtbed met ingebouwde pomp", why: "In een paar minuten opgeblazen, zonder losse pomp.", label: "Favoriet", q: "luchtbed ingebouwde pomp" },
          { name: "Veldbed", why: "Van de koude grond af, en je hebt er ruimte onder voor je tas.", q: "veldbed camping" },
          { name: "Zomerslaapzak", why: "Licht en klein ingepakt; voor de meeste zomernachten warm genoeg.", q: "+slaapzak zomer volwassenen !baby !kinder !tog" },
          { name: "Opblaasbaar kussen", why: "Neemt bijna geen ruimte in, slaapt veel fijner dan een opgerolde trui.", q: "opblaasbaar kussen camping" },
          { name: "Grondzeil", why: "Beschermt de tentbodem en houdt vocht van onderen tegen.", q: "+grondzeil tent !personen !persoons" },
        ],
      },
      {
        id: "koken-op-de-camping",
        nav: "Koken",
        title: "Koken op de camping",
        intro: "Lekker eten bij de tent, zonder gedoe.",
        items: [
          { name: "Campingkooktoestel", why: "Warm eten bij de tent. Met twee pitten maak je pasta en saus tegelijk.", q: "kooktoestel camping" },
          { name: "Elektrische koelbox (12V en 230V)", why: "In de auto én op de camping koud, zonder koelelementen te wisselen.", label: "Slim", q: "elektrische koelbox 12v 230v" },
          { name: "Stapelbare pannenset", why: "Alles past in elkaar en neemt weinig ruimte in.", q: "pannenset camping" },
          { name: "Opvouwbare campingtafel", why: "Stevig genoeg om op te koken en te eten, plat mee te nemen.", q: "campingtafel opvouwbaar" },
          { name: "Lange aansteker", why: "Veilig het gas aansteken, ook als het waait.", q: "lange aansteker" },
        ],
      },
      {
        id: "stroom-en-licht",
        nav: "Stroom en licht",
        title: "Stroom en licht",
        intro: "Telefoons opladen en zien waar je loopt, ook zonder stopcontact bij de tent.",
        items: [
          { name: "Hoofdlamp", why: "Handen vrij bij het afwassen of naar het toiletgebouw.", q: "hoofdlamp oplaadbaar" },
          { name: "Powerbank met zonnepaneel", why: "Laadt overdag op in de zon, 's avonds je telefoon vol.", q: "powerbank zonnepaneel" },
          { name: "Stekkerdoos voor buiten", why: "Spatwaterdicht, voor meerdere apparaten op één aansluiting.", q: "+stekkerdoos buiten spatwaterdicht" },
          { name: "Opvouwbaar zonnepaneel", why: "Voor wie langer zonder stroom staat of in de natuur kampeert.", q: "+zonnepaneel opvouwbaar !powerbank !aggregaat !generator !powerstation" },
        ],
      },
      {
        id: "als-het-regent",
        nav: "Regen",
        title: "Als het regent",
        intro: "Een bui hoort erbij. Hiermee blijft het gezellig.",
        items: [
          { name: "Tarp of schaduwdoek", why: "Droog zitten bij regen en schaduw bij zon.", label: "Favoriet", q: "+tarp camping !scheerlijn !touw !haken !houder" },
          { name: "Regenponcho", why: "Past over je rugzak en neemt bijna geen ruimte in.", q: "regenponcho" },
          { name: "Droogrek voor de camping", why: "Natte handdoeken en zwemkleding snel droog.", q: "+droogrek camping !afwas !afdruip" },
          { name: "Tentreparatieset", why: "Een scheurtje of kapotte stok snel gemaakt.", q: "tent reparatieset" },
        ],
      },
      {
        id: "kamperen-met-kinderen",
        nav: "Met kinderen",
        title: "Kamperen met kinderen",
        intro: "Zo wordt de camping voor de kinderen het mooiste avontuur.",
        items: [
          { name: "Kindercampingstoel", why: "Een eigen stoeltje bij het kampvuur.", q: "kinder campingstoel" },
          { name: "Zaklamp voor kinderen", why: "Zelf in het donker naar de tent of het toilet.", q: "+zaklamp kinderen !militair !tactisch !walkie" },
          { name: "Kinderslaapzak", why: "Past beter dan een grote slaapzak, dus lekker warm.", q: "kinderslaapzak" },
          { name: "Buitenspeelgoed", why: "Frisbee, badminton of jeu de boules: urenlang spelen op het veld.", q: "buitenspeelgoed set" },
        ],
      },
      {
        id: "fris-op-de-camping",
        nav: "Douchen en hygiëne",
        title: "Fris op de camping",
        intro: "Hygiëne zonder gedoe, ook als het toiletgebouw ver weg is.",
        items: [
          { name: "Solardouche", why: "Warm water door de zon, handig na het zwemmen.", q: "solar douche camping" },
          { name: "Ophangbare toilettas", why: "Alles bij de hand aan het haakje in de douche.", q: "toilettas ophangbaar" },
          { name: "Sneldrogende microvezelhanddoek", why: "Licht, klein en binnen een uur droog.", q: "+microvezel handdoek sneldrogend reis !golf !haar !krul" },
          { name: "Afvalbakhouder", why: "Geen zakken meer op de grond bij de tent.", q: "+afvalzakhouder camping" },
        ],
      },
      {
        id: "favoriete-campinggadgets",
        nav: "Gadgets",
        title: "Onze favoriete gadgets voor op de camping",
        intro: "Geen must, wel heel fijn om bij je te hebben.",
        items: [
          { name: "Lichtslinger op zonne-energie", why: "Sfeer bij de tent, zonder stopcontact.", q: "lichtslinger solar camping" },
          { name: "Hangmat", why: "Even ontspannen tussen twee bomen.", q: "+hangmat boombanden" },
          { name: "Draagbare, waterdichte speaker", why: "Muziek bij het ontbijt, ook als het spettert.", q: "waterdichte bluetooth speaker" },
          { name: "Percolator of reiskoffiezetter", why: "Echte koffie op het kooktoestel.", q: "percolator camping" },
          { name: "Multitool", why: "Mes, schroevendraaier en blikopener in één.", q: "+multitool !vuursteen !magnesium" },
        ],
      },
      {
        id: "wat-mag-niet-ontbreken-in-je-caravan",
        nav: "Caravan en camper",
        title: "Wat mag niet ontbreken in jouw caravan of camper?",
        intro: "De dingen die je pas mist als je ze nodig hebt.",
        items: [
          { name: "Oprijblokken", why: "Waterpas staan, ook op een schuine plek.", q: "+oprijblokken caravan" },
          { name: "Drinkwaterslang", why: "Speciaal voor drinkwater: geen plastic smaak.", q: "drinkwaterslang camper" },
          { name: "Toiletvloeistof", why: "Houdt het chemisch toilet fris.", q: "toiletvloeistof camper" },
          { name: "Gasdrukregelaar met controle", why: "Veilig koken en zien wanneer de fles bijna leeg is.", q: "+gasdrukregelaar caravan" },
          { name: "Luifelverlichting", why: "Gezellig licht onder de luifel.", q: "+luifelverlichting led !paracord !scheerlijn" },
        ],
      },
    ],
  },
  {
    slug: "comfort",
    title: "Maak je vakantie comfortabel",
    short: "Reiskussens, koffers en slimme reisaccessoires",
    intro: "Kleine spullen die het verschil maken tussen moe aankomen en uitgerust aan je vakantie beginnen.",
    image: "comfort",
    types: ["vliegvakantie", "stedentrip", "strandvakantie", "weekendje-weg", "roadtrip"],
    sections: [
      {
        id: "beter-slapen-onderweg",
        title: "Beter slapen onderweg",
        intro: "In het vliegtuig, de trein of op de achterbank.",
        items: [
          { name: "Nekkussen van traagschuim", why: "Houdt je hoofd stabiel, zodat je echt kunt slapen.", label: "Favoriet", q: "+nekkussen traagschuim !massage !stretcher" },
          { name: "Slaapmasker", why: "Donker, ook als het buiten nog licht is.", q: "slaapmasker" },
          { name: "Zachte oordopjes", why: "Minder motorgeluid en snurkende buren.", q: "oordopjes slapen" },
          { name: "Compacte reisdeken", why: "Vliegtuigen en treinen zijn vaak koud.", q: "reisdeken compact" },
        ],
      },
      {
        id: "slim-inpakken",
        title: "Slim inpakken",
        intro: "Meer in je koffer, en alles makkelijk terugvinden.",
        items: [
          { name: "Packing cubes", why: "Per persoon of per soort kleding een eigen zakje.", label: "Slim", q: "packing cubes" },
          { name: "Kofferweegschaal", why: "Geen verrassingen bij de incheckbalie.", q: "kofferweegschaal" },
          { name: "Ophangbare toilettas", why: "Overzichtelijk aan het haakje in elke badkamer.", q: "toilettas ophangbaar" },
          { name: "Wereldstekker met USB", why: "Overal opladen, ook buiten Europa.", q: "+wereldstekker usb" },
          { name: "TSA-kofferslot", why: "Je koffer op slot, en de douane kan hem toch openen.", q: "tsa kofferslot" },
          { name: "Lichtgewicht handbagagekoffer", why: "Past bij de meeste luchtvaartmaatschappijen in het bagagevak.", q: "handbagage koffer lichtgewicht" },
        ],
      },
    ],
  },
  {
    slug: "kinderen",
    title: "Vakantie met kinderen",
    short: "Reisspelletjes, waterspeelgoed en handige kinderspullen",
    intro: "Met kinderen op reis vraagt om een beetje extra voorbereiding. Deze spullen maken het voor iedereen makkelijker en leuker.",
    image: "kinderen",
    types: ["gezinsvakantie", "kamperen", "strandvakantie", "camper"],
    sections: [
      {
        id: "spelletjes-voor-onderweg",
        title: "Spelletjes voor onderweg en op de camping",
        intro: "Voor in de auto, op het terras of als het een keer regent.",
        items: [
          { name: "Magnetische reisspellen", why: "Dammen, ganzenbord en meer, zonder rondvliegende stukjes.", label: "Voor kinderen", q: "magnetisch reisspel kinderen" },
          { name: "Kleurboek met waterstift", why: "Kleuren zonder vlekken: het water droogt weer op.", q: "waterkleurboek" },
          { name: "Stickerboek", why: "Urenlang zoet, en het past in elke tas.", q: "stickerboek kinderen" },
          { name: "Kaartspel voor het hele gezin", why: "Samen spelen op de camping of in het vakantiehuis.", q: "kaartspel familie" },
          { name: "Verrekijker voor kinderen", why: "Op ontdekkingstocht in de natuur.", q: "+verrekijker kinderen" },
        ],
      },
      {
        id: "handig-met-kleintjes",
        title: "Handig met kleintjes",
        intro: "Voor baby's en peuters op reis.",
        items: [
          { name: "Reisbedje", why: "Een vertrouwd bedje, waar je ook slaapt.", q: "+reisbedje !vliegtuig !voetensteun" },
          { name: "Opvouwbare stoelverhoger", why: "Aan tafel mee-eten, overal.", q: "stoelverhoger reis" },
          { name: "UV-strandtentje voor baby's", why: "Schaduw op het strand of in de tuin.", q: "uv tent baby strand" },
          { name: "Reispotje", why: "Voor de momenten dat er geen wc in de buurt is.", q: "+reispotje kind !cosmetica !make-up !lege" },
          { name: "Zwemvest voor peuters", why: "Extra veiligheid bij het water.", label: "Veilig", q: "zwemvest peuter" },
        ],
      },
    ],
  },
  {
    slug: "strand",
    title: "Zon, zee en strand",
    short: "Strandartikelen, waterpret en zonnebescherming",
    intro: "Alles voor een zorgeloze dag aan het water, voor groot en klein.",
    image: "strand",
    types: ["strandvakantie", "vliegvakantie", "gezinsvakantie", "kamperen"],
    sections: [
      {
        id: "een-dag-aan-het-strand",
        title: "Een dag aan het strand",
        intro: "Comfortabel liggen, koel drinken en schaduw wanneer je wilt.",
        items: [
          { name: "Strandtent met UV-bescherming", why: "Schaduw en een eigen plekje, snel opgezet.", label: "Favoriet", q: "+strandtent uv !hoofdtent !baby" },
          { name: "Groot strandlaken", why: "Genoeg ruimte om lekker uit te liggen.", q: "+strandlaken groot" },
          { name: "Koeltas", why: "Drinken en fruit blijven koel tot het eind van de middag.", q: "+koeltas !diabetes !insuline !moedermelk !medicijn" },
          { name: "Waterdichte telefoonhoes", why: "Foto's maken in het water zonder zorgen.", q: "waterdichte telefoonhoes" },
          { name: "Lage strandstoel", why: "Comfortabel zitten in het zand.", q: "strandstoel laag" },
          { name: "Windscherm", why: "Lekker uit de wind op het Noordzeestrand.", q: "windscherm strand" },
        ],
      },
      {
        id: "waterpret",
        title: "Waterpret",
        intro: "Voor in de zee, het meer of het zwembad.",
        items: [
          { name: "Snorkelset", why: "Ontdek wat er onder water gebeurt.", q: "snorkelset" },
          { name: "Waterschoenen", why: "Geen pijn aan stenen, schelpen of hete tegels.", q: "waterschoenen" },
          { name: "Zwembandjes", why: "Extra drijfvermogen voor kleine zwemmers.", label: "Voor kinderen", q: "zwembandjes" },
          { name: "Waterpistolen", why: "Gegarandeerd plezier op warme dagen.", q: "waterpistool" },
          { name: "Emmer- en schepset", why: "Zandkastelen bouwen, de klassieker.", q: "strandspeelgoed emmer schep" },
        ],
      },
      {
        id: "zonnebescherming",
        title: "Goed beschermd in de zon",
        intro: "Genieten van de zon, zonder verbranding.",
        items: [
          { name: "Zonnebrand factor 50 voor kinderen", why: "Hoge bescherming voor de gevoelige kinderhuid.", label: "Voor kinderen", q: "zonnebrand kinderen factor 50" },
          { name: "UV-zwemshirt", why: "Beschermt de schouders, ook in het water.", q: "uv zwemshirt" },
          { name: "Zonnehoed", why: "Schaduw voor hoofd en nek.", q: "zonnehoed" },
          { name: "Aftersun", why: "Verkoelend na een lange dag in de zon.", q: "aftersun" },
          { name: "Gepolariseerde zonnebril", why: "Minder schittering van water en zand.", q: "+zonnebril gepolariseerd !nachtbril !clip" },
        ],
      },
    ],
  },
];

export const shopBySlug = (slug: string) => SHOP.find((c) => c.slug === slug) ?? null;
export const shopForType = (type: string) => SHOP.filter((c) => c.types.includes(type));
