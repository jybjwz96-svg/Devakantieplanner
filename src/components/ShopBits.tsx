import Link from "next/link";
import { Photo } from "@/components/Photo";
import { amazonLink, bolLink } from "@/lib/affiliate";
import { IMAGES } from "@/lib/images";
import type { ShopCategory, ShopItem } from "@/lib/shop";

/** Eén productidee: rustig gepresenteerd, met een subtiele link naar bol en Amazon. */
export function IdeaCard({ item, n }: { item: ShopItem; n: number }) {
  return (
    <li className="group relative flex flex-col rounded-[var(--radius-card)] border border-sand-200/80 bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:border-sand-300 hover:shadow-[var(--shadow-soft)]">
      <div className="flex items-start justify-between gap-3">
        <span className="font-display text-3xl font-semibold leading-none text-sand-300">{String(n).padStart(2, "0")}</span>
        {item.label && <span className="rounded-full bg-sea-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-sea-dark">{item.label}</span>}
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-snug">{item.name}</h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-ink-soft">{item.why}</p>
      <div className="mt-5 flex items-center gap-4 border-t border-sand-100 pt-4 text-sm">
        <a href={bolLink(item.q)} target="_blank" rel="sponsored noopener noreferrer" className="font-semibold text-sea transition hover:text-sea-dark">
          Bekijk bij bol <span aria-hidden>→</span>
        </a>
        <a href={amazonLink(item.q)} target="_blank" rel="sponsored noopener noreferrer" className="text-ink-muted transition hover:text-ink">
          Amazon
        </a>
      </div>
    </li>
  );
}

/** Grote fotokaart voor een winkelcategorie. */
export function CategoryCard({ c, size = "md" }: { c: ShopCategory; size?: "md" | "lg" }) {
  return (
    <Link href={`/winkel/${c.slug}`} className="group relative block overflow-hidden rounded-[var(--radius-card)] bg-ink shadow-[var(--shadow-soft)]">
      <Photo img={IMAGES[c.image]} sizes="(min-width: 1024px) 40vw, 90vw" className={`w-full opacity-90 transition duration-700 group-hover:scale-105 ${size === "lg" ? "aspect-[4/3] sm:aspect-[16/10]" : "aspect-[4/3]"}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
        <h3 className="font-display text-2xl font-semibold">{c.title}</h3>
        <p className="mt-1 text-sm text-white/85">{c.short}</p>
        <p className="mt-3 text-sm font-semibold text-sun-bright transition group-hover:translate-x-1">Ontdek <span aria-hidden>→</span></p>
      </div>
    </Link>
  );
}
