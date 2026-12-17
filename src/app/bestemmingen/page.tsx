import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { WarmPlaces } from "@/components/WarmPlaces";
import { DESTINATIONS } from "@/lib/destinations";
import { breadcrumbs, jsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Bestemmingen: waar ga je deze zomer naartoe?",
  description: "Frankrijk, Italië, Oostenrijk, Spanje, Duitsland en Kroatië: rijtijden, de beste reistijd, wat je moet regelen en de mooiste regio's. Plan je reis direct.",
  path: "/bestemmingen",
  image: DESTINATIONS[0].image,
});

export default function Bestemmingen() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbs([["Bestemmingen", "/bestemmingen"]]))} />
      <section className="container-page pt-8 sm:pt-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun">Bestemmingen</p>
        <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Waar ga je naartoe?</h1>
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">De favoriete landen van Nederlanders, met rijtijden, de beste reistijd en wat je vooraf moet regelen.</p>
      </section>

      <section className="container-page pt-8">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DESTINATIONS.map((d) => (
            <li key={d.slug}>
              <Link href={`/bestemmingen/${d.slug}`} className="group relative block overflow-hidden rounded-[var(--radius-card)] bg-ink shadow-[var(--shadow-soft)]">
                <Photo img={d.image} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h2 className="font-display text-2xl font-semibold">{d.name}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-white/85">{d.intro}</p>
                  <p className="mt-2 text-xs font-semibold text-white/90">🚗 {d.drive[0].label} {d.drive[0].hours}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <WarmPlaces className="pt-14 sm:pt-20" />
    </>
  );
}
