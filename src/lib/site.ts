/** Volledig webadres van de site. Zet NEXT_PUBLIC_SITE_URL in Vercel zodra het eigen domein gekoppeld is. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://devakantieplanner.vercel.app");
