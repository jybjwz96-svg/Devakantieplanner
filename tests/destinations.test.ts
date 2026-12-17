import { describe, expect, it } from "vitest";
import { DESTINATIONS } from "../src/lib/destinations";
import { shopBySlug } from "../src/lib/shop";
import { tripTypeBySlug } from "../src/lib/trips";

describe("bestemmingen", () => {
  it("hebben unieke webadressen", () => {
    const slugs = DESTINATIONS.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z-]+$/);
  });
  it("verwijzen alleen naar bestaande vakantietypes en winkelcategorieën", () => {
    for (const d of DESTINATIONS) {
      expect(tripTypeBySlug(d.type), `${d.slug}: ${d.type}`).toBeTruthy();
      for (const t of d.types) expect(tripTypeBySlug(t), `${d.slug}: ${t}`).toBeTruthy();
      for (const c of d.shop) expect(shopBySlug(c), `${d.slug}: ${c}`).toBeTruthy();
    }
  });
  it("hebben genoeg inhoud voor een volwaardige pagina", () => {
    for (const d of DESTINATIONS) {
      expect(d.description.length, d.slug).toBeLessThanOrEqual(170);
      expect(d.regions.length).toBeGreaterThanOrEqual(3);
      expect(d.practical.length).toBeGreaterThanOrEqual(3);
      expect(d.faq.length).toBeGreaterThanOrEqual(3);
      expect(Math.abs(d.weather.lat)).toBeLessThanOrEqual(90);
    }
  });
});
