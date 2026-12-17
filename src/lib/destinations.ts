import type { Img } from "./images";

/**
 * Bestemmingen die Nederlanders het vaakst met de auto, camper of caravan bezoeken.
 * Rijtijden zijn ruwe schattingen vanaf Utrecht zonder pauzes of files.
 * Regels (tol, vignetten, milieuzones) veranderen: we noemen alleen wat al jaren geldt
 * en verwijzen voor het actuele verhaal naar de officiële bron.
 */
export interface Region {
  name: string;
  text: string;
}

export interface Destination {
  slug: string;
  name: string;
  /** "naar Frankrijk", "in Frankrijk" */
  short: string;
  description: string;
  intro: string;
  image: Img;
  /** Plaats voor het actuele weer */
  weather: { place: string; lat: number; lon: number };
  /** Vakantietype waarmee "Plan je reis" opent */
  type: string;
  /** Vakantietypes die hier goed passen (paklijstpagina's) */
  types: string[];
  /** Winkelcategorieën die erbij passen */
  shop: string[];
  drive: { label: string; hours: string }[];
  fly?: string;
  bestTime: string;
  practical: { title: string; text: string }[];
  regions: Region[];
  packing: string[];
  faq: { q: string; a: string }[];
}

const img = (id: number, alt: string, pos?: string): Img => ({ id, alt, pos });

export const DESTINATIONS: Destination[] = [
  {
    slug: "frankrijk",
    name: "Frankrijk",
    short: "Frankrijk",
    description: "Op vakantie naar Frankrijk met de auto of caravan: rijtijden, tol, verplichte spullen in de auto, de mooiste regio's en een paklijst.",
    intro: "Het favoriete kampeerland van Nederland. Van de Ardèche tot Bretagne: binnen een dag rijden zit je aan een rivier, in de bergen of aan zee.",
    image: img(11267022, "Abdij van Sénanque met bloeiende lavendelvelden in de Provence"),
    weather: { place: "Avignon", lat: 43.95, lon: 4.81 },
    type: "kamperen",
    types: ["kamperen", "camper", "roadtrip", "gezinsvakantie", "stedentrip"],
    shop: ["camping", "onderweg", "kinderen"],
    drive: [
      { label: "Bourgogne", hours: "± 7 uur" },
      { label: "Ardèche", hours: "± 10 uur" },
      { label: "Côte d'Azur", hours: "± 12 uur" },
    ],
    bestTime: "Mei, juni en september zijn heerlijk en rustig. In juli en augustus is het overal druk en zijn de zaterdagen berucht om de files richting het zuiden.",
    practical: [
      { title: "Tol (péage)", text: "Op de meeste snelwegen betaal je tol. Dat kan met een creditcard, of sneller met een tolbadge waarmee je zonder stoppen doorrijdt." },
      { title: "In de auto verplicht", text: "Een veiligheidshesje binnen handbereik voor elke inzittende die uitstapt, en een gevarendriehoek." },
      { title: "Milieuzones", text: "Sommige steden hebben milieuzones waarvoor je een Crit'Air-vignet nodig hebt. De regels veranderen geregeld: kijk vóór vertrek of je route erdoor gaat en bestel het vignet alleen via de officiële Franse site." },
      { title: "Stroom", text: "De meeste Nederlandse stekkers passen. Op campings is een CEE-kabel (blauwe stekker) vaak nodig voor de stroompaal." },
    ],
    regions: [
      { name: "Ardèche", text: "Kanoën door de kloof, warme rivierstrandjes en heel veel campings. Perfect met kinderen." },
      { name: "Dordogne", text: "Kastelen, grotten en kronkelende rivieren. Iets rustiger en groener dan het zuiden." },
      { name: "Provence", text: "Lavendel (eind juni tot half juli), oude stadjes en de zon gegarandeerd." },
      { name: "Bretagne", text: "Ruige kust en koelere zomers. Fijn als je niet van hitte houdt." },
    ],
    packing: ["Veiligheidshesjes en gevarendriehoek", "CEE-verloopkabel voor de camping", "Creditcard voor de tol", "Zwemschoenen voor rivierstrandjes"],
    faq: [
      { q: "Hoe lang rijd je naar Zuid-Frankrijk?", a: "Vanaf het midden van Nederland ben je zonder pauzes ongeveer 10 tot 12 uur onderweg. Met kinderen is een tussenstop in de Bourgogne of rond Lyon prettig." },
      { q: "Wat moet er verplicht in de auto in Frankrijk?", a: "Een veiligheidshesje voor de bestuurder en passagiers die uitstappen, en een gevarendriehoek. Rijd je door een milieuzone, dan heb je ook een Crit'Air-vignet nodig." },
      { q: "Wanneer is het het rustigst in Frankrijk?", a: "In juni en september. Dan zijn campings goedkoper, is het nog warm en staan er veel minder files." },
    ],
  },
  {
    slug: "italie",
    name: "Italië",
    short: "Italië",
    description: "Op vakantie naar Italië met de auto: rijtijd naar het Gardameer en Toscane, tol, vignetten onderweg, ZTL-zones en de mooiste regio's.",
    intro: "Meren, bergen, cultuur en het beste eten van Europa. Het Gardameer is met één lange dag rijden te bereiken.",
    image: img(1375038, "Malcesine aan het Gardameer met de bergen op de achtergrond"),
    weather: { place: "Gardameer", lat: 45.57, lon: 10.7 },
    type: "kamperen",
    types: ["kamperen", "camper", "roadtrip", "gezinsvakantie", "stedentrip", "vliegvakantie"],
    shop: ["camping", "onderweg", "strand"],
    drive: [
      { label: "Gardameer", hours: "± 11 uur" },
      { label: "Toscane", hours: "± 14 uur" },
    ],
    fly: "Vliegen kan ook, naar onder meer Verona, Pisa, Bologna en Rome.",
    bestTime: "Mei, juni en september. Juli en augustus zijn heet en druk, zeker rond Ferragosto (15 augustus), als half Italië zelf op vakantie gaat.",
    practical: [
      { title: "Onderweg: vignetten", text: "Via Oostenrijk heb je een vignet nodig en betaal je extra tol voor de Brennerpas. Via Zwitserland heb je het Zwitserse jaarvignet nodig." },
      { title: "Tol (autostrada)", text: "Je pakt een kaartje bij het oprijden en betaalt bij het afrijden, contant of met je kaart." },
      { title: "ZTL-zones", text: "In veel oude stadscentra mag je niet met de auto naar binnen. Camera's registreren je kenteken en de boete komt later per post. Parkeer buiten het centrum." },
      { title: "Stroom", text: "Italië gebruikt ook eigen, smalle stekkers. Een universele reisstekker voorkomt gedoe." },
    ],
    regions: [
      { name: "Gardameer", text: "Campings direct aan het water, pretparken voor kinderen en de bergen om de hoek." },
      { name: "Toscane", text: "Glooiende heuvels, Florence en Siena, en agriturismo's tussen de wijngaarden." },
      { name: "Dolomieten", text: "Spectaculair wandelen in de zomer, en een topbestemming voor wintersport." },
      { name: "Adriatische kust", text: "Lange zandstranden met ondiep water: makkelijk met kleine kinderen." },
    ],
    packing: ["Vignet voor Oostenrijk of Zwitserland", "Universele reisstekker", "Muggenspray voor de meren", "Bedekte schouders en knieën voor kerken"],
    faq: [
      { q: "Hoe lang rijd je naar het Gardameer?", a: "Ongeveer 11 uur zonder pauzes vanaf het midden van Nederland, via Duitsland en Oostenrijk. Veel mensen rijden het in één lange dag, of overnachten in Zuid-Duitsland." },
      { q: "Heb je een vignet nodig om naar Italië te rijden?", a: "Niet voor Italië zelf, maar wel voor de landen ervoor: via Oostenrijk een Oostenrijks vignet (plus tol voor de Brenner), via Zwitserland het Zwitserse jaarvignet." },
      { q: "Wat is een ZTL in Italië?", a: "Een Zona a Traffico Limitato: een autovrij stadscentrum. Rijd je er zonder vergunning in, dan krijg je maanden later een boete thuis. Let op de borden en parkeer erbuiten." },
    ],
  },
  {
    slug: "oostenrijk",
    name: "Oostenrijk",
    short: "Oostenrijk",
    description: "Op vakantie naar Oostenrijk: rijtijd naar Tirol en Karinthië, het vignet, verplichte spullen in de auto en tips voor zomer en winter.",
    intro: "Bergen, meren en gezellige dorpjes, in de zomer en in de winter. Tirol rijd je makkelijk in één dag.",
    image: img(24816307, "De Zugspitze boven het dorp Lermoos in Tirol"),
    weather: { place: "Innsbruck", lat: 47.27, lon: 11.39 },
    type: "kamperen",
    types: ["kamperen", "wintersport", "camper", "gezinsvakantie", "roadtrip", "weekendje-weg"],
    shop: ["camping", "onderweg", "kinderen"],
    drive: [
      { label: "Tirol", hours: "± 9 uur" },
      { label: "Salzburgerland", hours: "± 9 uur" },
      { label: "Karinthië", hours: "± 11 uur" },
    ],
    bestTime: "Juni tot en met september voor wandelen en meren, december tot en met maart voor wintersport. Het voorjaar en najaar zijn rustig, maar dan zijn veel liften dicht.",
    practical: [
      { title: "Vignet", text: "Op snelwegen is een vignet verplicht. Koop het digitale vignet vooraf bij ASFINAG, de officiële verkoper. Voor sommige tunnels en bergwegen betaal je apart tol." },
      { title: "In de auto verplicht", text: "Een veiligheidshesje, een gevarendriehoek en een verbanddoos." },
      { title: "Winterbanden", text: "Van 1 november tot 15 april zijn winterbanden verplicht bij winterse omstandigheden. Sneeuwkettingen in de auto zijn op bergwegen vaak nodig." },
      { title: "Bergweer", text: "Het weer slaat in de bergen snel om. Neem altijd een regenjas en een warme laag mee, ook als het in het dal 25 graden is." },
    ],
    regions: [
      { name: "Tirol", text: "Het hart van de Alpen: wandelen, bergmeren, en in de winter enorme skigebieden." },
      { name: "Salzburgerland", text: "Meren, watervallen en de stad Salzburg. Veel campings met zwemvijvers." },
      { name: "Karinthië", text: "Het zonnigste deel, met warme meren als de Wörthersee waar je in kunt zwemmen." },
      { name: "Vorarlberg", text: "Rustiger, dichter bij huis via Zuid-Duitsland, met mooie dalen." },
    ],
    packing: ["Vignet (digitaal, vooraf kopen)", "Verbanddoos, hesjes en gevarendriehoek", "Goede wandelschoenen", "Regenjas en fleece, ook in de zomer"],
    faq: [
      { q: "Heb je een vignet nodig in Oostenrijk?", a: "Ja, op alle snelwegen. Je koopt het digitaal vooraf, op kenteken. Koop het via de officiële site van ASFINAG om te voorkomen dat je een tussenpersoon te veel betaalt." },
      { q: "Hoe lang rijd je naar Tirol?", a: "Ongeveer 9 uur zonder pauzes vanaf het midden van Nederland. Op zaterdagen in de vakantie en in het wintersportseizoen staan er vaak files rond de grens." },
      { q: "Wat moet er verplicht in de auto in Oostenrijk?", a: "Een veiligheidshesje, een gevarendriehoek en een verbanddoos. In de winter ook winterbanden bij winterse omstandigheden." },
    ],
  },
  {
    slug: "spanje",
    name: "Spanje",
    short: "Spanje",
    description: "Op vakantie naar Spanje: met de auto naar de Costa Brava of vliegen naar de zon. Rijtijden, beste reistijd, hitte-tips en de mooiste kusten.",
    intro: "Zon, zee en lange zomeravonden. Met de auto naar de Costa Brava, of in ruim twee uur vliegen naar de Costa's en de eilanden.",
    image: img(30179660, "De kust van Tossa de Mar aan de Costa Brava"),
    weather: { place: "Costa Brava", lat: 41.7, lon: 2.84 },
    type: "strandvakantie",
    types: ["strandvakantie", "vliegvakantie", "kamperen", "camper", "stedentrip", "gezinsvakantie"],
    shop: ["strand", "comfort", "kinderen"],
    drive: [
      { label: "Costa Brava", hours: "± 14 uur" },
      { label: "Costa Blanca", hours: "± 19 uur" },
    ],
    fly: "Vliegen gaat snel: ruim twee uur naar Barcelona, Málaga, Alicante of Mallorca. De Canarische Eilanden zijn zo'n vier uur vliegen en ook in de winter warm.",
    bestTime: "Mei, juni en september voor strand zonder extreme hitte. In juli en augustus wordt het in het binnenland vaak warmer dan 35 graden. De Canarische Eilanden zijn het hele jaar fijn.",
    practical: [
      { title: "Tol", text: "Een deel van de Spaanse snelwegen is tolvrij, op andere betaal je tol. Via Frankrijk betaal je onderweg wel péage." },
      { title: "Hitte", text: "Plan uitjes in de ochtend en aan het eind van de middag. Midden op de dag is het in de stad vaak te heet om te wandelen." },
      { title: "Tijden", text: "Spanjaarden eten laat: restaurants gaan 's avonds vaak pas na 20:00 uur open. In kleinere plaatsen zijn winkels 's middags dicht." },
      { title: "Stroom", text: "Dezelfde stekkers als in Nederland, dus geen verloopstekker nodig." },
    ],
    regions: [
      { name: "Costa Brava", text: "Rotsachtige baaitjes en goede campings. Het dichtstbij met de auto." },
      { name: "Costa Blanca", text: "Lange zandstranden en een zacht klimaat, ook buiten het hoogseizoen." },
      { name: "Andalusië", text: "Sevilla, Granada en de Costa del Sol. Prachtig in het voor- en najaar." },
      { name: "Mallorca", text: "Baaitjes, bergdorpjes en heel kort vliegen." },
    ],
    packing: ["Zonnebrand met hoge factor", "Waterschoenen voor rotsige baaitjes", "Petjes en zonnehoedjes voor kinderen", "Herbruikbare waterfles"],
    faq: [
      { q: "Hoe lang rijd je naar de Costa Brava?", a: "Ongeveer 14 uur zonder pauzes vanaf het midden van Nederland. Bijna iedereen deelt de rit op met een overnachting in Frankrijk." },
      { q: "Wanneer is het niet te heet in Spanje?", a: "In mei, juni en september is het strandweer zonder de extreme hitte van juli en augustus. Op de Canarische Eilanden is het het hele jaar rond de 20 tot 25 graden." },
      { q: "Heb je een verloopstekker nodig in Spanje?", a: "Nee, Spanje gebruikt dezelfde stopcontacten als Nederland." },
    ],
  },
  {
    slug: "duitsland",
    name: "Duitsland",
    short: "Duitsland",
    description: "Op vakantie in Duitsland: korte rijtijden naar de Eifel, Moezel, Sauerland en het Zwarte Woud, milieuzones, en tips voor een weekendje weg of kampeervakantie.",
    intro: "Dichtbij, groen en verrassend veelzijdig. Binnen drie uur zit je in de heuvels, aan de Moezel of in een vakantiepark.",
    image: img(31993675, "Cochem met kasteel en kerk aan de Moezel"),
    weather: { place: "Cochem", lat: 50.15, lon: 7.17 },
    type: "weekendje-weg",
    types: ["weekendje-weg", "kamperen", "camper", "gezinsvakantie", "stedentrip", "roadtrip"],
    shop: ["onderweg", "camping", "kinderen"],
    drive: [
      { label: "Sauerland", hours: "± 3 uur" },
      { label: "Eifel en Moezel", hours: "± 3,5 uur" },
      { label: "Zwarte Woud", hours: "± 6,5 uur" },
      { label: "Beieren", hours: "± 8 uur" },
    ],
    bestTime: "Van april tot en met oktober. De Moezel is op zijn mooist tijdens de wijnoogst in september en oktober. In december zijn de kerstmarkten een uitje op zich.",
    practical: [
      { title: "Geen tol", text: "Voor personenauto's is er geen tol op de Duitse snelwegen. Op een deel ervan geldt geen snelheidslimiet, maar 130 km/u is de adviessnelheid." },
      { title: "Milieuzones", text: "Veel steden hebben een Umweltzone. Daarvoor heb je een groene milieusticker (Umweltplakette) nodig. Bestel die bij een erkende keuringsinstantie." },
      { title: "Zondag", text: "Op zondag zijn bijna alle winkels dicht. Doe je boodschappen op zaterdag." },
      { title: "Betalen", text: "Contant geld is in Duitsland nog vaak nodig, zeker bij kleine bakkers, campings en restaurants." },
    ],
    regions: [
      { name: "Eifel en Moezel", text: "Wijnheuvels, burchten en kronkelende rivieren. Ideaal voor een lang weekend." },
      { name: "Sauerland", text: "Dichtbij en heuvelachtig, met in de winter ook sneeuw en skiliften." },
      { name: "Zwarte Woud", text: "Bossen, watervallen en vakwerkdorpjes. Fijn wandelen en fietsen." },
      { name: "Beieren", text: "Bergmeren, kastelen en de Alpen in Duitsland zelf." },
    ],
    packing: ["Milieusticker als je een stad in gaat", "Contant geld", "Fietsen of wandelschoenen", "Regenjas: het weer is net zo wisselend als thuis"],
    faq: [
      { q: "Moet je tol betalen in Duitsland?", a: "Nee, met een personenauto betaal je geen tol op de Duitse snelwegen." },
      { q: "Heb je een milieusticker nodig in Duitsland?", a: "Alleen als je een stad met een Umweltzone in rijdt, en dat zijn er veel. Bestel de groene sticker vooraf bij een erkende keuringsinstantie, zodat je onderweg niet voor verrassingen staat." },
      { q: "Wat is een goede bestemming in Duitsland voor een weekendje weg?", a: "De Eifel, de Moezel en het Sauerland liggen op 3 tot 4 uur rijden en hebben veel vakantieparken, campings en hotels." },
    ],
  },
  {
    slug: "kroatie",
    name: "Kroatië",
    short: "Kroatië",
    description: "Op vakantie naar Kroatië met de auto of het vliegtuig: rijtijd naar Istrië en Dalmatië, vignetten onderweg, kiezelstranden en de mooiste regio's.",
    intro: "Helder water, oude havenstadjes en eilanden. Istrië is het makkelijkst te bereiken met de auto.",
    image: img(33676833, "Het havenstadje Rovinj in Istrië met de Sint-Euphemiakerk"),
    weather: { place: "Rovinj", lat: 45.08, lon: 13.64 },
    type: "kamperen",
    types: ["kamperen", "camper", "strandvakantie", "vliegvakantie", "roadtrip", "gezinsvakantie"],
    shop: ["strand", "camping", "onderweg"],
    drive: [
      { label: "Istrië", hours: "± 13 uur" },
      { label: "Kvarner (Krk)", hours: "± 13 uur" },
      { label: "Dalmatië (Split)", hours: "± 17 uur" },
    ],
    fly: "Vliegen kan naar onder meer Pula, Split en Dubrovnik, in ruim twee uur.",
    bestTime: "Juni en september: de zee is warm en het is minder druk dan in juli en augustus. In het hoogseizoen zijn de populaire stadjes en veerboten erg vol.",
    practical: [
      { title: "Onderweg: vignetten", text: "Via Oostenrijk en Slovenië heb je twee vignetten nodig. In Slovenië is het een e-vignet dat je vooraf online koopt, op kenteken. In Kroatië zelf betaal je tol op de snelweg." },
      { title: "Euro en Schengen", text: "Kroatië gebruikt de euro en hoort bij Schengen, dus geen grenscontrole meer vanuit Slovenië." },
      { title: "Kiezelstranden", text: "Veel stranden zijn van kiezels of rotsen. Waterschoenen zijn geen luxe, zeker voor kinderen." },
      { title: "Veerboten", text: "Wil je naar een eiland, reserveer de veerboot dan in het hoogseizoen ruim van tevoren." },
    ],
    regions: [
      { name: "Istrië", text: "Rovinj en Poreč, veel grote campings en het dichtstbij met de auto." },
      { name: "Kvarner", text: "Het eiland Krk ligt via een brug aan het vasteland: eilandgevoel zonder veerboot." },
      { name: "Dalmatië", text: "Split, Makarska en eilanden als Brač en Hvar. Verder weg, maar prachtig." },
      { name: "Plitvice", text: "Watervallen en turquoise meren in het binnenland. Een mooie tussenstop of dagtrip." },
    ],
    packing: ["Waterschoenen voor iedereen", "Snorkelset", "E-vignet voor Slovenië", "Zonnebrand en een parasol: weinig natuurlijke schaduw op de rotsen"],
    faq: [
      { q: "Hoe lang rijd je naar Kroatië?", a: "Naar Istrië ongeveer 13 uur zonder pauzes vanaf het midden van Nederland, naar Split eerder 17 uur. De meeste mensen overnachten onderweg in Duitsland of Oostenrijk." },
      { q: "Welke vignetten heb je nodig naar Kroatië?", a: "Meestal twee: een Oostenrijks vignet en een Sloveens e-vignet. Beide koop je vooraf online. In Kroatië betaal je tol per traject." },
      { q: "Zijn er zandstranden in Kroatië?", a: "Een paar, maar de meeste stranden zijn van kiezels of rotsen. Neem waterschoenen mee." },
    ],
  },
];

export const destinationBySlug = (slug: string) => DESTINATIONS.find((d) => d.slug === slug) ?? null;
export const destinationsForType = (type: string) => DESTINATIONS.filter((d) => d.types.includes(type));
