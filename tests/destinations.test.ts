import { describe, expect, it } from "vitest";
import { DESTINATIONS, destinationBySlug, travelHint } from "../src/lib/destinations";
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
  it("hebben een reistijd en eigen spullen met zoekterm", () => {
    for (const d of DESTINATIONS) {
      expect(d.drive.length + (d.flights?.length ?? 0), d.slug).toBeGreaterThan(0);
      expect(travelHint(d), d.slug).not.toBe("");
      expect(d.gear.length, d.slug).toBeGreaterThanOrEqual(3);
      for (const g of d.gear) expect(g.q.trim().length, `${d.slug}: ${g.name}`).toBeGreaterThan(2);
    }
  });
  it("toont bij vliegbestemmingen de vliegtijd en anders de rijtijd", () => {
    expect(travelHint(destinationBySlug("griekenland")!)).toBe("✈️ Corfu ± 3 uur");
    expect(travelHint(destinationBySlug("frankrijk")!)).toBe("🚗 Bourgogne ± 7 uur");
    expect(travelHint(destinationBySlug("portugal")!, false)).toBe("✈️ ± 2½ uur");
  });
});

describe("gidsen per land", () => {
  it("verwijzen naar een bestaande bestemming", async () => {
    const { GUIDES } = await import("../src/lib/guides");
    const { destinationBySlug } = await import("../src/lib/destinations");
    for (const g of GUIDES.filter((x) => x.country)) expect(destinationBySlug(g.country!)).not.toBeNull();
  });
});
