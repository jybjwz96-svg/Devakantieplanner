import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { Logo } from "@/components/Logo";
import { BottomNav, SiteNav } from "@/components/SiteNav";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import { DESTINATIONS } from "@/lib/destinations";
import { GUIDES } from "@/lib/guides";
import { SHOP } from "@/lib/shop";
import { SITE_URL } from "@/lib/site";
import { jsonLd, shareImage, SITE_NAME } from "@/lib/seo";
import { TRIPS } from "@/lib/trips";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const TITLE = "De Vakantieplanner – Jouw vakantie begint hier";
const DESCRIPTION =
  "Plan je hele vakantie op één plek: slimme paklijst per persoon, aftellen, dagplanning, boekingen, budget en samen plannen via één link. Plus handige vakantiespullen en inspiratie. Gratis en zonder account.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s | De Vakantieplanner" },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: SITE_NAME, locale: "nl_NL", type: "website", images: [shareImage()] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [shareImage().url] },
  appleWebApp: { title: "Vakantieplanner", capable: true, statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#fbf7f0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${fraunces.variable} ${inter.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.pexels.com" />
      </head>
      <body className="flex min-h-dvh flex-col overflow-x-hidden font-sans">
        <a href="#inhoud" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow">
          Naar de inhoud
        </a>
        <header className="no-print sticky top-0 z-40 border-b border-sand-200/60 bg-sand-50/90 backdrop-blur-md">
          <div className="container-page flex h-14 items-center justify-between gap-4 md:h-16">
            <Link href="/" aria-label="De Vakantieplanner – home">
              <Logo />
            </Link>
            <SiteNav />
          </div>
        </header>
        <main id="inhoud" className="flex-1">
          {children}
        </main>
        <footer className="no-print mt-24 bg-ink pb-16 text-sand-100 md:pb-0">
          <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_1.1fr]">
            <div className="space-y-3">
              <Logo light />
              <p className="max-w-xs text-sm leading-relaxed text-sand-200/80">Van de eerste vakantiekriebels tot de laatste ingepakte koffer. Gratis, zonder account.</p>
              <Link href="/nieuw" className="inline-block rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sun-dark">
                Plan je vakantie
              </Link>
            </div>
            <FooterCol title="Paklijsten" links={TRIPS.map((t) => [`/vakanties/${t.slug}`, t.name])} />
            <FooterCol title="Bestemmingen" links={[["/bestemmingen", "Alle bestemmingen"], ...DESTINATIONS.map((d) => [`/bestemmingen/${d.slug}`, d.name] as [string, string])]} />
            <FooterCol title="Gidsen" links={[["/gidsen", "Alle gidsen"], ...GUIDES.slice(0, 5).map((g) => [`/gidsen/${g.slug}`, g.title.split(":")[0]] as [string, string])]} />
            <FooterCol title="Vakantiewinkel" links={[["/winkel", "Alle categorieën"], ...SHOP.map((c) => [`/winkel/${c.slug}`, c.title] as [string, string])]} />
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-white">Over de links</p>
              <p className="leading-relaxed text-sand-200/80">{AFFILIATE_DISCLAIMER}</p>
            </div>
          </div>
          <div className="border-t border-white/10 py-5 text-center text-xs text-sand-200/60">
            © {new Date().getFullYear()} De Vakantieplanner ·{" "}
            <Link href="/privacy" className="underline hover:text-white">
              Privacy
            </Link>{" "}
            · Foto&apos;s:{" "}
            <a href="https://www.pexels.com" className="underline hover:text-white" target="_blank" rel="noopener noreferrer">
              Pexels
            </a>
          </div>
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="text-sm">
      <p className="mb-3 font-semibold text-white">{title}</p>
      <ul className="space-y-2">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-sand-200/80 transition hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
