import type { Metadata } from "next";
import { MyTrips } from "@/components/MyTrips";

export const metadata: Metadata = { title: "Mijn vakanties", robots: { index: false } };

export default function MijnVakanties() {
  return (
    <div className="container-page py-10 sm:py-14">
      <MyTrips />
    </div>
  );
}
