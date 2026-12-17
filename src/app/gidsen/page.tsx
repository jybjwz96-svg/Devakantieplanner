import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { GUIDES } from "@/lib/guides";
import { IMAGES } from "@/lib/images";
import { tripTypeBySlug } from "@/lib/trips";

export const metadata: Metadata = pageMeta({
  title: "Vakantiegidsen: praktische tips voor kamperen, onderweg en wintersport",
  description: "Praktische gidsen voor je vakantie: voor het eerst kamperen, kamperen met kinderen, stroom op de camping, lange autoritten en wintersport.",
  path: "/gidsen",
  image: IMAGES.kamperen,
});

export default function Gidsen() {
  const [first, ...rest] = GUIDES;
  return (
    <div className="container-page py-8 sm:py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sun">Gidsen</p>
      <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Goed voorbereid op vakantie</h1>
      <p className="mt-2 max-w-2xl text-lg text-ink-soft">Praktische tips uit de praktijk. Kort en duidelijk, zodat je meteen verder kunt.</p>

      <Link href={`/gidsen/${first.slug}`} className="group mt-8 grid overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)] md:grid-cols-2">
        <Photo img={IMAGES[first.image]} priority sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/10] w-full md:aspect-auto md:h-full" />
        <div className="p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-sun">{tripTypeBySlug(first.type)?.name} · {first.minutes} min lezen</p>
          <h2 className="mt-2 text-2xl font-semibold leading-tight group-hover:text-sea sm:text-3xl">{first.title}</h2>
          <p className="mt-3 text-ink-soft">{first.description}</p>
          <p className="mt-5 font-semibold text-sea">Lees de gids →</p>
        </div>
      </Link>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((g) => (
          <li key={g.slug}>
            <Link href={`/gidsen/${g.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-sand-200 bg-white transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]">
              <Photo img={IMAGES[g.image]} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/9] w-full" />
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-sun">{tripTypeBySlug(g.type)?.name} · {g.minutes} min</p>
                <h2 className="mt-1.5 text-lg font-semibold leading-snug group-hover:text-sea">{g.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{g.description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
