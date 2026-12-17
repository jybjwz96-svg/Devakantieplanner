import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LegacyImport } from "@/components/LegacyImport";
import { Scene } from "@/components/Scene";
import { CategoryCard } from "@/components/ShopBits";
import { destinationsForType } from "@/lib/destinations";
import { guidesForType } from "@/lib/guides";
import { shopForType } from "@/lib/shop";
import { breadcrumbs, jsonLd, pageMeta } from "@/lib/seo";
import { typeImage } from "@/lib/images";
import { TRIPS, tripTypeBySlug, visibleCategories, visibleTimeline } from "@/lib/trips";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return TRIPS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const type = tripTypeBySlug((await params).slug);
  if (!type) return {};
  return pageMeta({
    title: `Paklijst ${type.slug === "kamperen" ? "kamperen" : type.name.toLowerCase()}: complete checklist en planning`,
    description: `${type.intro} Gratis, zonder account, met paklijst per persoon en samen afvinken.`,
    path: `/vakanties/${type.slug}`,
    image: typeImage(type.slug),
  });
}

export default async function TypePage({ params }: Props) {
  const type = tripTypeBySlug((await params).slug);
  if (!type) notFound();
  const cats = visibleCategories(type, type.defaults);
  const timeline = visibleTimeline(type, type.defaults);
  const s = type.defaults;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbs([["Inspiratie", "/inspiratie"], [`Paklijst ${type.name.toLowerCase()}`, `/vakanties/${type.slug}`]]))} />
      <LegacyImport slug={type.slug} />
      <section className="relative isolate overflow-hidden">
        <Scene type={type.slug} label={type.name} priority className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/70 via-ink/35 to-transparent" />
        <div className="container-page py-20 text-white sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun-bright">{type.name}</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold sm:text-5xl">Paklijst {type.name.toLowerCase()}</h1>
          <p className="mt-3 max-w-xl text-lg text-white/90">{type.intro}</p>
          <Link href={`/nieuw?type=${type.slug}`} className="mt-7 inline-flex items-center gap-2 rounded-full bg-sun px-7 py-4 text-lg font-semibold text-white shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-sun-dark">
            Maak jouw eigen lijst <span aria-hidden>→</span>
          </Link>
          <p className="mt-3 text-sm text-white/80">Past zich aan op jullie gezelschap · paklijst per persoon · samen afvinken</p>
        </div>
      </section>

      <section className="container-page py-12">
        <h2 className="text-2xl font-semibold sm:text-3xl">Voorbeeld: wat neem je mee?</h2>
        <p className="mt-1 text-ink-soft">
          Voor {s.adults} volwassenen{s.kids ? ` en ${s.kids} kinderen` : ""}, {s.nights} nachten. In je eigen planner rekent de lijst mee met jullie situatie.
        </p>
        <div className="mt-6 columns-1 gap-5 md:columns-2 lg:columns-3 [&>*]:mb-5">
          {cats.map((c) => (
            <div key={c.id} className="break-inside-avoid rounded-[var(--radius-card)] border border-sand-200 bg-white p-5">
              <h3 className="text-lg font-semibold">
                <span aria-hidden>{c.emoji}</span> {c.title}
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {c.items.map((i) => (
                  <li key={i.id} className="flex gap-2">
                    <span className="text-sea" aria-hidden>
                      ○
                    </span>
                    <span>
                      {i.name}
                      {i.qty && <span className="ml-1.5 text-ink-muted">{i.qty.text(s)}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page">
        <h2 className="text-2xl font-semibold sm:text-3xl">Wat moet je wanneer regelen?</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {timeline.map((ph) => (
            <div key={ph.id} className="rounded-[var(--radius-card)] bg-sand-100 p-5">
              <h3 className="font-semibold">{ph.title}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-ink-soft">
                {ph.tasks.map((t) => (
                  <li key={t.id}>{t.name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {shopForType(type.slug).length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-semibold sm:text-3xl">Handig voor deze vakantie</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {shopForType(type.slug)
                .slice(0, 3)
                .map((c) => (
                  <CategoryCard key={c.slug} c={c} />
                ))}
            </div>
          </div>
        )}
        {destinationsForType(type.slug).length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-semibold sm:text-3xl">Populaire bestemmingen</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {destinationsForType(type.slug).map((d) => (
                <li key={d.slug}>
                  <Link href={`/bestemmingen/${d.slug}`} className="inline-block rounded-full border border-sand-200 bg-white px-4 py-2 font-semibold transition hover:border-sea hover:text-sea">
                    {type.name} {d.name} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {guidesForType(type.slug).length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-semibold sm:text-3xl">Gidsen</h2>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {guidesForType(type.slug).map((g) => (
                <li key={g.slug}>
                  <Link href={`/gidsen/${g.slug}`} className="block rounded-2xl border border-sand-200 bg-white p-4 font-semibold transition hover:border-sea hover:text-sea">
                    {g.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-12 text-center">
          <Link href={`/nieuw?type=${type.slug}`} className="inline-flex items-center gap-2 rounded-full bg-sun px-7 py-4 font-semibold text-white shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:bg-sun-dark">
            Start jouw {type.name.toLowerCase()} →
          </Link>
        </div>
      </section>
    </>
  );
}
