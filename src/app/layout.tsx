import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { Logo } from "@/components/Logo";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { SITE_URL } from "@/lib/site";
import { TRIPS } from "@/lib/trips";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

const TITLE = "De Vakantieplanners – Jouw vakantie. Onze planning.";
const DESCRIPTION =
  "Gratis paklijst en planning voor je vakantie. Kies kamperen, wintersport of strandvakantie en krijg een slimme checklist die past bij jullie gezelschap.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s | De Vakantieplanners" },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "De Vakantieplanners", locale: "nl_NL", type: "website" },
  appleWebApp: { title: "Vakantieplanners", capable: true, statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#fbf7f0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={fraunces.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <header className="no-print sticky top-0 z-30 border-b border-sand-200 bg-sand-50/90 backdrop-blur">
          <div className="container-page flex h-16 items-center justify-between gap-4">
            <Link href="/" aria-label="De Vakantieplanners – home">
              <Logo />
            </Link>
            <nav className="hidden items-center gap-1 text-sm font-medium sm:flex">
              {TRIPS.map((t) => (
                <Link key={t.slug} href={`/vakanties/${t.slug}`} className="rounded-full px-3 py-2 text-ink-soft hover:bg-sand-100 hover:text-ink">
                  {t.emoji} {t.name}
                </Link>
              ))}
              <Link href="/mijn-planning" className="ml-2 rounded-full bg-sea px-4 py-2 text-white hover:bg-sea-dark">
                Mijn planning
              </Link>
            </nav>
            <Link href="/mijn-planning" className="rounded-full bg-sea px-4 py-2 text-sm font-medium text-white sm:hidden">
              Mijn planning
            </Link>
          </div>
          <nav className="container-page flex gap-2 overflow-x-auto pb-3 text-sm sm:hidden">
            {TRIPS.map((t) => (
              <Link key={t.slug} href={`/vakanties/${t.slug}`} className="shrink-0 rounded-full border border-sand-200 bg-white px-3 py-1.5 text-ink-soft">
                {t.emoji} {t.name}
              </Link>
            ))}
          </nav>
        </header>
        <main id="inhoud" className="flex-1">
          {children}
        </main>
        <footer className="no-print mt-16 border-t border-sand-200 bg-sand-100/60">
          <div className="container-page grid gap-8 py-10 sm:grid-cols-3">
            <div className="space-y-3">
              <Logo />
              <p className="text-sm leading-relaxed text-ink-soft">Jouw gratis vakantieplanner. Paklijst, planning en afvinken, alles op één plek.</p>
            </div>
            <div className="text-sm">
              <p className="mb-2 font-semibold">Plannen</p>
              <ul className="space-y-1.5">
                {TRIPS.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/vakanties/${t.slug}`} className="text-ink-soft hover:text-sea">
                      Paklijst {t.name.toLowerCase()}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/mijn-planning" className="text-ink-soft hover:text-sea">
                    Mijn planning
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2 text-sm text-ink-soft">
              <p className="font-semibold text-ink">Productlinks</p>
              <p className="leading-relaxed">{AFFILIATE_DISCLAIMER}</p>
            </div>
          </div>
          <div className="border-t border-sand-200 py-5 text-center text-xs text-ink-muted">
            © {new Date().getFullYear()} De Vakantieplanners ·{" "}
            <Link href="/privacy" className="underline hover:text-sea">
              Privacy
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
