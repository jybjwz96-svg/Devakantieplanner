import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DestinationWeather } from "@/components/DestinationWeather";
import { Photo } from "@/components/Photo";
import { IdeaCard } from "@/components/ShopBits";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { topProducts } from "@/lib/bolCatalog";
import { DESTINATIONS, destinationBySlug } from "@/lib/destinations";
import { GUIDES } from "@/lib/guides";
import { breadcrumbs, jsonLd, pageMeta } from "@/lib/seo";
import { shopBySlug } from "@/lib/shop";
import { SITE_URL } from "@/lib/site";
import { tripTypeBySlug } from "@/lib/trips";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
/** Producten en prijzen van bol elk uur vernieuwen. */
export const revalidate = 3600;

export function generateStaticParams() {
  return DESTINATIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = destinationBySlug((await params).slug);
  if (!d) return {};
  return pageMeta({ title: `Vakantie ${d.name}: ${d.type === "vliegvakantie" ? "vliegtijden" : "rijtijden"}, tips en paklijst`, description: d.description, path: `/bestemmingen/${d.slug}`, image: d.image });
}

export default async function DestinationPage({ params }: Props) {
  const d = destinationBySlug((await params).slug);
  if (!d) notFound();
  const planHref = `/nieuw?type=${d.type}&bestemming=${encodeURIComponent(d.name)}`;
  const shops = d.shop.map(shopBySlug).filter((c) => c !== null);
  const types = d.types.map(tripTypeBySlug).filter((t) => t !== null && t !== undefined);
  // Gidsen over dit land eerst, daarna algemene gidsen bij de reisvormen (geen gidsen over andere landen).
  const guides = GUIDES.filter((g) => g.country === d.slug || (!g.country && d.types.includes(g.type)))
    .sort((a, b) => Number(b.country === d.slug) - Number(a.country === d.slug))
    .slice(0, 3);
  // Eerst bestemmingen die op dezelfde manier op reis gaan (auto of vliegtuig).
  const others = DESTINATIONS.filter((x) => x.slug !== d.slug)
    .sort((a, b) => Number(b.type === d.type) - Number(a.type === d.type))
    .slice(0, 4);
  const products = await topProducts(d.gear.map((g) => g.q));

  const ld = [
    breadcrumbs([["Bestemmingen", "/bestemmingen"], [d.name, `/bestemmingen/${d.slug}`]]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: d.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      name: d.name,
      description: d.intro,
      url: `${SITE_URL}/bestemmingen/${d.slug}`,
      touristType: types.map((t) => t.name),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="relative isolate overflow-hidden">
        <Photo img={d.image} priority className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/10" />
        <div className="container-page flex min-h-[340px] flex-col justify-end pb-10 pt-16 text-white sm:min-h-[460px]">
          <nav aria-label="Kruimelpad" className="text-sm text-white/80">
            <Link href="/bestemmingen" className="hover:text-white">
              Bestemmingen
            </Link>{" "}
            › {d.name}
          </nav>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">Vakantie {d.name}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/90">{d.intro}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={planHref} className="inline-flex items-center justify-center gap-2 rounded-full bg-sun px-7 py-4 text-lg font-semibold text-white shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-sun-dark">
              Plan je reis naar {d.short} <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Kerngegevens: in één oogopslag */}
      <section className="container-page relative z-10 -mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)]">
          <h2 className="text-xl font-semibold">Hoe ver is het?</h2>
          <ul className="mt-3 divide-y divide-sand-100">
            {[...(d.type === "vliegvakantie" ? [] : d.drive.map((r) => ({ ...r, icon: "🚗" }))), ...(d.flights ?? []).map((r) => ({ ...r, icon: "✈️" })), ...(d.type === "vliegvakantie" ? d.drive.map((r) => ({ ...r, icon: "🚗" })) : [])].map((r) => (
              <li key={r.icon + r.label} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {r.icon} {r.label}
                </span>
                <span className="shrink-0 font-semibold">{r.hours}</span>
              </li>
            ))}
          </ul>
          {d.fly && <p className="mt-3 text-sm text-ink-soft">✈️ {d.fly}</p>}
          <p className="mt-3 text-xs text-ink-muted">
            {[d.drive.length > 0 && "Rijtijden vanaf Utrecht, zonder pauzes of files.", d.flights?.length && "Vliegtijden vanaf Schiphol, rechtstreeks."].filter(Boolean).join(" ")}
          </p>
        </div>
        <DestinationWeather {...d.weather} />
      </section>

      <div className="container-page mt-12 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-12">
          <section>
            <h2 className="text-2xl font-semibold sm:text-3xl">Wanneer ga je het best?</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">{d.bestTime}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold sm:text-3xl">De mooiste regio&apos;s</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {d.regions.map((r) => (
                <li key={r.name} className="rounded-[var(--radius-card)] border border-sand-200 bg-white p-5">
                  <h3 className="text-lg font-semibold">{r.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{r.text}</p>
                  <Link href={`/nieuw?type=${d.type}&bestemming=${encodeURIComponent(`${r.name}, ${d.name}`)}`} className="mt-3 inline-block text-sm font-semibold text-sea hover:text-sea-dark">
                    Plan {r.name} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold sm:text-3xl">Goed om te weten</h2>
            <dl className="mt-5 space-y-4">
              {d.practical.map((p) => (
                <div key={p.title} className="rounded-[var(--radius-card)] bg-sand-100/70 p-5">
                  <dt className="font-semibold">{p.title}</dt>
                  <dd className="mt-1 leading-relaxed text-ink-soft">{p.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-ink-muted">Regels kunnen veranderen. Kijk vlak voor vertrek bij de ANWB of de officiële instanties van het land.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold sm:text-3xl">Veelgestelde vragen</h2>
            <div className="mt-5 divide-y divide-sand-200 rounded-[var(--radius-card)] border border-sand-200 bg-white">
              {d.faq.map((f) => (
                <details key={f.q} className="group p-5">
                  <summary className="cursor-pointer list-none font-semibold marker:hidden">
                    <span className="flex items-start justify-between gap-4">
                      {f.q}
                      <span className="text-sea transition group-open:rotate-45" aria-hidden>
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Zijkolom: direct aan de slag */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[var(--radius-card)] bg-sea p-6 text-white">
            <h2 className="text-xl font-semibold">Extra mee voor {d.short}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {d.packing.map((p) => (
                <li key={p} className="flex gap-2">
                  <span aria-hidden>✓</span>
                  {p}
                </li>
              ))}
            </ul>
            <Link href={planHref} className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-white px-5 py-3 font-semibold text-sea transition hover:bg-sand-50">
              Maak je paklijst
            </Link>
            <p className="mt-2 text-center text-xs text-white/80">Gratis, zonder account, samen af te vinken</p>
          </div>
          <div>
            <h2 className="text-lg font-semibold">Past goed bij {d.short}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {types.map((t) => (
                <li key={t.slug}>
                  <Link href={`/vakanties/${t.slug}`} className="inline-block rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-semibold transition hover:border-sea hover:text-sea">
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {guides.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold">Handige gidsen</h2>
              <ul className="mt-3 space-y-2">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/gidsen/${g.slug}`} className="block rounded-2xl border border-sand-200 bg-white p-3 text-sm font-semibold transition hover:border-sea hover:text-sea">
                      {g.title.split(":")[0]} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <section className="container-page mt-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold sm:text-3xl">Handig voor {d.short}</h2>
          <p className="mt-2 text-ink-soft">Spullen die juist hier van pas komen. We kiezen per idee een voordelig, goed beoordeeld product.</p>
        </div>
        <ul className="no-scrollbar -mx-5 mt-6 flex snap-x gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 [&>*]:w-[78%] [&>*]:shrink-0 [&>*]:snap-center sm:[&>*]:w-auto">
          {d.gear.map((item, i) => (
            <IdeaCard key={item.name} item={item} n={i + 1} product={products.get(item.q)} />
          ))}
        </ul>
        {shops.length > 0 && (
          <p className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-muted">Meer in de winkel:</span>
            {shops.map((c) => (
              <Link key={c.slug} href={`/winkel/${c.slug}`} className="rounded-full border border-sand-200 bg-white px-3.5 py-1.5 font-semibold transition hover:border-sea hover:text-sea">
                {c.title}
              </Link>
            ))}
          </p>
        )}
      </section>

      <section className="container-page mt-16">
        <h2 className="text-2xl font-semibold sm:text-3xl">Andere bestemmingen</h2>
        <ul className="no-scrollbar -mx-5 mt-6 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
          {others.map((o) => (
            <li key={o.slug} className="w-[42%] shrink-0 snap-start sm:w-auto">
              <Link href={`/bestemmingen/${o.slug}`} className="group relative block overflow-hidden rounded-2xl bg-ink">
                <Photo img={o.image} sizes="(min-width: 640px) 25vw, 42vw" className="aspect-[4/3] w-full transition duration-700 group-hover:scale-105" alt="" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
                <span className="absolute bottom-2.5 left-3 font-display text-lg font-semibold text-white">{o.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-2xl text-sm text-ink-muted">
          {products.size > 0 && <>Prijzen en beoordelingen van bol. De actuele prijs zie je bij bol. </>}
          {AFFILIATE_DISCLAIMER}
        </p>
      </section>
    </>
  );
}
