import { NextResponse } from "next/server";
import { bolStatus } from "@/lib/bolCatalog";

// Controle of de bol-koppeling werkt. Geeft nooit sleutels terug, alleen welke stap lukt.
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await bolStatus(), { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
