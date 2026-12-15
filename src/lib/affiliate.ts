/**
 * Partnerlinks naar bol en Amazon.
 *
 * Let op: dit zijn nu nog de partnercodes van De Feestplanners. Commissie komt dus wel binnen,
 * maar in de overzichten zie je niet welke site het was. Maak later in het bol Partnerprogramma
 * en bij Amazon PartnerNet een aparte site/tag aan voor De Vakantieplanners en zet die hieronder.
 */
export const BOL_SITE_ID = process.env.NEXT_PUBLIC_BOL_SITE_ID || "1567929";
export const AMAZON_PARTNER_TAG = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || "defeestplanne-21";

export const AFFILIATE_DISCLAIMER =
  "Sommige links op deze site zijn partnerlinks. Koop je via zo'n link iets, dan krijgen wij een kleine vergoeding. Jij betaalt niets extra.";

export function bolLink(q: string): string {
  const url = `https://www.bol.com/nl/nl/s/?searchtext=${encodeURIComponent(q)}`;
  return `https://partner.bol.com/click/click?p=2&t=url&s=${BOL_SITE_ID}&f=TXL&url=${encodeURIComponent(url)}&name=DeVakantieplanners`;
}

export function amazonLink(q: string): string {
  return `https://www.amazon.nl/s?k=${encodeURIComponent(q)}&tag=${encodeURIComponent(AMAZON_PARTNER_TAG)}`;
}

/** Partnerlink naar een specifiek bol-product. */
export function bolProductLink(productUrl: string): string {
  if (productUrl.startsWith("https://partner.bol.com/")) return productUrl;
  return `https://partner.bol.com/click/click?p=2&t=url&s=${BOL_SITE_ID}&f=TXL&url=${encodeURIComponent(productUrl)}&name=DeVakantieplanners`;
}
