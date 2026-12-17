import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { DESTINATIONS } from "@/lib/destinations";
import { GUIDES } from "@/lib/guides";
import { SHOP } from "@/lib/shop";
import { TRIPS } from "@/lib/trips";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/nieuw`, priority: 0.9 },
    ...TRIPS.map((t) => ({ url: `${SITE_URL}/vakanties/${t.slug}`, priority: 0.8 })),
    { url: `${SITE_URL}/inspiratie`, priority: 0.8 },
    { url: `${SITE_URL}/bestemmingen`, priority: 0.8 },
    ...DESTINATIONS.map((d) => ({ url: `${SITE_URL}/bestemmingen/${d.slug}`, priority: 0.7 })),
    { url: `${SITE_URL}/gidsen`, priority: 0.8 },
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/gidsen/${g.slug}`, lastModified: g.updated, priority: 0.7 })),
    { url: `${SITE_URL}/winkel`, priority: 0.8 },
    ...SHOP.map((c) => ({ url: `${SITE_URL}/winkel/${c.slug}`, priority: 0.7 })),
    { url: `${SITE_URL}/privacy`, priority: 0.2 },
  ];
}
