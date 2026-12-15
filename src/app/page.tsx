import Link from "next/link";
import { ContinueTrips } from "@/components/ContinueTrips";
import { IconArrow, IconCalendar, IconCamera, IconCheck, IconSuitcase, IconSun, IconTicket, IconUsers, IconWallet } from "@/components/Icons";
import { Photo } from "@/components/Photo";
import { CategoryCard } from "@/components/ShopBits";
import { IMAGES, typeImage } from "@/lib/images";
import { SHOP } from "@/lib/shop";
import { TRIPS } from "@/lib/trips";

const FEATURES = [
  { Icon: IconSuitcase, title: "Paklijst per persoon", text: "Iedereen een eigen lijstje, plus de gezamenlijke spullen. Past zich aan op wie er meegaan." },
  { Icon: IconCalendar, title: "Kalender en aftellen", text: "To-do's, boekingen en uitjes op een rij, en met één tik in je eigen agenda." },
  { Icon: IconTicket, title: "Boekingen en tickets", text: "Boekingsnummers, bevestigingen en tickets altijd bij de hand." },
  { Icon: IconSun, title: "Weer op je bestemming", text: "De verwachting voor je reisdagen, met tips voor je paklijst." },
  { Icon: IconWallet, title: "Budget in de gaten", text: "Wat geef je uit aan vervoer, verblijf, eten en uitjes?" },
  { Icon: IconUsers, title: "Samen plannen", text: "Deel één link. Iedereen kijkt mee, vinkt af en voegt ideeën toe." },
];

export default function Home() {
  const lists = SHOP.flatMap((c) => c.sections.slice(0, 1).map((s) => ({ c, s }))).slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink">
        <Photo img={IMAGES.hero} priority className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/75 via-ink/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink/50 to-transparent" />
        <div className="container-page grid min-h-[620px] items-center gap-12 py-16 sm:min-h-[700px] lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="max-w-2xl animate-fade-up text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sun-bright">Jouw vakantieplatform</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.02] drop-shadow-sm sm:text-7xl">Jouw vakantie begint hier.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
              Van de eerste vakantiekriebels tot de laatste ingepakte koffer. Plan alles op één plek, samen met je reisgenoten.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/nieuw" className="inline-flex items-center justify-center gap-2 rounded-full bg-sun px-8 py-4 text-lg font-semibold text-white shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-sun-dark">
                Start jouw vakantieplanning <IconArrow className="h-5 w-5" />
              </Link>
              <Link href="#types" className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 py-4 font-semibold text-white backdrop-blur transition hover:bg-white/20">
                Bekijk vakantietypes
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
              {["Helemaal gratis", "Geen account nodig", "Samen plannen via één link"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-white/20">
                    <IconCheck className="h-3 w-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <HeroPreview />
        </div>
      </section>

      <ContinueTrips />

      {/* Vakantietypes */}
      <section id="types" className="scroll-mt-20 pt-20">
        <div className="container-page">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun">Kies jouw vakantietype</p>
          <h2 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Waar gaat de reis naartoe?</h2>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">Elk type krijgt een eigen slimme paklijst, planning en tips. Alles kun je daarna zelf aanpassen.</p>
        </div>
        <div className="no-scrollbar mx-auto mt-10 flex max-w-[72rem] snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-5">
          {TRIPS.map((t) => (
            <Link key={t.slug} href={`/nieuw?type=${t.slug}`} className="group relative block w-[78%] shrink-0 snap-center overflow-hidden rounded-[1.5rem] bg-ink shadow-[var(--shadow-soft)] sm:w-auto">
              <Photo img={typeImage(t.slug)} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 45vw, 78vw" className="aspect-[3/4] w-full transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white lg:p-4">
                <h3 className="font-display text-2xl font-semibold leading-tight lg:text-[1.2rem]">{t.name}</h3>
                <p className="mt-1 text-sm text-white/85 lg:text-xs">{t.short}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-ink transition group-hover:bg-sun group-hover:text-white lg:mt-3 lg:px-3 lg:py-1.5 lg:text-xs">
                  Plannen <IconArrow className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Wat het platform kan */}
      <section className="container-page pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <Photo img={IMAGES.gezinsvakantie} sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[4/5] w-full rounded-[2rem] shadow-[var(--shadow-lift)] sm:aspect-[5/4] lg:aspect-[4/5]" />
            <div className="absolute -bottom-6 right-4 w-52 rotate-2 rounded-2xl bg-white p-2 shadow-[var(--shadow-lift)] sm:right-8 sm:w-64">
              <Photo img={IMAGES.stedentrip} sizes="256px" className="aspect-[4/3] w-full rounded-xl" />
              <p className="px-2 pb-1 pt-2 text-sm font-semibold">Wo 15:00 · Stadswandeling</p>
              <p className="px-2 pb-1 text-xs text-ink-muted">Dagplanning met foto, tijd en kosten</p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun">Alles op één plek</p>
            <h2 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Meer dan een paklijst</h2>
            <p className="mt-3 text-lg text-ink-soft">Elke vakantie krijgt een eigen reisdashboard. Zo voelt plannen al een beetje als vakantie.</p>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2">
              {FEATURES.map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sea-soft text-sea">
                    <Icon />
                  </span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-ink-soft">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Link href="/nieuw" className="mt-9 inline-flex items-center gap-2 rounded-full bg-sea px-7 py-3.5 font-semibold text-white transition hover:bg-sea-dark">
              Maak je reisdashboard <IconArrow />
            </Link>
          </div>
        </div>
      </section>

      {/* Vakantiewinkel */}
      <section className="mt-24 bg-sand-100/70 py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun">Vakantiewinkel</p>
              <h2 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Handige spullen, slimme ideeën</h2>
              <p className="mt-3 text-lg text-ink-soft">Zorgvuldig gekozen lijstjes voor onderweg, op de camping en aan het strand.</p>
            </div>
            <Link href="/winkel" className="inline-flex items-center gap-2 font-semibold text-sea hover:text-sea-dark">
              Alle categorieën <IconArrow />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {SHOP.slice(0, 3).map((c) => (
              <CategoryCard key={c.slug} c={c} />
            ))}
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {lists.map(({ c, s }) => (
              <Link key={s.id} href={`/winkel/${c.slug}#${s.id}`} className="group rounded-[var(--radius-card)] border border-sand-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]">
                <p className="text-xs font-semibold uppercase tracking-wide text-sun">{c.title}</p>
                <p className="mt-2 font-display text-xl font-semibold leading-snug group-hover:text-sea">{s.title}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-sea">
                  Lees het lijstje <IconArrow />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Zo werkt het */}
      <section id="zo-werkt-het" className="container-page scroll-mt-20 pt-24">
        <h2 className="text-4xl font-semibold sm:text-5xl">Zo werkt het</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {[
            ["Maak je vakantie aan", "Kies het type, vul in waar je heen gaat, wanneer en met wie. Klaar in een minuut."],
            ["Plan en pak in", "Je krijgt meteen een slimme paklijst, to-do's met data, een kalender en een dagplanning."],
            ["Deel met je reisgenoten", "Stuur de link. Samen afvinken, uitjes toevoegen en foto's verzamelen."],
          ].map(([title, text], i) => (
            <li key={title} className="border-t-2 border-sea pt-6">
              <span className="font-display text-5xl font-semibold text-sand-300">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-xl font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Afsluiter */}
      <section className="container-page pt-24">
        <div className="relative isolate overflow-hidden rounded-[2rem] px-6 py-20 text-center text-white sm:px-12 sm:py-28">
          <Photo img={IMAGES.heroAlt} sizes="100vw" className="absolute inset-0 -z-10 h-full w-full" />
          <div className="absolute inset-0 -z-10 bg-ink/45" />
          <h2 className="mx-auto max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">Waar gaat jouw volgende reis heen?</h2>
          <p className="mx-auto mt-4 max-w-lg text-lg text-white/90">Begin vandaag met plannen. Gratis, en je hebt geen account nodig.</p>
          <Link href="/nieuw" className="mt-8 inline-flex items-center gap-2 rounded-full bg-sun px-8 py-4 text-lg font-semibold text-white shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-sun-dark">
            Start jouw vakantieplanning <IconArrow className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  );
}

/** Voorbeeld van het reisdashboard: laat zien wat je krijgt. */
function HeroPreview() {
  return (
    <div className="relative mx-auto hidden w-full max-w-sm lg:block" aria-hidden>
      <div className="animate-float rounded-[1.75rem] bg-white p-4 text-ink shadow-[var(--shadow-lift)]">
        <div className="relative h-40 overflow-hidden rounded-2xl">
          <Photo img={IMAGES.kamperen} sizes="380px" className="h-full w-full" alt="" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white">
            <p className="font-display text-lg font-semibold">Zomer in de Alpen</p>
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
            <p className="font-display text-xl font-semibold leading-8">€1.840</p>
            <p className="text-[11px] text-ink-soft">budget</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2.5 text-sm">
          {[
            ["Tent opzetten in de tuin", true],
            ["Paspoorten checken", true],
            ["Gasfles laten vullen", false],
          ].map(([t, done]) => (
            <li key={t as string} className="flex items-center gap-2.5">
              <span className={`grid h-5 w-5 place-items-center rounded-md ${done ? "bg-sea text-white" : "border-2 border-sand-300"}`}>{done && <IconCheck className="h-3 w-3" />}</span>
              <span className={done ? "text-ink-muted line-through" : ""}>{t}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -bottom-20 -right-10 w-40 rotate-6 rounded-2xl bg-white p-2 text-ink shadow-[var(--shadow-lift)]">
        <Photo img={IMAGES.strandvakantie} sizes="176px" className="aspect-[4/3] w-full rounded-xl" alt="" />
        <p className="mt-1.5 flex items-center gap-1 px-1 text-xs font-semibold">
          <IconCamera className="h-3.5 w-3.5" />
          Moodboard
        </p>
      </div>
    </div>
  );
}
