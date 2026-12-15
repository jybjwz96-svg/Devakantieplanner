import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopSearch } from "@/components/ShopSearch";

export const metadata: Metadata = { title: "Zoeken in de vakantiewinkel", robots: { index: false } };

export default function Zoeken() {
  return (
    <div className="container-page py-8 sm:py-12">
      <Suspense>
        <ShopSearch />
      </Suspense>
    </div>
  );
}
