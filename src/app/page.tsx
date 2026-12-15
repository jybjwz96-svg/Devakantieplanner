import Link from "next/link";
import { ContinueTrips } from "@/components/ContinueTrips";
import { Scene } from "@/components/Scene";
import { TRIPS } from "@/lib/trips";

const FEATURES = [
  { emoji: "🧳", title: "Paklijst per persoon", text: "Iedereen zijn eigen lijstje, plus de gezamenlijke spullen. Past zich aan op wie er meegaan." },
  { emoji: "🗓️", title: "Kalender en aftellen", text: "Hoeveel nachtjes slapen nog? Alle to-do's, boekingen en uitjes in één kalender, ook in je eigen agenda." },
  { emoji: "🎫", title: "Boekingen en tickets", text: "Camping, vlucht en huurauto met boekingsnummers, plus een map voor tickets en bevestigingen." },
  { emoji: "🌦️", title: "Weer op je bestemming", text: "De verwachting voor je reisdagen, met tips voor je paklijst als er regen of hitte aankomt." },
  { emoji: "🗺️", title: "Plannen per dag", text: "Zet uitjes en activiteiten op een tijdlijn, met foto, tijd en kosten." },
  { emoji: "📸", title: "Moodboard en foto's", text: "Verzamel inspiratie en vakantiefoto's in een mooie collage." },
  { emoji: "💶", title: "Budget in de gaten", text: "Wat geef je uit aan vervoer, verblijf, eten en uitjes? Eén duidelijk overzicht." },
  { emoji: "👫", title: "Samen plannen", text: "Deel één link. Iedereen kijkt mee, vinkt af en voegt ideeën toe. Live." },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <Scene type="strandvakantie" className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/70 via-ink/35 to-transparent" />
        <div className="container-page grid min-h-[560px] items-center gap-10 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="max-w-xl animate-fade-up text-white">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium backdrop-blur">
              ☀️ Gratis · zonder account · samen plannen
            </p>
            <h1 className="text-5xl font-semibold leading-[1.05] drop-shadow-sm sm:text-6xl">Jouw vakantie begint hier.</h1>
            <p className="mt-5 text-lg leading-relaxed text-white/90 sm:text-xl">Van de eerste vakantiekriebels tot de laatste ingepakte koffer. Plan alles op één plek.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/nieuw" className="inline-flex items-center gap-2 rounded-full bg-sun px-7 py-4 text-lg font-semibold text-white shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-sun-dark">
                Start jouw vakantieplanning <span aria-hidden>→</span>
              </Link>
              <Link href="#types" className="inline-flex items-center rounded-full bg-white/15 px-6 py-4 font-semibold text-white backdrop-blur transition hover:bg-white/25">
                Bekijk vakantietypes
              </Link>
            </div>
          </div>
          <HeroPreview />
        </div>
      </section>

      <ContinueTrips />

      {/* Types */}
      <section id="types" className="container-page scroll-mt-20 py-16">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-sun">Stap 1</p>
          <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Kies jouw vakantietype</h2>
          <p className="mt-2 text-ink-soft">Elk type heeft een eigen slimme paklijst en planning. Je kunt alles daarna zelf aanpassen.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-5">
          {TRIPS.map((t) => (
            <article
              key={t.slug}
              className="group relative overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)] transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Scene type={t.slug} label={`Illustratie ${t.name}`} className="h-full w-full transition duration-700 group-hover:scale-105" />
                <span className="absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-base shadow-sm sm:left-3 sm:top-3 sm:h-10 sm:w-10 sm:text-xl" aria-hidden>
                  {t.emoji}
                </span>
              </div>
              <div className="p-3 sm:p-4">
                <h3 className="text-base font-semibold sm:text-lg">
                  <Link href={`/nieuw?type=${t.slug}`} className="after:absolute after:inset-0">
                    {t.name}
                  </Link>
                </h3>
                <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">{t.short}</p>
                <p className="mt-2 text-xs font-semibold text-sea transition group-hover:translate-x-1 sm:mt-3 sm:text-sm">Plan deze vakantie →</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Wat kan het */}
      <section className="bg-sea-soft/60 py-16">
        <div className="container-page">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-sun">Alles op één plek</p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Meer dan een paklijst</h2>
            <p className="mt-2 text-ink-soft">Een persoonlijk reisdashboard voor elke vakantie. Zo voelt plannen al een beetje als vakantie.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl text-2xl ${["bg-sun-soft", "bg-sea-soft", "bg-sand-100"][i % 3]}`} aria-hidden>
                  {f.emoji}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Zo werkt het */}
      <section id="zo-werkt-het" className="container-page scroll-mt-20 py-16">
        <h2 className="text-3xl font-semibold sm:text-4xl">Zo werkt het</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ["1", "Maak je vakantie aan", "Kies het type, vul in waar je heen gaat, wanneer en met wie. Klaar in een minuut."],
            ["2", "Plan en pak in", "Je krijgt meteen een slimme paklijst, een to-do-lijst met data en een dagplanning."],
            ["3", "Deel met je reisgenoten", "Stuur de link. Samen afvinken, ideeën toevoegen en foto's verzamelen."],
          ].map(([n, title, text]) => (
            <li key={n} className="relative rounded-[var(--radius-card)] border border-sand-200 bg-white p-6">
              <span className="font-display text-5xl font-semibold text-sun-bright">{n}</span>
              <h3 className="mt-2 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Afsluiter */}
      <section className="container-page">
        <div className="relative isolate overflow-hidden rounded-[2rem] px-6 py-16 text-center text-white sm:px-12">
          <Scene type="kamperen" className="absolute inset-0 -z-10 h-full w-full" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-sea-dark/85 via-sea-dark/50 to-sea/20" />
          <h2 className="text-3xl font-semibold sm:text-4xl">Waar gaat jouw volgende reis heen?</h2>
          <p className="mx-auto mt-3 max-w-lg text-white/90">Begin vandaag met plannen. Het is gratis en je hebt geen account nodig.</p>
          <Link href="/nieuw" className="mt-7 inline-flex items-center gap-2 rounded-full bg-sun px-7 py-4 text-lg font-semibold text-white shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-sun-dark">
            Start jouw vakantieplanning <span aria-hidden>→</span>
          </Link>
        </div>
      </section>
    </>
  );
}

/** Voorbeeld van het reisdashboard (laat zien wat je krijgt). */
function HeroPreview() {
  return (
    <div className="relative mx-auto hidden w-full max-w-sm lg:block" aria-hidden>
      <div className="animate-float rounded-[1.75rem] bg-white p-4 shadow-[var(--shadow-lift)]">
        <div className="relative h-36 overflow-hidden rounded-2xl">
          <Scene type="kamperen" className="h-full w-full" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-white">
            <p className="font-display text-lg font-semibold">Zomer in de Ardèche</p>
            <p className="text-xs opacity-90">12 – 26 juli · 4 personen</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-sun-soft p-2">
            <p className="font-display text-2xl font-semibold text-sun-dark">23</p>
            <p className="text-[11px] text-ink-soft">nachtjes slapen</p>
          </div>
          <div className="rounded-xl bg-sea-soft p-2">
            <p className="font-display text-2xl font-semibold text-sea-dark">68%</p>
            <p className="text-[11px] text-ink-soft">ingepakt</p>
          </div>
          <div className="rounded-xl bg-sand-100 p-2">
            <p className="font-display text-2xl font-semibold">€1.840</p>
            <p className="text-[11px] text-ink-soft">budget</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {[
            ["✓", "Tent opzetten in de tuin", true],
            ["✓", "Paspoorten checken", true],
            ["", "Gasfles laten vullen", false],
          ].map(([m, t, done]) => (
            <li key={t as string} className="flex items-center gap-2">
              <span className={`grid h-5 w-5 place-items-center rounded-md text-xs ${done ? "bg-sea text-white" : "border-2 border-sand-300"}`}>{m}</span>
              <span className={done ? "text-ink-muted line-through" : ""}>{t}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -bottom-20 -left-16 w-40 rotate-[-6deg] rounded-2xl bg-white p-2 shadow-[var(--shadow-lift)]">
        <div className="h-24 overflow-hidden rounded-xl">
          <Scene type="gezinsvakantie" className="h-full w-full" />
        </div>
        <p className="mt-1.5 px-1 text-xs font-medium">Woe · Dagje pretpark 🎢</p>
      </div>
    </div>
  );
}
