import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { mainSymbol } from "../src/lib/warm";
import { breadcrumbs, pageMeta } from "../src/lib/seo";
import { formatDates, toPreview } from "../src/lib/tripPreview";

describe("weerbeeld warme bestemmingen", () => {
  it("toont geen regenwolk als alle dagen droog zijn", () => {
    const days = Array.from({ length: 7 }, () => ({ symbol: "lightrainshowers", rain: 0.4 }));
    expect(mainSymbol(days)).toBe("partlycloudy");
  });
  it("houdt regen als het echt regent", () => {
    const days = [...Array.from({ length: 5 }, () => ({ symbol: "rain", rain: 6 })), { symbol: "clearsky", rain: 0 }];
    expect(mainSymbol(days)).toBe("rain");
  });
  it("kiest het meest voorkomende weerbeeld", () => {
    expect(mainSymbol([{ symbol: "clearsky", rain: 0 }, { symbol: "clearsky", rain: 0 }, { symbol: "cloudy", rain: 0 }])).toBe("clearsky");
  });
});

describe("deelvoorvertoning en Google", () => {
  it("geeft elke pagina een eigen titel en foto bij delen", () => {
    const m = pageMeta({ title: "Paklijst kampeervakantie", description: "Alles voor de camping", path: "/vakanties/kamperen" });
    expect(m.openGraph?.title).toBe("Paklijst kampeervakantie");
    expect(m.alternates?.canonical).toBe("/vakanties/kamperen");
    expect(JSON.stringify(m.openGraph)).toContain("images.pexels.com");
  });
  it("maakt een kruimelpad dat bij Home begint", () => {
    const b = breadcrumbs([["Vakantiewinkel", "/winkel"]]);
    expect(b.itemListElement[0].name).toBe("Home");
    expect(b.itemListElement[1].item).toMatch(/\/winkel$/);
  });
});

describe("voorvertoning gedeelde vakantie", () => {
  it("schrijft data kort en leesbaar", () => {
    expect(formatDates("2027-07-12", "2027-07-26")).toBe("12 – 26 juli 2027");
    expect(formatDates("2027-07-30", "2027-08-03")).toBe("30 juli – 3 augustus 2027");
    expect(formatDates("2027-12-30", "2028-01-02")).toBe("30 december 2027 – 2 januari 2028");
    expect(formatDates("", "")).toBe("");
  });
  it("laat alleen naam, type, bestemming en data zien", () => {
    const p = toPreview({ name: "Zomer op Kreta", type: "strandvakantie", destination: "Kreta", start: "2027-07-12", end: "2027-07-26", travelers: ["Anna"], notes: "geheim" });
    expect(p).toEqual({ name: "Zomer op Kreta", type: "strandvakantie", destination: "Kreta", dates: "12 – 26 juli 2027" });
  });
  it("gebruikt de typenaam als de vakantie nog geen eigen naam heeft", () => {
    expect(toPreview({ name: "Onze kampeervakantie", type: "kamperen" })?.name).toBe("Kampeervakantie");
    expect(toPreview(null)).toBeNull();
  });
});
