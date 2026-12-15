import type { Metadata } from "next";
import Link from "next/link";
import { ForYourTrip } from "@/components/ForYourTrip";
import { IconArrow } from "@/components/Icons";
import { Photo } from "@/components/Photo";
import { WarmPlaces } from "@/components/WarmPlaces";
import { IMAGES, typeImage } from "@/lib/images";
import { SHOP } from "@/lib/shop";
import { TRIPS } from "@/lib/trips";

export const metadata: Metadata = {
  title: "Inspiratie: tips en paklijsten per soort vakantie",
  description: "Kamperen, strand, wintersport, roadtrip of stedentrip: per soort vakantie een complete paklijst, wat je wanneer regelt en handige spullen.",
  alternates: { canonical: "/inspiratie" },
};

export default function Inspiratie() {
  const lists = SHOP.flatMap((c) => c.sections.map((s) => ({ c, s })));
  return (
    <>
      <section className="container-page pt-8 sm:pt-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun">Inspiratie</p>
        <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Waar heb jij zin in?</h1>
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">Per soort vakantie: wat neem je mee, wat regel je wanneer en wat is handig om te hebben.</p>
      </section>

      <ForYourTrip mode="inspiratie" />

      <section className="container-page pt-10">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {TRIPS.map((t) => (
            <li key={t.slug}>
              <Link href={`/vakanties/${t.slug}`} className="group relative block overflow-hidden rounded-[1.25rem] bg-ink shadow-[var(--shadow-soft)]">
                <Photo img={typeImage(t.slug)} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" className="aspect-[4/5] w-full transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                  <h2 className="font-display text-lg font-semibold leading-tight sm:text-xl">{t.name}</h2>
                  <p className="mt-0.5 line-clamp-2 text-xs text-white/85 sm:text-sm">{t.short}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <WarmPlaces className="pt-14" />

      <section className="container-page pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl font-semibold">Lijstjes uit de vakantiewinkel</h2>
          <Link href="/winkel" className="inline-flex items-center gap-1.5 font-semibold text-sea hover:text-sea-dark">
            Naar de winkel <IconArrow />
          </Link>
        </div>
        <ul className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {lists.map(({ c, s }) => (
            <li key={s.id}>
              <Link href={`/winkel/${c.slug}#${s.id}`} className="group flex h-full gap-4 rounded-[var(--radius-card)] border border-sand-200 bg-white p-3 transition hover:border-sand-300 hover:shadow-[var(--shadow-soft)]">
                <Photo img={IMAGES[c.image]} sizes="96px" className="h-20 w-20 shrink-0 rounded-xl" alt="" />
                <span className="flex flex-col justify-center">
                  <span className="text-xs font-semibold uppercase tracking-wide text-sun">{c.title}</span>
                  <span className="mt-1 font-semibold leading-snug group-hover:text-sea">{s.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
