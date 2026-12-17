import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { CategoryCard, IdeaCard } from "@/components/ShopBits";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { topProducts } from "@/lib/bolCatalog";
import { destinationBySlug } from "@/lib/destinations";
import { GUIDES, guideBySlug } from "@/lib/guides";
import { IMAGES, pexels } from "@/lib/images";
import { shopBySlug } from "@/lib/shop";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { tripTypeBySlug } from "@/lib/trips";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
/** Producten en prijzen van bol elk uur vernieuwen. */
export const revalidate = 3600;
export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  const meta = pageMeta({ title: g.title, description: g.description, path: `/gidsen/${g.slug}`, image: IMAGES[g.image], type: "article" });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", modifiedTime: g.updated } };
}

const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });

export default async function GuidePage({ params }: Props) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const type = tripTypeBySlug(g.type);
  const country = g.country ? destinationBySlug(g.country) : null;
  const shops = g.shop.map(shopBySlug).filter((c) => c !== null && c !== undefined);
  const more = GUIDES.filter((x) => x.slug !== g.slug).sort((a, b) => Number(b.type === g.type) - Number(a.type === g.type)).slice(0, 3);
  const url = `${SITE_URL}/gidsen/${g.slug}`;
  const products = g.gear?.length ? await topProducts(g.gear.map((i) => i.q)) : new Map();

  // Gestructureerde gegevens: Google begrijpt dan dat dit een artikel is, met veelgestelde vragen en een kruimelpad.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: g.title,
      description: g.description,
      image: pexels(IMAGES[g.image].id, 1200),
      dateModified: g.updated,
      datePublished: g.updated,
      inLanguage: "nl-NL",
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "De Vakantieplanner", url: SITE_URL },
      publisher: { "@type": "Organization", name: "De Vakantieplanner", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Gidsen", item: `${SITE_URL}/gidsen` },
        { "@type": "ListItem", position: 3, name: g.title, item: url },
      ],
    },
  ];

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="relative isolate overflow-hidden">
        <Photo img={IMAGES[g.image]} priority className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/40 to-ink/10" />
        <div className="container-page flex min-h-[300px] max-w-3xl flex-col justify-end pb-8 pt-16 text-white sm:min-h-[400px]">
          <nav aria-label="Kruimelpad" className="text-sm text-white/80">
            <Link href="/gidsen" className="hover:text-white">
              Gidsen
            </Link>{" "}
            › {type?.name}
          </nav>
          <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-5xl">{g.title}</h1>
          <p className="mt-3 text-sm text-white/85">
            {g.minutes} minuten lezen · Bijgewerkt op <time dateTime={g.updated}>{fmt(g.updated)}</time>
          </p>
        </div>
      </header>

      <div className="container-page max-w-3xl pt-8">
        <p className="text-lg leading-relaxed text-ink-soft">{g.intro}</p>

        <nav aria-label="Inhoud" className="mt-6 rounded-2xl bg-sand-100 p-5">
          <p className="text-sm font-semibold">In deze gids</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-sea">
            {g.sections.map((s, i) => (
              <li key={s.h}>
                <a href={`#d${i + 1}`} className="hover:underline">
                  {s.h}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {g.sections.map((s, i) => (
          <section key={s.h} id={`d${i + 1}`} className="scroll-mt-20 pt-9">
            <h2 className="text-2xl font-semibold leading-tight">{s.h}</h2>
            {s.p?.map((t) => (
              <p key={t.slice(0, 30)} className="mt-3 leading-relaxed text-ink-soft">
                {t}
              </p>
            ))}
            {s.list && (
              <ul className="mt-3 space-y-2">
                {s.list.map((t) => (
                  <li key={t} className="flex gap-3 leading-relaxed text-ink-soft">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {i === 1 && type && (
              <Link href={`/nieuw?type=${type.slug}${country ? `&bestemming=${encodeURIComponent(country.name)}` : ""}`} className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-sea p-5 text-white transition hover:bg-sea-dark">
                <span>
                  <span className="block font-semibold">Maak je eigen paklijst voor een {type.name.toLowerCase()}{country ? ` in ${country.name}` : ""}</span>
                  <span className="block text-sm text-white/85">Gratis, zonder account, per persoon af te vinken.</span>
                </span>
                <span className="text-2xl" aria-hidden>
                  →
                </span>
              </Link>
            )}
          </section>
        ))}

        <section className="pt-12">
          <h2 className="text-2xl font-semibold">Veelgestelde vragen</h2>
          <div className="mt-4 divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white">
            {g.faq.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                  {f.q}
                  <span className="text-xl text-sea transition group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-2 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {g.gear?.length ? (
        <section className="container-page pt-14">
          <h2 className="text-2xl font-semibold">Handige spullen uit deze gids</h2>
          <ul className="no-scrollbar -mx-5 mt-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 [&>*]:w-[78%] [&>*]:shrink-0 [&>*]:snap-center sm:[&>*]:w-auto">
            {g.gear.map((item, i) => (
              <IdeaCard key={item.name} item={item} n={i + 1} product={products.get(item.q)} />
            ))}
          </ul>
          {shops.length > 0 && (
            <p className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-ink-muted">Meer in de winkel:</span>
              {shops.map((c) => (
                <Link key={c!.slug} href={`/winkel/${c!.slug}`} className="rounded-full border border-sand-200 bg-white px-3.5 py-1.5 font-semibold transition hover:border-sea hover:text-sea">
                  {c!.title}
                </Link>
              ))}
            </p>
          )}
          <p className="mt-4 max-w-2xl text-xs text-ink-muted">
            {products.size > 0 && <>Prijzen en beoordelingen van bol. De actuele prijs zie je bij bol. </>}
            {AFFILIATE_DISCLAIMER}
          </p>
        </section>
      ) : (
        shops.length > 0 && (
          <section className="container-page pt-14">
            <h2 className="text-2xl font-semibold">Handige spullen</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {shops.map((c) => (
                <CategoryCard key={c!.slug} c={c!} />
              ))}
            </div>
          </section>
        )
      )}

      <section className="container-page pt-14">
        <h2 className="text-2xl font-semibold">Meer gidsen</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {more.map((m) => (
            <li key={m.slug}>
              <Link href={`/gidsen/${m.slug}`} className="group flex h-full gap-3 rounded-[var(--radius-card)] border border-sand-200 bg-white p-3 transition hover:shadow-[var(--shadow-soft)]">
                <Photo img={IMAGES[m.image]} sizes="96px" className="h-20 w-20 shrink-0 rounded-xl" alt="" />
                <span className="font-semibold leading-snug group-hover:text-sea">{m.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
