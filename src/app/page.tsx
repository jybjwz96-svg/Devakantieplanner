import Link from "next/link";
import { TRIPS } from "@/lib/trips";

const STEPS = [
  { emoji: "🧭", title: "Kies je vakantie", text: "Kamperen, wintersport of een strandvakantie." },
  { emoji: "👨‍👩‍👧", title: "Vul in wie er meegaan", text: "Aantal personen, nachten, hond mee, auto of vliegtuig." },
  { emoji: "✅", title: "Vink af en deel", text: "Je lijst blijft bewaard en deel je met één link." },
];

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-sea-soft to-sand-50">
        <div className="container-page py-14 sm:py-20">
          <div className="max-w-2xl animate-fade-up">
            <p className="mb-3 inline-block rounded-full bg-white/70 px-3 py-1 text-sm font-medium text-sea-dark">☀️ 100% gratis · geen account nodig</p>
            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
              Jouw vakantie. <span className="text-sea">Onze planning.</span>
            </h1>
            <p className="mt-4 text-lg text-ink-soft">
              Een slimme paklijst en planning die zich aanpast aan jullie gezelschap. Nooit meer de opladers, zonnebrand of het paspoort vergeten.
            </p>
            <Link href="#kies" className="mt-6 inline-block rounded-full bg-sun px-6 py-3 font-medium text-white shadow-[var(--shadow-soft)] hover:opacity-90">
              Start met plannen
            </Link>
          </div>
        </div>
      </section>

      <section id="kies" className="container-page scroll-mt-24 py-10">
        <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">Wat voor vakantie wordt het?</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {TRIPS.map((t) => (
            <Link
              key={t.slug}
              href={`/vakanties/${t.slug}`}
              className="group rounded-[var(--radius-card)] border border-sand-200 bg-white p-6 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:border-sea"
            >
              <span className="text-4xl" aria-hidden>
                {t.emoji}
              </span>
              <h3 className="mt-3 text-xl font-semibold group-hover:text-sea">{t.name}</h3>
              <p className="mt-1 text-sm text-ink-soft">{t.short}</p>
              <p className="mt-4 text-sm font-medium text-sea">Maak je paklijst →</p>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-muted">Binnenkort meer: roadtrip, stedentrip, camper en festival.</p>
      </section>

      <section id="hoe-werkt-het" className="container-page py-10">
        <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">Zo werkt het</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-[var(--radius-card)] bg-sand-100 p-6">
              <span className="text-3xl" aria-hidden>
                {s.emoji}
              </span>
              <h3 className="mt-3 font-semibold">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-1 text-sm text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
