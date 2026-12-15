import type { Metadata } from "next";
import { TripApp } from "@/components/trip/TripApp";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Onze vakantie",
  description: "Plan samen: paklijst, dagplanning, budget en foto's op één plek.",
  robots: { index: false, follow: false },
};

export default async function TripPage({ params }: Props) {
  const { id } = await params;
  return <TripApp id={id} />;
}
