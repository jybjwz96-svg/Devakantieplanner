import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { CategoryCard, IdeaCard } from "@/components/ShopBits";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { topProducts } from "@/lib/bolCatalog";
import { IMAGES } from "@/lib/images";
import { breadcrumbs, jsonLd, pageMeta } from "@/lib/seo";
import { SHOP, shopBySlug } from "@/lib/shop";
import { tripTypeBySlug } from "@/lib/trips";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
/** Producten en prijzen van bol elk uur vernieuwen. */
export const revalidate = 3600;
export function generateStaticParams() {
  return SHOP.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = shopBySlug((await params).slug);
  if (!c) return {};
  return pageMeta({ title: `${c.title}: handige vakantiespullen`, description: c.intro, path: `/winkel/${c.slug}`, image: IMAGES[c.image] });
}

export default async function Category({ params }: Props) {
  const c = shopBySlug((await params).slug);
  if (!c) notFound();
  const others = SHOP.filter((x) => x.slug !== c.slug).slice(0, 2);
  const products = await topProducts(c.sections.flatMap((s) => s.items.map((i) => i.q)));
  const checked = new Date().toLocaleString("nl-NL", { timeZone: "Europe/Amsterdam", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbs([["Vakantiewinkel", "/winkel"], [c.title, `/winkel/${c.slug}`]]))} />
      <section className="relative isolate overflow-hidden">
        <Photo img={IMAGES[c.image]} priority className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/40 to-ink/10" />
        <div className="container-page flex min-h-[300px] flex-col justify-end pb-10 pt-16 text-white sm:min-h-[440px]">
          <Link href="/winkel" className="text-sm font-semibold text-white/80 hover:text-white">
            ← Vakantiewinkel
          </Link>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">{c.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/90">{c.intro}</p>
        </div>
      </section>

      {c.sections.length > 1 && (
        <nav className="no-print sticky top-14 z-30 mt-6 border-b border-sand-200 bg-sand-50/95 backdrop-blur md:top-16" aria-label="Lijstjes op deze pagina">
          <div className="container-page no-scrollbar flex gap-2 overflow-x-auto py-2.5">
          {c.sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="shrink-0 rounded-full border border-sand-200 bg-white px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-sea hover:text-sea">
              {s.nav ?? s.title}
            </a>
          ))}
          </div>
        </nav>
      )}

      {c.sections.map((s) => (
        <section key={s.id} id={s.id} className="container-page scroll-mt-32 pt-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold leading-tight">{s.title}</h2>
            <p className="mt-2 text-ink-soft">{s.intro}</p>
          </div>
          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {s.items.map((item, i) => (
              <IdeaCard key={item.name} item={item} n={i + 1} product={products.get(item.q)} />
            ))}
          </ul>
        </section>
      ))}

      <section className="container-page pt-16">
        <div className="rounded-[var(--radius-card)] bg-sea-soft/70 p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Nooit meer iets vergeten</h2>
          <p className="mt-1 max-w-xl text-ink-soft">
            Maak een gratis paklijst die zich aanpast aan jullie vakantie{c.types[0] ? `, bijvoorbeeld voor een ${tripTypeBySlug(c.types[0])?.name.toLowerCase()}` : ""}.
          </p>
          <Link href={`/nieuw${c.types[0] ? `?type=${c.types[0]}` : ""}`} className="mt-5 inline-flex rounded-full bg-sea px-6 py-3 font-semibold text-white transition hover:bg-sea-dark">
            Start je planning →
          </Link>
        </div>
      </section>

      <section className="container-page pt-16">
        <h2 className="text-2xl font-semibold">Ook interessant</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {others.map((o) => (
            <CategoryCard key={o.slug} c={o} />
          ))}
        </div>
        <p className="mt-10 max-w-2xl text-sm text-ink-muted">
          {products.size > 0 && <>Prijzen en beoordelingen van bol, opgehaald op {checked}. De actuele prijs zie je bij bol. </>}
          {AFFILIATE_DISCLAIMER}
        </p>
      </section>
    </>
  );
}
