import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Planner } from "@/components/Planner";
import { TRIPS, tripBySlug } from "@/lib/trips";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return TRIPS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trip = tripBySlug((await params).slug);
  if (!trip) return {};
  return {
    title: `Paklijst ${trip.name.toLowerCase()}: complete checklist en planning`,
    description: `${trip.intro} Gratis, zonder account, met afvinken en delen.`,
    alternates: { canonical: `/vakanties/${trip.slug}` },
  };
}

export default async function TripPage({ params }: Props) {
  const trip = tripBySlug((await params).slug);
  if (!trip) notFound();
  return (
    <div className="container-page py-8 sm:py-12">
      <header className="mb-8 max-w-2xl animate-fade-up">
        <p className="text-4xl" aria-hidden>
          {trip.emoji}
        </p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Paklijst {trip.name.toLowerCase()}</h1>
        <p className="mt-3 text-ink-soft">{trip.intro} Vul hieronder in wie er meegaan, dan past de lijst zich aan.</p>
      </header>
      <Planner slug={trip.slug} />
    </div>
  );
}
