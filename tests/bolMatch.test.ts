import { describe, expect, it } from "vitest";
import { isExcluded, splitExclusions } from "../src/lib/bolMatch";

describe("uitsluitwoorden", () => {
  it("haalt !woorden uit de zoekterm", () => {
    expect(splitExclusions("campinglamp oplaadbaar !hoofdlamp")).toEqual({ query: "campinglamp oplaadbaar", exclude: ["hoofdlamp"], must: [], max: null });
    expect(splitExclusions("koelbox")).toEqual({ query: "koelbox", exclude: [], must: [], max: null });
  });
  it("herkent uitgesloten producten", () => {
    expect(isExcluded("Besjaar Hoofdlamp - LED oplaadbaar", ["hoofdlamp"])).toBe(true);
    expect(isExcluded("Campinglamp oplaadbaar met powerbank", ["hoofdlamp"])).toBe(false);
  });
});
