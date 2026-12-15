import type { Metadata } from "next";
import { NewTrip } from "@/components/NewTrip";

export const metadata: Metadata = {
  title: "Plan je vakantie",
  description: "Maak in een minuut je vakantie aan en krijg direct een slimme paklijst, planning en dagplanning. Gratis en zonder account.",
};

export default function Nieuw() {
  return <NewTrip />;
}
