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
    expect(popularMatches("marmaris")).toEqual([]);
  });
});
