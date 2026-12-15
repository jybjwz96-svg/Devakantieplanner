import type { Metadata } from "next";
import { OpenCurrentTrip } from "@/components/OpenCurrentTrip";

export const metadata: Metadata = { title: "Mijn vakantie", robots: { index: false } };

export default function MijnVakantie() {
  return <OpenCurrentTrip />;
}
