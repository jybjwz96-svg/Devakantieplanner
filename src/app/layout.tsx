import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { Logo } from "@/components/Logo";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { SITE_URL } from "@/lib/site";
import { TRIPS } from "@/lib/trips";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

const TITLE = "De Vakantieplanners – Jouw vakantie begint hier";
const DESCRIPTION =
  "Plan je hele vakantie op één plek: slimme paklijst per persoon, aftellen, dagplanning met foto's, budget en samen plannen via één link. Gratis en zonder account.";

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
        <a href="#inhoud" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow">
          Naar de inhoud
        </a>
        <header className="no-print sticky top-0 z-40 border-b border-sand-200/70 bg-sand-50/85 backdrop-blur-md">
          <div className="container-page flex h-16 items-center justify-between gap-4">
            <Link href="/" aria-label="De Vakantieplanners – home">
              <Logo />
            </Link>
            <nav className="flex items-center gap-1 text-sm font-medium">
              <Link href="/#types" className="hidden rounded-full px-3 py-2 text-ink-soft hover:bg-sand-100 hover:text-ink md:block">
                Vakantietypes
              </Link>
              <Link href="/#zo-werkt-het" className="hidden rounded-full px-3 py-2 text-ink-soft hover:bg-sand-100 hover:text-ink md:block">
                Zo werkt het
              </Link>
              <Link href="/mijn-vakanties" className="rounded-full px-3 py-2 text-ink-soft hover:bg-sand-100 hover:text-ink">
                Mijn vakanties
              </Link>
              <Link href="/nieuw" className="ml-1 hidden rounded-full bg-sea px-4 py-2 text-white transition hover:bg-sea-dark sm:block">
                Plan je vakantie
              </Link>
            </nav>
          </div>
        </header>
        <main id="inhoud" className="flex-1">
          {children}
        </main>
        <footer className="no-print mt-20 bg-ink text-sand-100">
          <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <p className="font-display text-xl font-semibold">
                De <span className="text-sun-bright">Vakantieplanners</span>
              </p>
              <p className="text-sm leading-relaxed text-sand-200/80">Van de eerste vakantiekriebels tot de laatste ingepakte koffer. Gratis, zonder account.</p>
            </div>
            <div className="text-sm sm:col-span-1 lg:col-span-2">
              <p className="mb-3 font-semibold text-white">Paklijsten</p>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                {TRIPS.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/vakanties/${t.slug}`} className="text-sand-200/80 hover:text-white">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-white">Productlinks</p>
              <p className="leading-relaxed text-sand-200/80">{AFFILIATE_DISCLAIMER}</p>
            </div>
          </div>
          <div className="border-t border-white/10 py-5 text-center text-xs text-sand-200/60">
            © {new Date().getFullYear()} De Vakantieplanners ·{" "}
            <Link href="/mijn-vakanties" className="underline hover:text-white">
              Mijn vakanties
            </Link>{" "}
            ·{" "}
            <Link href="/privacy" className="underline hover:text-white">
              Privacy
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
