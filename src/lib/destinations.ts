import type { Img } from "./images";
import type { ShopItem } from "./shop";

/**
 * Bestemmingen die Nederlanders het vaakst bezoeken, met de auto, camper of caravan of met het vliegtuig.
 * Rijtijden zijn ruwe schattingen vanaf Utrecht zonder pauzes of files; vliegtijden vanaf Schiphol.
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
  /** Rijtijden; leeg bij bestemmingen waar bijna iedereen naartoe vliegt */
  drive: { label: string; hours: string }[];
  /** Vliegtijden vanaf Schiphol */
  flights?: { label: string; hours: string }[];
  fly?: string;
  bestTime: string;
  practical: { title: string; text: string }[];
  regions: Region[];
  packing: string[];
  /** Spullen die je juist voor dit land wilt hebben: met echte producten van bol */
  gear: ShopItem[];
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
    gear: [
      { name: "Veiligheidshesjes voor iedereen", why: "Verplicht in Frankrijk, voor elke inzittende die bij pech uitstapt.", q: "veiligheidshesje auto set" },
      { name: "CEE-verloopkabel", why: "Voor de blauwe stroompaal op bijna elke Franse camping.", q: "+cee +verloopkabel !haspel €40" },
      { name: "Elektrische koelbox", why: "Koud drinken en verse boodschappen op de lange rit naar het zuiden.", q: "elektrische koelbox 12v" },
      { name: "Waterschoenen", why: "Voor de kiezels en stenen bij rivierstrandjes in de Ardèche.", q: "waterschoenen" },
    ],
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
    gear: [
      { name: "Wereldstekker met USB", why: "Italiaanse stopcontacten zijn soms smaller: zo past alles.", q: "+wereldstekker usb" },
      { name: "Muggenstekker voor op reis", why: "De meren zijn prachtig, maar in de avond zoemt het.", q: "muggenstekker reis" },
      { name: "Koeltas", why: "Voor een picknick aan het meer of een dagje strand.", q: "+koeltas !diabetes !insuline !moedermelk !medicijn" },
      { name: "Gepolariseerde zonnebril", why: "Minder schittering op het water en op de bergweggetjes.", q: "+zonnebril gepolariseerd !nachtbril !clip" },
    ],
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
    gear: [
      { name: "Verbanddoos voor in de auto", why: "Verplicht in Oostenrijk, samen met hesjes en een gevarendriehoek.", q: "verbanddoos auto" },
      { name: "Regenponcho", why: "In de bergen kan een bui snel opkomen, ook in de zomer.", q: "regenponcho" },
      { name: "Dagrugzak voor wandelingen", why: "Licht, met plek voor drinken, een trui en de lunch.", q: "dagrugzak wandelen 20 liter" },
      { name: "Drinkfles van rvs", why: "Bijvullen bij de berghut en lang koud.", q: "drinkfles rvs" },
    ],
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
    gear: [
      { name: "Zonnebrand factor 50", why: "De Spaanse zon is fel, zeker voor kinderen.", q: "zonnebrand kinderen factor 50" },
      { name: "Waterschoenen", why: "Voor rotsige baaitjes aan de Costa Brava.", q: "waterschoenen" },
      { name: "Strandtent met UV-bescherming", why: "Je eigen schaduw op het strand, voor de kleintjes.", q: "+strandtent uv !hoofdtent !baby" },
      { name: "Zonnehoed", why: "Hoofd en nek uit de zon tijdens het middaguur.", q: "zonnehoed" },
    ],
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
    gear: [
      { name: "Regenponcho", why: "Het weer is net zo wisselend als thuis.", q: "regenponcho" },
      { name: "Dagrugzak voor wandelingen", why: "Voor de Eifel, het Sauerland of het Zwarte Woud.", q: "dagrugzak wandelen 20 liter" },
      { name: "Thermosfles", why: "Warme koffie of thee bij een frisse wandeling.", q: "thermosfles 1 liter" },
      { name: "Telefoonhouder voor de auto", why: "Navigeren over kronkelende dalwegen, handen aan het stuur.", q: "telefoonhouder auto" },
    ],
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
    gear: [
      { name: "Waterschoenen", why: "De meeste stranden zijn van kiezels of rotsen.", q: "waterschoenen" },
      { name: "Snorkelset", why: "Het heldere water is gemaakt om onder te kijken.", q: "snorkelset" },
      { name: "Waterdichte telefoonhoes", why: "Voor boottochtjes en foto's in het water.", q: "waterdichte telefoonhoes" },
      { name: "Strandtent met UV-bescherming", why: "Op de rotsen is weinig natuurlijke schaduw.", q: "+strandtent uv !hoofdtent !baby" },
    ],
    faq: [
      { q: "Hoe lang rijd je naar Kroatië?", a: "Naar Istrië ongeveer 13 uur zonder pauzes vanaf het midden van Nederland, naar Split eerder 17 uur. De meeste mensen overnachten onderweg in Duitsland of Oostenrijk." },
      { q: "Welke vignetten heb je nodig naar Kroatië?", a: "Meestal twee: een Oostenrijks vignet en een Sloveens e-vignet. Beide koop je vooraf online. In Kroatië betaal je tol per traject." },
      { q: "Zijn er zandstranden in Kroatië?", a: "Een paar, maar de meeste stranden zijn van kiezels of rotsen. Neem waterschoenen mee." },
    ],
  },
  {
    slug: "nederland",
    name: "Nederland",
    short: "Nederland",
    description: "Kamperen in Nederland: de mooiste regio's van Zeeland tot de Waddeneilanden, de beste periode, wat je vooraf regelt en een paklijst voor wisselend weer.",
    intro: "Dichtbij, geen tol en binnen een paar uur op de camping. Duinen, bossen en eilanden: kamperen in eigen land is steeds populairder.",
    image: img(38774361, "De rode vuurtoren van Texel tussen de duinen"),
    weather: { place: "Texel", lat: 53.05, lon: 4.8 },
    type: "kamperen",
    types: ["kamperen", "camper", "weekendje-weg", "gezinsvakantie"],
    shop: ["camping", "kinderen", "strand"],
    drive: [
      { label: "Veluwe", hours: "± 1 uur" },
      { label: "Zeeland", hours: "± 1,5 uur" },
      { label: "Drenthe", hours: "± 2 uur" },
    ],
    bestTime: "Van mei tot en met september. Rond Hemelvaart, Pinksteren en in de zomervakantie zijn populaire campings snel vol: reserveer dan ruim van tevoren. In juni en september is het rustiger en vaak goedkoper.",
    practical: [
      { title: "Reserveren", text: "Voor de zomer en de lange weekenden in het voorjaar boek je bij populaire campings vaak al in de winter. Buiten die periodes kun je meestal spontaan terecht." },
      { title: "Weer", text: "Het weer wisselt snel. Neem ook in de zomer een trui, regenjas en een tarp mee." },
      { title: "Natuurkampeerterreinen", text: "Wil je rust en weinig voorzieningen, kijk dan naar kleine natuurkampeerterreinen en boerencampings." },
      { title: "Waddeneilanden", text: "Naar de eilanden ga je met de boot. Reserveer de overtocht voor je auto tijdig, of laat de auto staan en neem fietsen mee." },
    ],
    regions: [
      { name: "Zeeland", text: "Strand, duinen en de Oosterschelde. Een klassieker voor gezinnen." },
      { name: "Veluwe", text: "Bossen, heide en wild. Fijn fietsen en wandelen, centraal in het land." },
      { name: "Waddeneilanden", text: "Texel, Vlieland, Terschelling: eilandgevoel zonder te vliegen." },
      { name: "Drenthe", text: "Rustig, groen en veel ruimte. Hunebedden en kleine campings." },
    ],
    packing: ["Regenjas en een warme trui", "Tarp voor droge momenten buiten", "Fietsen of fietstassen", "Windscherm voor het strand"],
    gear: [
      { name: "Tarp", why: "Droog buiten zitten als er een bui overtrekt.", q: "+tarp camping !scheerlijn !touw !haken !houder" },
      { name: "Regenponcho", why: "Het weer wisselt snel, ook midden in de zomer.", q: "regenponcho" },
      { name: "Windscherm voor het strand", why: "Aan de Noordzee staat bijna altijd wind.", q: "windscherm strand" },
      { name: "Fietstas", why: "Boodschappen en picknick mee op de fiets.", q: "+fietstas dubbel" },
    ],
    faq: [
      { q: "Wat zijn de mooiste plekken om te kamperen in Nederland?", a: "Zeeland voor strand en duinen, de Veluwe voor bos en heide, de Waddeneilanden voor rust en natuur, en Drenthe voor ruimte en kleine campings." },
      { q: "Wanneer moet je een camping in Nederland reserveren?", a: "Voor de zomervakantie, Hemelvaart en Pinksteren zo vroeg mogelijk, vaak al in de winter. In juni en september kun je meestal korter van tevoren boeken." },
      { q: "Is kamperen in Nederland leuk met slecht weer?", a: "Ja, met een tarp, goede regenkleding en een paar regenspelletjes. En omdat het dichtbij is, kun je ook makkelijk een paar dagen later gaan als de voorspelling beter is." },
    ],
  },
  {
    slug: "griekenland",
    name: "Griekenland",
    short: "Griekenland",
    description: "Op vakantie naar Griekenland: vliegtijden naar Kreta, Rhodos en Corfu, de beste reistijd, welk eiland bij je past, praktische tips en een paklijst.",
    intro: "Zon, helder water en duizenden eilanden. Van het groene Corfu tot het ruige Kreta: in drie tot vier uur vliegen ben je er.",
    image: img(36195672, "Het dorpje Assos op Kefalonia aan een turquoise baai"),
    weather: { place: "Chania (Kreta)", lat: 35.51, lon: 24.02 },
    type: "vliegvakantie",
    types: ["vliegvakantie", "strandvakantie", "gezinsvakantie", "stedentrip"],
    shop: ["strand", "comfort", "kinderen"],
    drive: [],
    flights: [
      { label: "Corfu", hours: "± 3 uur" },
      { label: "Athene", hours: "± 3¼ uur" },
      { label: "Kreta of Rhodos", hours: "± 3½ uur" },
    ],
    bestTime: "Mei, juni, september en begin oktober: warm, zee op temperatuur en rustiger. In juli en augustus wordt het vaak heet en is het op de bekende eilanden druk en duurder.",
    practical: [
      { title: "Euro en Schengen", text: "Griekenland gebruikt de euro en hoort bij Schengen. Een geldige ID-kaart is genoeg." },
      { title: "Toiletpapier", text: "Op veel plekken gooi je toiletpapier in het bakje naast de wc in plaats van in de pot. De leidingen zijn smal." },
      { title: "Drinkwater", text: "Op de meeste eilanden drink je liever water uit flessen of vult je fles bij een waterautomaat." },
      { title: "Wind en hitte", text: "In juli en augustus waait op de Cycladen vaak een stevige noordenwind (de meltemi). Op het vasteland kan het dan erg heet worden: plan uitstapjes in de ochtend." },
    ],
    regions: [
      { name: "Kreta", text: "Het grootste eiland: stranden, bergen, kloven en stadjes als Chania. Genoeg voor twee weken." },
      { name: "Rhodos en Kos", text: "Veel zon, lange stranden en een oud centrum. Fijn met kinderen." },
      { name: "Corfu en Kefalonia", text: "Groene eilanden in de Ionische Zee, met baaien en olijfgaarden." },
      { name: "Cycladen", text: "Naxos, Paros en Santorini: witte dorpjes en eilandhoppen met de veerboot." },
    ],
    packing: ["Zonnebrand met hoge factor", "Waterschoenen voor kiezelstranden", "Waterdichte telefoonhoes voor boottochtjes", "Lichte, lange kleding tegen de middagzon"],
    gear: [
      { name: "Zonnebrand factor 50", why: "De Griekse zon is fel, ook als er wind staat.", q: "zonnebrand kinderen factor 50" },
      { name: "Waterschoenen", why: "Veel baaien hebben kiezels of rotsen in het water.", q: "waterschoenen" },
      { name: "Waterdichte telefoonhoes", why: "Voor boottochtjes en foto's in het heldere water.", q: "waterdichte telefoonhoes" },
      { name: "Snorkelset", why: "Vissen kijken in de baaien, direct vanaf het strand.", q: "snorkelset" },
    ],
    faq: [
      { q: "Hoe lang vlieg je naar Griekenland?", a: "Vanaf Schiphol ongeveer 3 uur naar Corfu of Athene en zo'n 3,5 uur naar Kreta en Rhodos." },
      { q: "Wat is de beste tijd voor Griekenland?", a: "Juni en september. Het is dan warm, de zee is heerlijk en het is minder druk en goedkoper dan in juli en augustus." },
      { q: "Welk Grieks eiland past bij een gezinsvakantie?", a: "Kreta, Rhodos, Kos en Corfu hebben veel zandstranden, ondiep water en hotels met kinderfaciliteiten." },
    ],
  },
  {
    slug: "portugal",
    name: "Portugal",
    short: "Portugal",
    description: "Op vakantie naar Portugal: vliegtijden naar Faro, Lissabon en Porto, de mooiste regio's, de beste reistijd en tips voor de Algarve met de camper.",
    intro: "Gouden rotsen, de Atlantische Oceaan en sfeervolle steden. De Algarve is ook buiten de zomer mild, en geliefd bij camperaars.",
    image: img(35624520, "Turquoise zee en goudkleurige rotsen aan de kust van de Algarve", "center 65%"),
    weather: { place: "Lagos (Algarve)", lat: 37.1, lon: -8.67 },
    type: "vliegvakantie",
    types: ["vliegvakantie", "strandvakantie", "camper", "stedentrip", "gezinsvakantie"],
    shop: ["strand", "comfort", "onderweg"],
    drive: [{ label: "Algarve (camper)", hours: "± 24 uur" }],
    flights: [
      { label: "Porto", hours: "± 2½ uur" },
      { label: "Lissabon", hours: "± 2¾ uur" },
      { label: "Faro (Algarve)", hours: "± 3 uur" },
    ],
    bestTime: "April tot en met juni en september tot en met oktober. In juli en augustus is de Algarve druk. In de winter blijft het in het zuiden mild, en dan overwinteren veel camperaars er.",
    practical: [
      { title: "Tol", text: "Op een deel van de snelwegen betaal je alleen elektronisch tol, zonder tolpoortjes. Vraag bij een huurauto naar een tolkastje, of kijk vooraf hoe je achteraf betaalt." },
      { title: "Koud zeewater", text: "De Atlantische Oceaan is ook in de zomer frisser dan de Middellandse Zee. Er staan vaak golven: let op de vlaggen." },
      { title: "Couvert", text: "Brood, olijven en boter die op tafel worden gezet zijn niet gratis. Eet je ervan, dan staat het op de rekening. Laat je ze staan, dan betaal je niets." },
      { title: "Euro en Schengen", text: "Portugal gebruikt de euro en hoort bij Schengen. Een geldige ID-kaart is genoeg." },
    ],
    regions: [
      { name: "Algarve", text: "Rotskusten, grotten en baaien bij Lagos en Albufeira. Veel zon, ook in het voor- en najaar." },
      { name: "Lissabon", text: "Trams, uitzichtpunten en de stranden van Cascais op een half uur." },
      { name: "Porto en de Douro", text: "Kleurrijke stad aan de rivier en wijnterrassen in het dal." },
      { name: "Alentejo", text: "Rustige kust met lange stranden, witte dorpjes en ruimte voor de camper." },
    ],
    packing: ["Windscherm voor het strand", "Trui of vest voor de avond", "Zonnebrand met hoge factor", "Wandelschoenen voor de kustpaden"],
    gear: [
      { name: "Windscherm voor het strand", why: "Aan de Atlantische kust waait het vaker: zo lig je beschut.", q: "windscherm strand" },
      { name: "Zonnebrand factor 50", why: "De zon is sterk, ook als de wind het koel laat voelen.", q: "zonnebrand kinderen factor 50" },
      { name: "Waterdichte telefoonhoes", why: "Voor de boottocht naar de grotten van de Algarve.", q: "waterdichte telefoonhoes" },
      { name: "Gepolariseerde zonnebril", why: "Minder schittering op het water en de lichte rotsen.", q: "+zonnebril gepolariseerd !nachtbril !clip" },
    ],
    faq: [
      { q: "Hoe lang vlieg je naar Portugal?", a: "Vanaf Schiphol ongeveer 2,5 uur naar Porto en zo'n 3 uur naar Faro in de Algarve." },
      { q: "Is het zeewater in Portugal koud?", a: "Frisser dan in de Middellandse Zee, ook in de zomer. In de Algarve is het het warmst, vooral aan de oostkant." },
      { q: "Kun je in de winter met de camper naar Portugal?", a: "Ja, de Algarve is een geliefde plek om te overwinteren: overdag is het vaak aangenaam. Reserveer populaire campings op tijd." },
    ],
  },
];

export const destinationBySlug = (slug: string) => DESTINATIONS.find((d) => d.slug === slug) ?? null;
export const destinationsForType = (type: string) => DESTINATIONS.filter((d) => d.types.includes(type));

/** Korte reisregel voor kaartjes: vliegtijd bij vliegbestemmingen, anders de rijtijd. */
export function travelHint(d: Destination, withPlace = true): string {
  const fly = d.flights?.[0];
  const hop = d.type === "vliegvakantie" && fly ? { icon: "✈️", ...fly } : d.drive[0] ? { icon: "🚗", ...d.drive[0] } : fly ? { icon: "✈️", ...fly } : null;
  if (!hop) return "";
  return withPlace ? `${hop.icon} ${hop.label} ${hop.hours}` : `${hop.icon} ${hop.hours}`;
}
