import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <div className="container-page max-w-2xl py-10">
      <h1 className="text-3xl font-semibold">Privacy</h1>
      <div className="mt-6 space-y-4 text-ink-soft">
        <p>De Vakantieplanners werkt zonder account. Je paklijst en vinkjes worden alleen op je eigen apparaat bewaard, in de opslag van je browser. Wij krijgen ze niet te zien.</p>
        <p>Deel je een planning, dan zit alles in de link zelf. Alleen wie de link heeft, kan de planning openen.</p>
        <p>Klik je op een knop naar bol of Amazon, dan ga je naar hun website en gelden hun privacy- en cookieregels. Via die partnerlinks kunnen wij een kleine vergoeding krijgen; jij betaalt niets extra.</p>
      </div>
    </div>
  );
}
