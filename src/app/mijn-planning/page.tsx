import type { Metadata } from "next";
import { MyPlans } from "@/components/MyPlans";

export const metadata: Metadata = { title: "Mijn planning", robots: { index: false } };

export default function MijnPlanning() {
  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold">Mijn planning</h1>
      <p className="mt-2 max-w-xl text-ink-soft">Je planningen worden bewaard op dit apparaat. Wil je verder op een ander apparaat? Gebruik de knop Delen in je planning.</p>
      <MyPlans />
    </div>
  );
}
