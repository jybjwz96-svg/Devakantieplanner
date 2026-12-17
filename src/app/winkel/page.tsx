import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { ForYourTrip } from "@/components/ForYourTrip";
import { CategoryCard } from "@/components/ShopBits";
import { SearchBox } from "@/components/ShopSearch";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { IMAGES } from "@/lib/images";
import { SHOP } from "@/lib/shop";

export const metadata: Metadata = pageMeta({
  title: "Vakantiewinkel: handige spullen voor onderweg, camping en strand",
  description: "Ontdek handige vakantiespullen: voor onderweg, op de camping, met kinderen en aan het strand. Zorgvuldig gekozen lijstjes met tips.",
  path: "/winkel",
  image: IMAGES.camping,
});

export default function Winkel() {
  const lists = SHOP.flatMap((c) => c.sections.map((s) => ({ c, s })));
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Photo img={IMAGES.camping} priority className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/80 via-ink/45 to-ink/10" />
        <div className="container-page py-12 text-white sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun-bright">Vakantiewinkel</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">Handige spullen voor een zorgeloze vakantie</h1>
          <p className="mt-3 max-w-xl text-lg text-white/90">Lijstjes met spullen die het verschil maken. Of zoek zelf wat je nodig hebt.</p>
          <SearchBox className="mt-6 max-w-xl" />
        </div>
      </section>

      <ForYourTrip mode="winkel" />

      <section className="container-page py-10 sm:py-14">
        <div className="grid gap-5 md:grid-cols-2">
          {SHOP.map((c, i) => (
            <div key={c.slug} className={i === 0 ? "md:col-span-2" : ""}>
              <CategoryCard c={c} size={i === 0 ? "lg" : "md"} />
            </div>
          ))}
        </div>
      </section>

      <section className="container-page">
        <h2 className="text-3xl font-semibold">Populaire lijstjes</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lists.map(({ c, s }) => (
            <li key={s.id}>
              <Link href={`/winkel/${c.slug}#${s.id}`} className="group flex h-full gap-4 rounded-[var(--radius-card)] border border-sand-200 bg-white p-3 transition hover:border-sand-300 hover:shadow-[var(--shadow-soft)]">
                <Photo img={IMAGES[c.image]} sizes="96px" className="h-24 w-24 shrink-0 rounded-xl" alt="" />
                <span className="flex min-w-0 flex-col justify-center">
                  <span className="text-xs font-semibold uppercase tracking-wide text-sun">{c.title}</span>
                  <span className="mt-1 font-semibold leading-snug group-hover:text-sea">{s.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-2xl text-sm text-ink-muted">{AFFILIATE_DISCLAIMER}</p>
      </section>
    </>
  );
}
