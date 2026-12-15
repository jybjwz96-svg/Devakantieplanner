import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { TRIPS } from "@/lib/trips";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/nieuw`, priority: 0.9 },
    ...TRIPS.map((t) => ({ url: `${SITE_URL}/vakanties/${t.slug}`, priority: 0.8 })),
    { url: `${SITE_URL}/privacy`, priority: 0.2 },
  ];
}
