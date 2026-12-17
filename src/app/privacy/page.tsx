import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "Hoe De Vakantieplanner met je gegevens omgaat: geen account, geen e-mailadres, je planning is alleen te zien voor wie de link heeft.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <div className="container-page max-w-2xl py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">Privacy</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-ink-soft">
        <p>De Vakantieplanner werkt zonder account. We vragen geen e-mailadres, geen naam en geen wachtwoord.</p>
        <p>
          <strong className="text-ink">Je vakantie.</strong> Wat je invult (bestemming, data, paklijst, dagplanning, budget, notities en foto&apos;s) bewaren we in onze database bij Supabase in Frankfurt, zodat je reisgenoten kunnen meeplannen. Elke vakantie heeft een lange, willekeurige link. Alleen wie die link heeft, kan de vakantie openen en aanpassen. Deel de link dus alleen met mensen die mogen meeplannen.
        </p>
        <p>
          <strong className="text-ink">Foto&apos;s.</strong> Foto&apos;s worden op je apparaat verkleind en daarna opgeslagen. Ze zijn te bekijken via hun eigen, niet te raden webadres. Zet er geen foto&apos;s in die niemand anders mag zien.
        </p>
        <p>
          <strong className="text-ink">Documenten.</strong> Tickets en bevestigingen die je toevoegt, zijn net als foto&apos;s te openen via hun eigen, niet te raden webadres, en dus voor iedereen met de link van je vakantie. Zet er geen kopie van je paspoort of andere gevoelige papieren in.
        </p>
        <p>
          <strong className="text-ink">Weer.</strong> Om het weer te tonen zoeken we je bestemming op bij OpenStreetMap (Nominatim) en halen we de verwachting op bij het Noorse weerinstituut MET Norway. Dat gaat via onze eigen server: zij krijgen alleen de plaatsnaam en de coördinaten te zien, niet wie je bent.
        </p>
        <p>
          <strong className="text-ink">Op je apparaat.</strong> In de opslag van je browser houden we bij welke vakanties je hebt geopend, zodat je ze terugvindt onder Mijn vakanties. We gebruiken geen tracking-cookies.
        </p>
        <p>
          <strong className="text-ink">Partnerlinks.</strong> Klik je op een knop naar bol of Amazon, dan ga je naar hun website en gelden hun privacy- en cookieregels. Via die partnerlinks kunnen wij een kleine vergoeding krijgen; jij betaalt niets extra.
        </p>
      </div>
    </div>
  );
}
