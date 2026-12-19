import { describe, expect, it } from "vitest";
import { popularMatches } from "../src/lib/popularPlaces";

describe("popularMatches", () => {
  it("vindt Nederlandse namen", () => {
    expect(popularMatches("kret")[0].label).toBe("Kreta, Griekenland");
    expect(popularMatches("toscane")[0].label).toBe("Toscane, Italië");
    expect(popularMatches("ardeche")[0].label).toBe("Ardèche, Frankrijk");
    expect(popularMatches("garda")[0].label).toBe("Gardameer, Italië");
    expect(popularMatches("frankr")[0]).toMatchObject({ label: "Frankrijk", kind: "land" });
    expect(popularMatches("woud")[0].label).toBe("Zwarte Woud, Duitsland");
  });
  it("niets bij te kort of onbekend", () => {
    expect(popularMatches("k")).toEqual([]);
    expect(popularMatches("xyzq")).toEqual([]);
  });
});

import { placesWithTags } from "../src/lib/popularPlaces";
import { misfit, ruleFor, teaser } from "../src/lib/surprise";
describe("verras me", () => {
  it("heeft genoeg keuze per vakantietype", () => {
    for (const t of ["kamperen", "camper", "strandvakantie", "vliegvakantie", "gezinsvakantie", "roadtrip", "wintersport", "stedentrip", "weekendje-weg", "festival"]) {
      const r = ruleFor(t);
      expect(placesWithTags(r.any, r.without).length, t).toBeGreaterThanOrEqual(8);
    }
  });
  it("kamperen nooit met het vliegtuig, geen landen", () => {
    const r = ruleFor("kamperen");
    const list = placesWithTags(r.any, r.without);
    expect(list.every((p) => !p.tags.includes("vlieg") && p.kind !== "land")).toBe(true);
  });
  it("toetst warm en koud", () => {
    expect(misfit("strandvakantie", { max: 30, min: 22, rain: 5 })).toBe(0);
    expect(misfit("strandvakantie", { max: 17, min: 10, rain: 60 })).toBe(8);
    expect(misfit("wintersport", { max: 2, min: -6, rain: 80 })).toBe(0);
    expect(misfit("wintersport", { max: 22, min: 10, rain: 80 })).toBeGreaterThan(0);
    expect(misfit("kamperen", null)).toBe(99);
    expect(misfit("strandvakantie", { max: 28, min: 26, rain: 215 })).toBeGreaterThan(0);
  });
  it("verraadt de naam niet in de hints", () => {
    expect(teaser(["zon", "vlieg"])).toEqual(["✈️ Je vliegt erheen", "🏖️ Zon, zee en strand"]);
    expect(teaser(["zon", "stad", "vlieg"], "stedentrip")[1]).toBe("🏛️ Een mooie stad");
    expect(teaser(["zon", "stad", "vlieg"], "strandvakantie")[1]).toBe("🏖️ Zon, zee en strand");
  });
});

import { canGoFar } from "../src/lib/surprise";
describe("werelddeel", () => {
  it("verdeelt Europa en verder weg", () => {
    const zon = ruleFor("strandvakantie");
    const ver = placesWithTags(zon.any, zon.without, "ver").map((p) => p.label);
    const eu = placesWithTags(zon.any, zon.without, "europa").map((p) => p.label);
    expect(ver).toContain("Aruba");
    expect(ver).toContain("Kaapstad, Zuid-Afrika");
    expect(eu).toContain("Kreta, Griekenland");
    expect(eu).not.toContain("Aruba");
    expect(ver.length).toBeGreaterThanOrEqual(10);
    expect(placesWithTags(ruleFor("stedentrip").any, [], "ver").length).toBeGreaterThanOrEqual(5);
  });
  it("met de auto alleen Europa", () => {
    expect(canGoFar("kamperen")).toBe(false);
    expect(canGoFar("weekendje-weg")).toBe(false);
    expect(canGoFar("strandvakantie")).toBe(true);
    expect(canGoFar("wintersport")).toBe(false);
  });
});
