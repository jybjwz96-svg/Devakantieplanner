import { pexels, type Img } from "@/lib/images";

const WIDTHS = [480, 800, 1200, 1600, 2200];

/** Responsieve foto van Pexels: de browser kiest zelf de juiste breedte. */
export function Photo({ img, className = "", sizes = "100vw", priority = false, alt }: { img: Img; className?: string; sizes?: string; priority?: boolean; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={pexels(img.id, 1200)}
      srcSet={WIDTHS.map((w) => `${pexels(img.id, w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt ?? img.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      className={`object-cover ${className}`}
      style={img.pos ? { objectPosition: img.pos } : undefined}
    />
  );
}
