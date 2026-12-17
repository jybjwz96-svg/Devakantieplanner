import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { NewTrip } from "@/components/NewTrip";

export const metadata: Metadata = pageMeta({
  title: "Plan je vakantie",
  description: "Maak in een minuut je vakantie aan en krijg direct een slimme paklijst, planning en dagplanning. Gratis en zonder account.",
  path: "/nieuw",
});

export default function Nieuw() {
  return <NewTrip />;
}
