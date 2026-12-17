import Link from "next/link";
import { Photo } from "@/components/Photo";
import { amazonLink, bolLink, bolProductLink } from "@/lib/affiliate";
import type { BolProduct } from "@/lib/bolCatalog";
import { shortTitle, splitExclusions } from "@/lib/bolMatch";
import { IMAGES } from "@/lib/images";
import type { ShopCategory, ShopItem } from "@/lib/shop";

/** Eén productidee: rustig gepresenteerd, met een subtiele link naar bol en Amazon. */
export function IdeaCard({ item, n, product }: { item: ShopItem; n: number; product?: BolProduct }) {
  if (product?.image) return <ProductCard item={item} n={n} product={product} />;
  return (
    <li className="group relative flex flex-col rounded-[var(--radius-card)] border border-sand-200/80 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-sand-300 hover:shadow-[var(--shadow-soft)] sm:p-5">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-2xl font-semibold leading-none text-sand-300 sm:text-3xl">{String(n).padStart(2, "0")}</span>
        <h3 className="min-w-0 flex-1 text-[17px] font-semibold leading-snug sm:text-lg">{item.name}</h3>
        {item.label && <span className="shrink-0 self-start rounded-full bg-sea-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-sea-dark">{item.label}</span>}
      </div>
      <p className="mt-1.5 flex-1 pl-10 text-sm leading-relaxed text-ink-soft sm:mt-2 sm:pl-12">{item.why}</p>
      <div className="mt-3 flex items-center gap-4 pl-10 text-sm sm:mt-4 sm:border-t sm:border-sand-100 sm:pl-0 sm:pt-4">
        <a href={bolLink(splitExclusions(item.q).query)} target="_blank" rel="sponsored noopener noreferrer" className="font-semibold text-sea transition hover:text-sea-dark">
          Bekijk bij bol <span aria-hidden>→</span>
        </a>
        <a href={amazonLink(splitExclusions(item.q).query)} target="_blank" rel="sponsored noopener noreferrer" className="text-ink-muted transition hover:text-ink">
          Amazon
        </a>
      </div>
    </li>
  );
}

/** Idee met een echt product van bol: productfoto, korte naam, prijs, sterren en één koopknop. Amazon als tweede optie. */
export function ProductCard({ item, n, product, compact = false }: { item: ShopItem; n?: number; product: BolProduct; compact?: boolean }) {
  const href = bolProductLink(product.url);
  const q = splitExclusions(item.q).query;
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-sand-200/80 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-sand-300 hover:shadow-[var(--shadow-soft)]">
      <a href={href} target="_blank" rel="sponsored noopener noreferrer" className={`relative block bg-white ${compact ? "p-3" : "p-4 sm:p-5"}`} tabIndex={-1} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.image!} alt="" loading="lazy" decoding="async" className="mx-auto aspect-square w-full object-contain transition duration-500 group-hover:scale-[1.04] sm:aspect-[4/3]" />
        {n !== undefined && <span className="absolute left-3 top-3 font-display text-xl font-semibold leading-none text-sand-300">{String(n).padStart(2, "0")}</span>}
        {item.label && <span className="absolute right-3 top-3 rounded-full bg-sea-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sea-dark">{item.label}</span>}
      </a>
      <div className={`flex flex-1 flex-col border-t border-sand-100 ${compact ? "p-3" : "p-4 sm:p-5"}`}>
        <h3 className={`${compact ? "text-sm" : "text-base sm:text-lg"} font-semibold leading-snug`}>{item.name}</h3>
        {!compact && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{item.why}</p>}
        <p className="mt-2 line-clamp-1 text-xs text-ink-muted" title={product.title}>
          {shortTitle(product.title)}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          {product.price !== null && <p className="text-xl font-semibold leading-none">{product.price.toLocaleString("nl-NL", { style: "currency", currency: "EUR" })}</p>}
          {product.rating !== null && (
            <p className="text-xs text-ink-muted" aria-label={`${product.rating.toLocaleString("nl-NL")} van 5 sterren bij bol`}>
              <span className="text-sun-bright">★</span> {product.rating.toLocaleString("nl-NL")}
            </p>
          )}
        </div>
        <a href={href} target="_blank" rel="sponsored noopener noreferrer" className="mt-3 block rounded-full bg-sea px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-sea-dark">
          Bekijk bij bol
        </a>
        {!compact && (
          <a href={amazonLink(q)} target="_blank" rel="sponsored noopener noreferrer" className="mt-2 text-center text-xs text-ink-muted transition hover:text-ink">
            Of vergelijk bij Amazon
          </a>
        )}
      </div>
    </li>
  );
}

/** Grote fotokaart voor een winkelcategorie. */
export function CategoryCard({ c, size = "md" }: { c: ShopCategory; size?: "md" | "lg" }) {
  return (
    // De foto vult de kaart; lange titels maken de kaart hoger in plaats van over de rand te vallen.
    <Link href={`/winkel/${c.slug}`} className={`group relative flex flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-ink shadow-[var(--shadow-soft)] ${size === "lg" ? "min-h-64 sm:aspect-[16/10]" : "min-h-64 sm:min-h-0 sm:aspect-[4/3]"}`}>
      <Photo img={IMAGES[c.image]} sizes="(min-width: 1024px) 40vw, 90vw" className="absolute inset-0 h-full w-full opacity-90 transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
      <div className="relative p-4 pt-10 text-white sm:p-6">
        <h3 className="font-display text-xl font-semibold leading-tight sm:text-2xl">{c.title}</h3>
        <p className="mt-1 text-sm text-white/85">{c.short}</p>
        <p className="mt-2 text-sm font-semibold text-sun-bright transition group-hover:translate-x-1 sm:mt-3">Ontdek <span aria-hidden>→</span></p>
      </div>
    </Link>
  );
}
