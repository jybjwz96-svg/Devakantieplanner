import type { Metadata } from "next";
import { TripApp } from "@/components/trip/TripApp";
import { typeImage } from "@/lib/images";
import { shareImage, SITE_NAME } from "@/lib/seo";
import { fetchTripPreview } from "@/lib/tripPreview";

type Props = { params: Promise<{ id: string }> };

const FALLBACK = "Plan samen: paklijst, dagplanning, budget en foto's op één plek.";

// Een gedeelde vakantielink toont in WhatsApp de naam, bestemming en data van de vakantie.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const t = await fetchTripPreview(id);
  const title = t ? t.name : "Onze vakantie";
  const facts = t ? [t.destination, t.dates].filter(Boolean).join(" · ") : "";
  const description = facts ? `${facts}. Open de link om mee te plannen: paklijst, dagplanning en budget.` : FALLBACK;
  const img = shareImage(t?.type ? typeImage(t.type) : undefined);
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title: `${title} · ${SITE_NAME}`, description, siteName: SITE_NAME, locale: "nl_NL", type: "website", images: [img] },
    twitter: { card: "summary_large_image", title, description, images: [img.url] },
  };
}

export default async function TripPage({ params }: Props) {
  const { id } = await params;
  return <TripApp id={id} />;
}
