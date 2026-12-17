import type { Metadata } from "next";
import { IMAGES, pexels, type Img } from "@/lib/images";
import { SITE_URL } from "@/lib/site";

export const SITE_NAME = "De Vakantieplanner";

/** Foto voor een gedeelde link (WhatsApp, Facebook, LinkedIn): groot, liggend formaat. */
export const shareImage = (img: Img = IMAGES.hero) => ({ url: pexels(img.id, 1200), width: 1200, alt: img.alt });

/**
 * Metadata voor een pagina, met de juiste titel, tekst en foto als iemand de link deelt.
 * Zonder dit nam elke pagina de titel van de homepage over in de deelvoorvertoning.
 */
export function pageMeta({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
}: {
  title: string;
  description: string;
  path?: string;
  image?: Img;
  type?: "website" | "article";
  noindex?: boolean;
}): Metadata {
  const img = shareImage(image);
  return {
    title,
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title, description, type, siteName: SITE_NAME, locale: "nl_NL", images: [img], ...(path ? { url: path } : {}) },
    twitter: { card: "summary_large_image", title, description, images: [img.url] },
  };
}

/** JSON-LD als <script>-inhoud, veilig ontsnapt. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

/** Kruimelpad voor Google: Home › ... › deze pagina. */
export function breadcrumbs(items: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", ""] as [string, string], ...items].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}
