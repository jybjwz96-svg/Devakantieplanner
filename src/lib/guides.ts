import type { ImageKey } from "./images";
import type { ShopItem } from "./shop";

/**
 * Gidsen: uitgebreide, praktische artikelen. Bedoeld om echt te helpen (en daardoor goed gevonden te worden).
 * Geen prijzen, merken of regels die snel veranderen: wat per maatschappij of camping verschilt, zeggen we er eerlijk bij.
 */
export interface GuideSection {
  h: string;
  p?: string[];
  list?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  /** Korte omschrijving voor Google en de kaartjes (max. ~155 tekens) */
  description: string;
  /** Bij welk vakantietype de gids hoort (paklijst en "plan je vakantie") */
  type: string;
  image: ImageKey;
  /** Datum van de laatste inhoudelijke update (jjjj-mm-dd) */
  updated: string;
  minutes: number;
  intro: string;
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  /** Winkelcategorieën die erbij passen */
  shop: string[];
  /** Spullen uit deze gids, met echte producten van bol (zelfde zoektaal als de winkel) */
  gear?: ShopItem[];
  /** Hoort bij één bestemming (slug uit destinations.ts): staat dan bovenaan op die pagina */
  country?: string;
}

export const GUIDES: Guide[] = [
  {
    slug: "eerste-keer-kamperen",
    title: "Voor het eerst kamperen: alles wat je moet weten",
    description: "Voor het eerst op de camping? Zo kies je een tent en een plek, wat je echt nodig hebt en hoe je de eerste nacht goed slaapt.",
    type: "kamperen",
    image: "kamperen",
    updated: "2026-12-15",
    minutes: 7,
    intro:
      "Kamperen voelt voor veel mensen als een flinke stap: waar begin je, wat heb je nodig en wat als het regent? Het goede nieuws: met een goede voorbereiding is je eerste kampeervakantie vooral heel ontspannen. In deze gids lees je wat je vooraf regelt, wat je echt mee moet nemen en welke beginnersfouten je makkelijk voorkomt.",
    sections: [
      {
        h: "Begin klein: een weekend dichtbij",
        p: [
          "Ga niet meteen drie weken naar Zuid-Frankrijk. Een lang weekend op een camping in Nederland of net over de grens is de beste oefening. Je ontdekt wat je mist en wat overbodig is, en je bent snel thuis als het tegenvalt.",
          "Kies voor de eerste keer een camping met goede voorzieningen: schone sanitaire gebouwen, een winkeltje en stroom bij de plek. Dat maakt het een stuk makkelijker.",
        ],
      },
      {
        h: "De juiste tent kiezen",
        p: ["Een tent is de grootste aankoop. Let vooral op:"],
        list: [
          "Ruimte: neem een tent voor één of twee personen meer dan je bent. Een 'vierpersoonstent' is vaak krap voor vier mensen met bagage.",
          "Opzetten: een tunneltent of een tent met voorgevormde stokken staat snel. Oefen het opzetten één keer in de tuin of het park.",
          "Waterdichtheid: kijk naar de waterkolom van het buitendoek. Hoe hoger, hoe beter bestand tegen langdurige regen.",
          "Stahoogte en een voortent: fijn als je meerdere dagen op dezelfde plek staat.",
        ],
      },
      {
        h: "Een goede plek op de camping",
        list: [
          "Niet in een kuil of onderaan een helling: daar loopt regenwater naartoe.",
          "Let op de zon: schaduw in de middag is in de zomer goud waard.",
          "Niet te dicht bij het sanitair (loop en licht), maar ook niet te ver weg met kleine kinderen.",
          "Kijk omhoog: zet je tent niet onder dode takken.",
        ],
      },
      {
        h: "Goed slapen is het allerbelangrijkste",
        p: [
          "De meeste beginners slapen de eerste nacht slecht, en bijna altijd door kou van onderen of een te dun matje. De grond onttrekt veel warmte. Een zelfopblazend matje, luchtbed of veldbed maakt het grootste verschil.",
          "Neem een slaapzak die past bij de nachttemperatuur en neem een eigen kussen mee. Oordopjes en een slaapmasker helpen tegen geluid en vroeg licht.",
        ],
      },
      {
        h: "Wat neem je mee?",
        p: [
          "Naast tent en slaapspullen draait kamperen om licht, koken en comfort: een lamp voor in de tent, een kooktoestel met pan, een koelbox, stoelen en een tafel. Op de meeste Europese campings heb je voor stroom een kabelhaspel met CEE-stekker nodig.",
          "Maak het jezelf makkelijk: in De Vakantieplanner krijg je een complete kampeerpaklijst die zich aanpast aan jullie gezelschap, per persoon af te vinken.",
        ],
      },
      {
        h: "De vijf bekendste beginnersfouten",
        list: [
          "De tent nooit eerder opgezet hebben.",
          "Te weinig haringen of te zachte haringen voor harde grond.",
          "Geen lamp bij de hand als het donker wordt.",
          "Een te dun matje of een te koude slaapzak.",
          "Alles los in de auto: met een paar kratten of tassen per onderwerp vind je alles terug.",
        ],
      },
    ],
    faq: [
      { q: "Wat is de beste maand om voor het eerst te kamperen?", a: "Eind mei, juni of begin september: de nachten zijn niet te koud, de campings zijn rustiger dan in de schoolvakantie en het is vaak minder heet dan in juli en augustus." },
      { q: "Moet ik een camping van tevoren boeken?", a: "In de schoolvakanties en op populaire plekken wel. Daarbuiten kun je vaak ook zonder reservering terecht, maar voor je eerste keer geeft een vaste plek rust." },
      { q: "Heb ik stroom nodig op de camping?", a: "Niet per se, maar het is wel makkelijk voor telefoons, een elektrische koelbox en licht. Kies je voor stroom, neem dan een kabelhaspel met CEE-stekker mee en rol die helemaal af." },
    ],
    shop: ["camping", "onderweg"],
    gear: [
      { name: "Opblaasbaar slaapmatje", why: "Isolatie van onderen is het geheim van een warme nacht.", q: "+slaapmat zelfopblazend !kussen" },
      { name: "Campinglamp", why: "Licht in de tent en aan tafel, oplaadbaar.", q: "lantaarn camping oplaadbaar !hoofdlamp !zaklamp !ventilator" },
      { name: "Inklapbare campingstoel", why: "Lekker zitten bij de tent, en plat mee te nemen.", q: "+campingstoel opvouwbaar armleuning !hoes !kinder !kruk !rugsteun !bamboe !ligstoel !tafel €60" },
      { name: "Extra haringen", why: "De meegeleverde haringen buigen vaak in harde grond.", q: "+haringen tent staal" },
    ],
  },
  {
    slug: "kamperen-met-kinderen",
    title: "Kamperen met kinderen: tips voor een ontspannen vakantie",
    description: "Kamperen met kinderen of een baby? Zo kies je de camping, slapen ze goed en blijft het ook bij regen leuk. Met handige spullen en een paklijst.",
    type: "kamperen",
    image: "gezinsvakantie",
    updated: "2026-12-15",
    minutes: 6,
    intro:
      "Voor kinderen is kamperen vaak het mooiste avontuur van het jaar: buiten spelen, nieuwe vriendjes en slapen in een tent. Voor ouders kan het spannend zijn. Met deze tips wordt het voor iedereen een fijne vakantie.",
    sections: [
      {
        h: "Kies een kindvriendelijke camping",
        list: [
          "Een speeltuin, zwembad of speelveld dichtbij de plek.",
          "Sanitair met een babyruimte of familiedouche.",
          "Een autovrij of rustig terrein, zodat kinderen zelf kunnen rondlopen.",
          "Niet te groot: op een kleinere camping vinden kinderen elkaar sneller en houd je beter overzicht.",
        ],
      },
      {
        h: "Slapen: houd het ritme vast",
        p: [
          "Kinderen slapen het best als het lijkt op thuis. Neem hun eigen knuffel en kussen mee en houd ongeveer dezelfde bedtijd aan. Een donkere binnentent en een klein nachtlampje helpen.",
          "Kinderen koelen 's nachts sneller af dan volwassenen. Een kinderslaapzak past beter dan een grote en blijft daardoor warmer. Een extra fleece voor de nacht is nooit overbodig.",
        ],
      },
      {
        h: "Veilig op de camping",
        list: [
          "Spreek een vast herkenningspunt af, zoals de receptie, voor als ze je kwijt zijn.",
          "Geef kleine kinderen een bandje met je telefoonnummer.",
          "Scheerlijnen zijn struikelgevaar: markeer ze met een lichtje of een stukje lint.",
          "Houd het kooktoestel en gasflessen buiten bereik.",
          "Een zaklampje per kind geeft zelfvertrouwen in het donker.",
        ],
      },
      {
        h: "Als het regent",
        p: [
          "Een tarp of luifel geeft een droge plek buiten de tent, en dat scheelt enorm. Neem een tas met regenspelletjes mee: kaartspellen, kleurboeken en een paar boekjes. Regenlaarzen en een regenpak maken van plassen springen een uitje.",
        ],
      },
      {
        h: "Laat kinderen meehelpen",
        p: [
          "Kinderen vinden het leuk om een eigen taak te hebben: haringen aangeven, water halen of de tafel dekken. Laat ze ook hun eigen lijstje inpakken. In De Vakantieplanner krijgt ieder kind een eigen paklijst om zelf af te vinken.",
        ],
      },
    ],
    faq: [
      { q: "Vanaf welke leeftijd kun je met een kind kamperen?", a: "Er is geen minimumleeftijd. Met een baby kan het prima, zolang je zorgt voor een warme, veilige slaapplek en een camping met goede voorzieningen. Veel ouders vinden kamperen vanaf ongeveer twee jaar het makkelijkst." },
      { q: "Hoe houd ik de tent 's nachts warm genoeg voor kinderen?", a: "Zorg vooral voor isolatie van onderen (matje of veldbed), een passende kinderslaapzak en een extra laag kleding. Een muts voor de nacht helpt op koude avonden." },
    ],
    shop: ["kinderen", "camping"],
    gear: [
      { name: "Kinderslaapzak", why: "Past beter dan een grote en blijft daardoor warmer.", q: "kinderslaapzak camping" },
      { name: "Hoofdlampje voor kinderen", why: "Zelf naar de wc in het donker geeft zelfvertrouwen.", q: "hoofdlamp kinderen" },
      { name: "Kinderkampeerstoeltje", why: "Een eigen stoel aan tafel en bij het kampvuur.", q: "campingstoel kinderen" },
      { name: "Reisspelletjes", why: "Voor regenmiddagen in de tent of onder de luifel.", q: "magnetisch reisspel" },
    ],
  },
  {
    slug: "kamperen-in-de-regen",
    title: "Kamperen in de regen: zo blijft het droog en gezellig",
    description: "Regen op de camping hoeft je vakantie niet te verpesten. Zo blijft je tent droog, voorkom je condens en houd je het gezellig.",
    type: "kamperen",
    image: "camping",
    updated: "2026-12-15",
    minutes: 5,
    intro: "Een paar buien horen bij kamperen. Met de juiste voorbereiding blijft je tent droog en wordt een regendag zelfs gezellig.",
    sections: [
      {
        h: "Vóór je vertrekt",
        list: [
          "Zet de tent thuis op en controleer naden en rits. Behandel het doek zo nodig met een impregneermiddel.",
          "Neem een grondzeil mee dat iets kleiner is dan de tentbodem, zodat er geen water tussen loopt.",
          "Pak regenkleding bovenin de auto, niet onderop.",
        ],
      },
      {
        h: "De tent goed neerzetten",
        list: [
          "Kies een iets hoger gelegen plek en nooit een kuil.",
          "Span het buitendoek strak: een slap doek raakt de binnentent en dan komt het vocht erdoor.",
          "Zet de ingang met de rug naar de wind.",
          "Gebruik stevige haringen: natte grond houdt minder goed vast.",
        ],
      },
      {
        h: "Condens voorkomen",
        p: [
          "Een natte tent van binnen komt vaak niet door lekkage maar door condens: warme, vochtige lucht slaat neer tegen het koude doek. Laat de ventilatieluiken altijd open, ook als het regent, en droog natte kleding niet in de binnentent.",
        ],
      },
      {
        h: "Gezellig houden",
        p: [
          "Met een tarp of luifel heb je een droge plek buiten om te koken en te zitten. Plan een uitje voor de regendagen: een museum, zwembad of de dichtstbijzijnde stad. Zet de ideeën alvast in je dagplanning, dan hoef je bij een bui niet te zoeken.",
        ],
      },
      {
        h: "Inpakken met een natte tent",
        p: [
          "Moet je in de regen vertrekken? Pak de tent los in een grote zak en zet hem thuis zo snel mogelijk op om te drogen. Een tent die nat in de zak blijft zitten, gaat binnen een paar dagen schimmelen.",
        ],
      },
    ],
    faq: [
      { q: "Waarom is mijn tent van binnen nat terwijl hij niet lekt?", a: "Dat is meestal condens. Zet de ventilatie open, span het buitendoek strak zodat het de binnentent niet raakt, en houd natte spullen uit de slaapruimte." },
      { q: "Hoe droog krijg ik natte kleding op de camping?", a: "Onder een luifel of tarp met wat wind erlangs, op een droogrek. Veel campings hebben ook een droger in het washuis." },
    ],
    shop: ["camping"],
    gear: [
      { name: "Tarp", why: "Een droge plek buiten de tent om te koken en te zitten.", q: "+tarp camping !scheerlijn !touw !haken !houder" },
      { name: "Regenponcho", why: "Snel aan en uit tussen tent en toiletgebouw.", q: "regenponcho" },
      { name: "Impregneerspray", why: "Houdt tentdoek en jassen langer waterdicht.", q: "+impregneerspray tent" },
      { name: "Waterdichte opbergzakken", why: "Kleding en slaapzakken blijven gegarandeerd droog.", q: "drybag set" },
    ],
  },
  {
    slug: "stroom-op-de-camping",
    title: "Stroom op de camping: CEE-stekker, kabelhaspel en veilig aansluiten",
    description: "Welke stekker heb je nodig op de camping, hoe lang moet je kabel zijn en hoeveel kun je aansluiten? Alles over stroom bij je kampeerplek.",
    type: "kamperen",
    image: "kamperen",
    updated: "2026-12-15",
    minutes: 5,
    intro: "Een stroomaansluiting bij je plek is fijn voor licht, een koelbox en het opladen van telefoons. Maar wat heb je precies nodig, en hoe sluit je alles veilig aan?",
    sections: [
      {
        h: "De blauwe CEE-stekker",
        p: [
          "Op de meeste campings in Europa zitten de stroompunten met een blauwe, ronde CEE-aansluiting met drie pinnen. Een gewone stekker past daar niet in. Je hebt dus een kabel nodig met aan de ene kant een CEE-stekker en aan de andere kant gewone stopcontacten, of een verloopstuk.",
          "Ga je naar een land of camping waar je het niet zeker weet? Vraag het van tevoren na bij de camping.",
        ],
      },
      {
        h: "Hoe lang moet de kabel zijn?",
        p: [
          "Het stroompunt staat niet altijd naast je tent. Een kabel van ongeveer 25 meter is in de praktijk een veilige keuze. Kies een kabel voor buitengebruik.",
          "Gebruik je een kabelhaspel? Rol hem altijd helemaal af. Een opgerolde kabel kan bij een hoger verbruik warm worden.",
        ],
      },
      {
        h: "Hoeveel kun je aansluiten?",
        p: [
          "Campings leveren een beperkt aantal ampère per plek. Wat dat is, verschilt per camping. Apparaten die warmte maken (waterkoker, föhn, elektrische kachel) gebruiken veel stroom. Gaan die tegelijk aan, dan slaat de zekering vaak door. Laders, licht en een koelbox zijn meestal geen probleem.",
        ],
      },
      {
        h: "Veilig aansluiten",
        list: [
          "Gebruik een stekkerdoos die tegen spatwater kan en zet hem niet in een plas.",
          "Leg de kabel zo neer dat niemand erover struikelt, en niet onder de tentrand door waar hij klem komt te zitten.",
          "Trek bij onweer de stekker eruit.",
        ],
      },
      {
        h: "Geen stroom op je plek?",
        p: [
          "Een powerbank met zonnepaneel of een opvouwbaar zonnepaneel houdt telefoons en lampen opgeladen. Een oplaadbare campinglamp met powerbankfunctie is dan dubbel handig.",
        ],
      },
    ],
    faq: [
      { q: "Past een gewone stekker in een stroompaal op de camping?", a: "Meestal niet. De meeste Europese campings gebruiken een blauwe CEE-aansluiting. Je hebt een kabel met CEE-stekker of een verloopstuk nodig." },
      { q: "Waarom moet ik de kabelhaspel helemaal afrollen?", a: "Een opgerolde kabel kan zijn warmte niet kwijt. Bij een hoger verbruik kan hij daardoor te heet worden." },
    ],
    shop: ["camping"],
    gear: [
      { name: "CEE-verloopkabel", why: "Van de blauwe stroompaal naar een gewone stekker.", q: "+cee +verloopkabel !haspel €40" },
      { name: "Spatwaterdichte stekkerdoos", why: "Veilig aansluiten buiten en in de voortent.", q: "+stekkerdoos buiten spatwaterdicht" },
      { name: "Powerbank met zonnepaneel", why: "Telefoon opladen als er geen stroom is.", q: "powerbank zonnepaneel" },
    ],
  },
  {
    slug: "koelbox-op-de-camping",
    title: "Welke koelbox past bij jouw vakantie?",
    description: "Passieve koelbox, elektrische koelbox of compressorkoelbox: de verschillen, wat je nodig hebt en hoe je eten op de camping koel houdt.",
    type: "kamperen",
    image: "camping",
    updated: "2026-12-15",
    minutes: 4,
    intro: "Koude drankjes en vers eten maken het kamperen een stuk fijner. Maar welke koelbox kies je? Er zijn grofweg drie soorten.",
    sections: [
      {
        h: "1. Passieve koelbox (met koelelementen)",
        p: [
          "Goed geïsoleerd en zonder stroom. Je houdt het koel met koelelementen of ijs. Ideaal voor een dagje uit of een weekend. Voor een langere vakantie moet je de elementen regelmatig opnieuw invriezen; veel campings hebben daar een vriezer voor.",
        ],
      },
      {
        h: "2. Elektrische koelbox (thermo-elektrisch)",
        p: [
          "Werkt op 12 volt in de auto en vaak ook op 230 volt op de camping. Hij koelt een flink aantal graden onder de buitentemperatuur, maar niet onbeperkt: op een hete dag wordt het binnenin dus minder koud. Fijn voor onderweg en voor drankjes.",
        ],
      },
      {
        h: "3. Compressorkoelbox",
        p: [
          "Werkt als een kleine koelkast en koelt ook bij hoge temperaturen goed, soms zelfs tot vriezen. Duurder en zwaarder, maar de beste keuze voor lange vakanties in warme landen of voor wie in een camper reist.",
        ],
      },
      {
        h: "Tips om alles langer koel te houden",
        list: [
          "Zet de koelbox in de schaduw, nooit in de zon of in een hete auto.",
          "Koel alles thuis voor, en zet de koelbox een dag van tevoren aan.",
          "Open hem zo kort mogelijk: pak in één keer wat je nodig hebt.",
          "Vul lege ruimte op met flessen water: volle koelboxen blijven langer koud.",
        ],
      },
    ],
    faq: [
      { q: "Hoe lang blijft een koelbox met koelelementen koud?", a: "Dat hangt af van de isolatie, het aantal elementen en de buitentemperatuur. Reken op ongeveer een dag tot een paar dagen. In de schaduw en met weinig openen houdt hij het het langst vol." },
      { q: "Kan een elektrische koelbox de hele nacht aan de auto-accu?", a: "Liever niet: je accu kan leeglopen. Veel koelboxen hebben een accubewaking. Op de camping sluit je hem beter aan op 230 volt." },
    ],
    shop: ["onderweg", "camping"],
    gear: [
      { name: "Elektrische koelbox", why: "Koelt in de auto en op de camping.", q: "elektrische koelbox 12v 230v" },
      { name: "Koelelementen", why: "Langer koud, ook zonder stroom.", q: "koelelementen koelbox" },
      { name: "Koeltas", why: "Voor de dagboodschappen en uitstapjes.", q: "+koeltas !diabetes !insuline !moedermelk !medicijn" },
    ],
  },
  {
    slug: "lange-autorit-met-kinderen",
    title: "Lange autorit met kinderen: zo wordt de reis een feestje",
    description: "Met kinderen op weg naar je vakantiebestemming? Praktische tips voor vertrektijd, pauzes, eten en spelletjes, zodat iedereen ontspannen aankomt.",
    type: "gezinsvakantie",
    image: "kinderen",
    updated: "2026-12-15",
    minutes: 5,
    intro: "Een lange autorit is voor veel gezinnen het spannendste deel van de vakantie. Met een goede planning kom je ontspannen aan, en misschien vinden de kinderen de reis zelfs leuk.",
    sections: [
      {
        h: "Kies slim je vertrektijd",
        p: [
          "Veel ouders vertrekken heel vroeg of 's avonds, zodat de kinderen een deel van de rit slapen. Vermijd de drukste zaterdagen in de zomervakantie als dat kan. Een tussenstop met overnachting maakt een rit van meer dan acht uur veel ontspannener.",
        ],
      },
      {
        h: "Pauzeer vaak, en vooral actief",
        p: [
          "Stop ongeveer elke twee uur. Kies een parkeerplaats met een speeltuin of een stukje gras, zodat de kinderen kunnen rennen. Tien minuten bewegen werkt beter dan een uur stilzitten in een wegrestaurant.",
        ],
      },
      {
        h: "Eten en drinken binnen handbereik",
        list: [
          "Een kleine koeltas met water en gezonde snacks naast de kinderen.",
          "Niet te zoet en niet te veel tegelijk: dat voorkomt wagenziekte en drukte.",
          "Een rol keukenpapier en vochtige doekjes voor ongelukjes.",
        ],
      },
      {
        h: "Bezigheden voor onderweg",
        list: [
          "Luisterboeken en podcasts voor de hele auto.",
          "Spelletjes zonder spullen: ik zie, ik zie wat jij niet ziet, kentekens tellen, het alfabetspel.",
          "Een tas per kind met een paar nieuwe kleine verrassingen, om de zoveel uur één.",
          "Een tablet met gedownloade films, en een koptelefoon voor ieder kind.",
        ],
      },
      {
        h: "Tegen wagenziekte",
        p: [
          "Laat kinderen naar buiten kijken in plaats van naar een scherm, zorg voor frisse lucht en rijd rustig. Een plastic zak en een setje schone kleding binnen handbereik maken een ongelukje minder erg.",
        ],
      },
    ],
    faq: [
      { q: "Hoe vaak moet je pauzeren met kinderen in de auto?", a: "Ongeveer elke twee uur, en vaker met jonge kinderen. Kies plekken waar ze even kunnen bewegen." },
      { q: "Is 's nachts rijden met kinderen een goed idee?", a: "Het kan prettig zijn omdat kinderen slapen, maar alleen als de bestuurder uitgerust is. Wissel af en stop bij vermoeidheid." },
    ],
    shop: ["onderweg", "kinderen"],
  },
  {
    slug: "wintersport-voorbereiden",
    title: "Wintersport voorbereiden: de complete checklist",
    description: "Op wintersport? Wat regel je vooraf, wat neem je mee en waar let je op met kinderen. Van skipas tot sneeuwkettingen.",
    type: "wintersport",
    image: "wintersport",
    updated: "2026-12-15",
    minutes: 5,
    intro: "Een wintersportvakantie vraagt meer voorbereiding dan een zomervakantie: ski's, kleding, skipassen en vaak een lange autorit door de sneeuw. Zo vergeet je niets.",
    sections: [
      {
        h: "Wat regel je vooraf?",
        list: [
          "Reisverzekering met wintersportdekking: die zit niet standaard in elke verzekering.",
          "Ski- of snowboardhuur en skipassen: online van tevoren boeken is vaak goedkoper en scheelt wachten.",
          "Skiles voor beginners en kinderen: in de drukke weken snel vol.",
          "Gaat het met de auto? Controleer welke uitrusting verplicht is in de landen waar je doorheen rijdt, zoals winterbanden of sneeuwkettingen. Dat verschilt per land.",
        ],
      },
      {
        h: "Kleding: in laagjes",
        p: [
          "Het geheim is laagjes: een thermisch ondershirt en -broek, een fleece of warme trui en een waterdichte ski-jas en -broek. Zo trek je iets uit als het warm is en heb je het niet koud in de lift.",
        ],
        list: ["Skisokken (geen katoen)", "Handschoenen, en een extra paar voor als ze nat zijn", "Muts of helm met een buff", "Skibril én zonnebril"],
      },
      {
        h: "Bescherming tegen zon en kou",
        p: [
          "Op de berg is de zon sterker dan je denkt, zeker met sneeuw die het licht weerkaatst. Neem zonnebrand met een hoge factor en een lippenbalsem met beschermingsfactor mee.",
        ],
      },
      {
        h: "Met kinderen op wintersport",
        list: [
          "Een helm is voor kinderen eigenlijk onmisbaar.",
          "Kies een accommodatie dicht bij de piste of de skischool.",
          "Plan rustmomenten: skiën is voor kinderen zwaar.",
          "Een fel hesje of jas maakt ze makkelijk te vinden op de piste.",
        ],
      },
    ],
    faq: [
      { q: "Zijn sneeuwkettingen verplicht?", a: "Dat verschilt per land, per weg en per situatie. Controleer de regels van elk land op je route kort voor vertrek, bijvoorbeeld bij de ANWB." },
      { q: "Moet ik een helm dragen bij het skiën?", a: "Voor kinderen is het in sommige landen verplicht, en voor iedereen sterk aan te raden." },
    ],
    shop: ["comfort", "onderweg"],
  },
  {
    slug: "tent-kiezen",
    title: "Welke tent past bij jou? Zo kies je de juiste tent",
    description: "Koepeltent, tunneltent, opblaasbare tent of pop-up? Zo kies je een tent die past bij jullie gezin, je auto en het weer. Met handige extra's.",
    type: "kamperen",
    image: "heroAlt",
    updated: "2026-12-17",
    minutes: 6,
    intro:
      "Een goede tent maakt het verschil tussen een heerlijke vakantie en een natte nacht. Er is niet één beste tent: het hangt af van met hoeveel je bent, hoe vaak je kampeert en hoeveel ruimte je in de auto hebt.",
    sections: [
      {
        h: "De vier soorten tenten",
        list: [
          "Koepeltent: licht, stevig en snel opgezet. Fijn voor stellen en korte trips, maar weinig sta-hoogte.",
          "Tunneltent: veel ruimte per kilo, vaak met aparte slaapcabines en een woonruimte. De favoriet van gezinnen. Moet goed worden afgespannen.",
          "Opblaasbare tent: in plaats van stokken zitten er luchtbuizen in. In een paar minuten opgezet, wel zwaarder en duurder.",
          "Pop-up tent: staat in seconden, maar is vaak minder stevig in wind en regen. Prima voor een festival of een zonnig weekend.",
        ],
      },
      {
        h: "Hoe groot moet je tent zijn?",
        p: [
          "Fabrikanten rekenen krap: een '4-persoons' tent is meestal precies vier slaapmatjes naast elkaar. Voor een week of langer is één maat groter veel prettiger, zeker met kinderen en bagage.",
          "Kijk ook naar de woonruimte. Bij regen zit je daar met z'n allen: een ruimte waarin je kunt staan en een tafel kwijt kunt, is dan goud waard.",
        ],
      },
      {
        h: "Waterdicht: let op de waterkolom",
        p: [
          "De waterkolom (in millimeters) zegt hoe waterdicht het doek is. Voor zomerse campings in Europa is 2000 tot 3000 mm voor het buitendoek een goede basis. Voor de grondzeil is een hogere waarde fijn, omdat je erop loopt en ligt.",
          "Getapete naden en een buitentent die tot op de grond komt, zijn minstens zo belangrijk als het getal zelf.",
        ],
      },
      {
        h: "Slimme extra's",
        list: [
          "Donkere slaapcabines: kinderen slapen langer als het licht buiten blijft.",
          "Een luifel of tarp: extra droge ruimte om te koken en te zitten.",
          "Ventilatieluiken: minder condens, minder natte slaapzakken.",
          "Een footprint (extra grondzeil): beschermt de bodem en houdt hem schoner.",
        ],
      },
      {
        h: "Oefen thuis een keer",
        p: [
          "Zet een nieuwe tent eerst in de tuin of het park op. Je ziet dan of alles compleet is en weet op de camping precies wat je moet doen, ook als het regent of al donker is.",
        ],
      },
    ],
    faq: [
      { q: "Welke tent is het makkelijkst op te zetten?", a: "Een pop-up tent of een opblaasbare tent. Een pop-up staat het snelst, een opblaasbare tent is steviger en heeft meer ruimte." },
      { q: "Hoe groot moet een tent voor een gezin van vier zijn?", a: "Voor een vakantie van een week of langer kies je liefst een 5- of 6-persoons tent met twee slaapcabines en een woonruimte waarin je kunt staan." },
      { q: "Hoe voorkom ik condens in mijn tent?", a: "Zet de ventilatieluiken open, ook als het koud is, kook niet binnen en hang natte kleding buiten de slaapruimte." },
    ],
    shop: ["camping"],
    gear: [
      { name: "Tarp", why: "Een droge plek buiten de tent om te zitten en te koken.", q: "+tarp camping !scheerlijn !touw !haken !houder" },
      { name: "Extra stalen haringen", why: "Houden ook in harde of steenachtige grond.", q: "+haringen tent staal" },
      { name: "Haringtrekker en hamer", why: "Opzetten en afbreken gaat een stuk sneller.", q: "+tenthamer haringtrekker" },
      { name: "Impregneerspray", why: "Houdt een oudere tent weer waterdicht.", q: "+impregneerspray tent" },
    ],
  },
  {
    slug: "goed-slapen-op-de-camping",
    title: "Goed slapen op de camping: matje, luchtbed of veldbed?",
    description: "Slecht geslapen in de tent? Zo kies je tussen slaapmat, luchtbed en veldbed, welke slaapzak warm genoeg is en hoe je stil en donker slaapt.",
    type: "kamperen",
    image: "camping",
    updated: "2026-12-17",
    minutes: 5,
    intro:
      "Wie goed slaapt, heeft een betere vakantie. Op de camping draait dat om drie dingen: isolatie van onderen, een passende slaapzak en zo min mogelijk licht en geluid.",
    sections: [
      {
        h: "Slaapmat, luchtbed of veldbed?",
        list: [
          "Zelfopblazende slaapmat: isoleert goed, licht en compact. De beste keuze voor de meeste kampeerders.",
          "Luchtbed: lekker hoog en zacht, maar de lucht erin koelt 's nachts af. Leg er altijd een deken of dun matje op.",
          "Veldbed: je ligt los van de koude grond en hebt ruimte onder je bed voor spullen. Neemt wel meer plek in de auto in.",
        ],
      },
      {
        h: "De kou komt van onderen",
        p: [
          "De meeste mensen hebben het in de tent koud door de grond, niet door de lucht. Een dikkere of beter isolerende mat helpt dan meer dan een warmere slaapzak. Een fleece deken onder je slaapzak is een goedkope oplossing.",
        ],
      },
      {
        h: "Welke slaapzak is warm genoeg?",
        p: [
          "Op een slaapzak staan meestal drie temperaturen. Kijk naar de 'comfort'-temperatuur: daarbij slaap je prettig. De 'limiet' is de grens waarbij je het nog net volhoudt.",
          "Voor een zomer in Zuid-Europa is een comforttemperatuur rond 10 tot 15 graden genoeg. In de bergen of in het voor- en najaar kies je een warmere.",
        ],
      },
      {
        h: "Stil en donker",
        list: [
          "Oordopjes tegen buren, vogels en regen op het tentdoek.",
          "Een slaapmasker, want het wordt in de zomer vroeg licht.",
          "Je eigen kussen, of een opblaasbaar reiskussen als er geen ruimte is.",
          "Ga niet met natte kleren of haren je slaapzak in: vocht maakt koud.",
        ],
      },
    ],
    faq: [
      { q: "Waarom heb ik het 's nachts koud in mijn tent?", a: "Meestal door te weinig isolatie van onderen. Een luchtbed of dunne mat laat de kou van de grond door. Leg een isolerende mat of fleece deken onder je slaapzak." },
      { q: "Is een luchtbed goed om op te kamperen?", a: "Het ligt zacht, maar koelt 's nachts af. Met een deken of dun matje erop slaap je veel warmer." },
      { q: "Welke slaapzak heb ik nodig voor de zomer?", a: "Voor zomerse campings in Zuid-Europa is een slaapzak met een comforttemperatuur van ongeveer 10 tot 15 graden genoeg." },
    ],
    shop: ["camping", "comfort"],
    gear: [
      { name: "Zelfopblazende slaapmat", why: "Isoleert goed en rolt klein op.", q: "+slaapmat zelfopblazend !kussen" },
      { name: "Veldbed", why: "Los van de koude grond, met ruimte eronder.", q: "veldbed camping" },
      { name: "Opblaasbaar kussen", why: "Klein mee te nemen, toch goed liggen.", q: "opblaasbaar kussen camping" },
      { name: "Oordopjes en slaapmasker", why: "Stil en donker, ook als de camping vroeg wakker wordt.", q: "+slaapmasker oordopjes !nekkussen !kussen" },
    ],
  },
  {
    slug: "kamperen-in-frankrijk",
    title: "Kamperen in Frankrijk: tips voor je eerste (of tiende) keer",
    description: "Kamperen in Frankrijk? Zo kies je een camping, regel je stroom en gas, en voorkom je verrassingen bij het zwembad, de supermarkt en de tol.",
    type: "kamperen",
    image: "kamperenFrankrijk",
    updated: "2026-12-17",
    minutes: 6,
    country: "frankrijk",
    intro:
      "Frankrijk is al jaren het favoriete kampeerland van Nederlanders. Er zijn duizenden campings, van eenvoudig tot luxe. Met deze tips weet je vooraf wat er anders is dan thuis.",
    sections: [
      {
        h: "Welke camping past bij jullie?",
        list: [
          "Sterren (1 tot 5): zeggen iets over de voorzieningen, niet over de sfeer. Een 2-sterren camping aan een rivier kan heerlijk zijn.",
          "Camping municipal: een gemeentelijke camping. Eenvoudig, vaak voordelig en meestal mooi gelegen.",
          "Grote vakantieparken: met zwembaden, glijbanen en animatie. Fijn met kinderen, wel drukker en duurder.",
          "Camping à la ferme: kamperen bij een boer. Klein, rustig en vaak met eigen producten.",
        ],
      },
      {
        h: "Op tijd reserveren",
        p: [
          "In juli en augustus zijn populaire campings in de Ardèche, Dordogne en aan de kust vaak maanden vooruit vol. Buiten de Franse schoolvakanties vind je meestal ook zonder reservering een plek.",
          "Rond 14 juli (nationale feestdag) en 15 augustus is het overal extra druk, ook op de weg.",
        ],
      },
      {
        h: "Stroom en gas",
        p: [
          "Voor de stroompaal heb je een CEE-kabel (blauwe stekker) nodig, of een verloopkabel naar je eigen haspel. Soms krijg je maar 6 ampère: zet dan niet tegelijk een waterkoker en een föhn aan.",
          "Nederlandse gasflessen kun je in Frankrijk meestal niet omruilen. Campingaz-flessen zijn bijna overal te koop, ook in supermarkten. Neem dus een volle fles mee, of kook op Campingaz.",
        ],
      },
      {
        h: "Wat anders is dan thuis",
        list: [
          "Zwembad: bij veel Franse campings zijn alleen strakke zwembroeken toegestaan, geen zwemshorts.",
          "Supermarkt: veel winkels zijn op zondagmiddag dicht. Doe zaterdag je boodschappen.",
          "Barbecue: in het zuiden is open vuur in de zomer vaak verboden vanwege brandgevaar. Vraag bij de receptie wat mag.",
          "Vers brood: veel campings verkopen 's ochtends stokbrood en croissants. Bestel het de avond ervoor.",
          "Tol: op de meeste snelwegen betaal je tol, met een creditcard of een tolbadge.",
        ],
      },
      {
        h: "Verplicht in de auto",
        p: [
          "Een veiligheidshesje voor iedereen die bij pech uitstapt, en een gevarendriehoek. Rijd je door een stad met een milieuzone, dan heb je een Crit'Air-vignet nodig. Bestel dat alleen via de officiële Franse site.",
        ],
      },
    ],
    faq: [
      { q: "Heb ik een CEE-kabel nodig in Frankrijk?", a: "Ja, op bijna alle Franse campings heeft de stroompaal een blauwe CEE-aansluiting. Met een CEE-verloopkabel kun je je eigen haspel gewoon gebruiken." },
      { q: "Kan ik mijn Nederlandse gasfles omruilen in Frankrijk?", a: "Meestal niet. Neem een volle fles mee, of gebruik een kookstel op Campingaz: die flessen zijn in heel Frankrijk te koop." },
      { q: "Mag ik met een zwemshort in het zwembad op een Franse camping?", a: "Vaak niet. Veel Franse campings staan om hygiënische redenen alleen strakke zwembroeken toe. Neem er voor de zekerheid één mee." },
    ],
    shop: ["camping", "onderweg"],
    gear: [
      { name: "CEE-verloopkabel", why: "Voor de blauwe stroompaal op bijna elke Franse camping.", q: "+cee +verloopkabel !haspel €40" },
      { name: "Kookstel op gasbusjes", why: "De gasbusjes zijn in Frankrijk overal te koop.", q: "+campingaz kookstel" },
      { name: "Waterschoenen", why: "Voor de kiezels bij rivieren en meren.", q: "waterschoenen" },
      { name: "Strakke zwembroek", why: "Op veel Franse campings verplicht in het zwembad.", q: "+zwemslip heren" },
    ],
  },
  {
    slug: "koken-op-de-camping",
    title: "Koken op de camping: kookstel, koelbox en makkelijke maaltijden",
    description: "Lekker en makkelijk koken op de camping: welk kookstel past bij jou, hoe je veilig kookt, eten koel houdt en welke maaltijden in één pan kunnen.",
    type: "kamperen",
    image: "kampeerkeuken",
    updated: "2026-12-17",
    minutes: 5,
    intro:
      "Samen buiten eten is een van de leukste dingen van kamperen. Met een goed kookstel, een paar slimme spullen en simpele recepten kook je op de camping net zo makkelijk als thuis.",
    sections: [
      {
        h: "Welk kookstel?",
        list: [
          "Eénpits gasbrander: klein en licht. Genoeg voor koffie en een simpele maaltijd voor twee.",
          "Tweepits kookstel: de beste keuze voor gezinnen. Pasta en saus tegelijk koken.",
          "Kookstel op Campingaz: de flessen zijn in heel Europa te koop. Handig als je naar het buitenland gaat.",
          "Kookstel op een grote gasfles: voordeliger per maaltijd, maar die fles kun je in het buitenland vaak niet omruilen.",
        ],
      },
      {
        h: "Veilig koken",
        p: [
          "Kook nooit in de slaapruimte van je tent en ook niet in een dichte voortent. Een gasstel verbruikt zuurstof en kan koolmonoxide geven, en tentdoek brandt snel.",
          "Zet het kookstel stevig en uit de wind, en houd kinderen op afstand. Een blusdeken is klein, goedkoop en neemt bijna geen ruimte in.",
        ],
      },
      {
        h: "Eten koel houden",
        p: [
          "Voor een weekend is een gewone koelbox met koelelementen genoeg. Veel campings vriezen je elementen in bij de receptie. Voor een langere vakantie is een elektrische koelbox op stroom fijner. Meer hierover lees je in de koelbox-gids.",
          "Koop vlees en zuivel liever vaker en in kleine hoeveelheden. Zet de koelbox in de schaduw.",
        ],
      },
      {
        h: "Makkelijke maaltijden in één pan",
        list: [
          "Pasta met pesto, tomaatjes en mozzarella.",
          "Wraps met kip of bonen, paprika en geraspte kaas.",
          "Couscous: alleen heet water erop, klaar in vijf minuten.",
          "Pannenkoeken als ontbijt, met beslag uit een fles.",
          "Lokale specialiteiten van de markt: vaak het lekkerst én het makkelijkst.",
        ],
      },
      {
        h: "Afwassen zonder gedoe",
        p: [
          "Een opvouwbare afwasbak neemt bijna geen ruimte in. Op de camping was je af bij de afwasplaats. Neem afwasmiddel dat goed afbreekbaar is, een sponsje en een theedoek, en laat geen eten buiten staan: dat trekt wespen en dieren aan.",
        ],
      },
    ],
    faq: [
      { q: "Mag je in je voortent koken?", a: "Liever niet. Als het moet, alleen met de deur en ramen wijd open en nooit onbewaakt. Koken in de slaapruimte is altijd gevaarlijk door brand- en koolmonoxidegevaar." },
      { q: "Welk kookstel is het beste voor een gezin?", a: "Een tweepits kookstel. Je kunt dan twee pannen tegelijk gebruiken en sneller koken voor vier personen." },
      { q: "Hoe houd ik eten koel op de camping?", a: "Met een koelbox in de schaduw en koelelementen die je laat invriezen bij de receptie. Voor langere vakanties is een elektrische koelbox op stroom handiger." },
    ],
    shop: ["camping"],
    gear: [
      { name: "Tweepits kookstel", why: "Pasta en saus tegelijk, ook voor een heel gezin.", q: "+2-pits +gasstel camping !1-pits !enkel" },
      { name: "Kampeerpannenset", why: "Pannen die in elkaar passen en weinig ruimte innemen.", q: "+pannenset camping" },
      { name: "Opvouwbare afwasbak", why: "Plat op te bergen, handig bij de afwasplaats.", q: "+afwasbak opvouwbaar" },
      { name: "Blusdeken", why: "Klein, goedkoop en een geruststellend idee naast het kookstel.", q: "+blusdeken" },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug) ?? null;
export const guidesForType = (type: string) => GUIDES.filter((g) => g.type === type);
