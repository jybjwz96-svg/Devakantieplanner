import { describe, expect, it } from "vitest";
import { createTrip, defaultTravelers, nightsFromDates, normalizeTrip } from "@/lib/trip";
import { TRIPS, cleanSettings, itemPersons, packIds, taskIds, tripTypeBySlug, visibleCategories, type Settings } from "@/lib/trips";

const kamperen = tripTypeBySlug("kamperen")!;
const base: Settings = { adults: 2, kids: 1, nights: 3, dog: false, transport: "auto", accommodation: "tent" };

describe("vakantietypes", () => {
  it("heeft tien types met unieke slugs, inclusief de oude", () => {
    const slugs = TRIPS.map((t) => t.slug);
    expect(slugs).toHaveLength(10);
    expect(new Set(slugs).size).toBe(10);
    for (const old of ["kamperen", "wintersport", "strandvakantie"]) expect(slugs).toContain(old);
  });

  it("heeft nooit dubbele afvinkpunten, in elke combinatie", () => {
    for (const t of TRIPS)
      for (const transport of ["auto", "vliegtuig", "trein"] as const)
        for (const accommodation of ["tent", "camper", "hotel", "appartement", "vakantiehuis"] as const) {
          const s = { adults: 2, kids: 2, nights: 7, dog: true, transport, accommodation };
          const ids = [...packIds(t, s), ...taskIds(t, s)];
          expect(new Set(ids).size, `${t.slug} ${transport} ${accommodation}`).toBe(ids.length);
        }
  });
});

describe("slimme paklijst", () => {
  it("toont kinder- en hondenspullen alleen als dat nodig is", () => {
    const zonder = visibleCategories(kamperen, { ...base, kids: 0 }).map((c) => c.id);
    expect(zonder).not.toContain("kinderen");
    expect(zonder).not.toContain("hond");
    const met = visibleCategories(kamperen, { ...base, dog: true }).map((c) => c.id);
    expect(met).toContain("kinderen");
    expect(met).toContain("hond");
  });

  it("past zich aan op vervoer en verblijf", () => {
    const strand = tripTypeBySlug("strandvakantie")!;
    const vlieg = visibleCategories(strand, { ...strand.defaults, transport: "vliegtuig" }).map((c) => c.id);
    expect(vlieg).toContain("handbagage");
    expect(vlieg).not.toContain("auto");
    expect(visibleCategories(strand, { ...strand.defaults, transport: "auto" }).map((c) => c.id)).toContain("auto");
    expect(visibleCategories(kamperen, { ...base, accommodation: "hotel" }).map((c) => c.id)).not.toContain("tent");
  });

  it("maakt per persoon een eigen afvinkpunt, kinderspullen alleen voor kinderen", () => {
    const cats = visibleCategories(kamperen, base);
    const ondergoed = cats.find((c) => c.id === "kleding")!.items.find((i) => i.id === "ondergoed")!;
    expect(itemPersons(ondergoed, base)).toEqual([0, 1, 2]);
    expect(ondergoed.qty!.text(base)).toBe("4 p.p. (12 totaal)");
    expect(ondergoed.qty!.text({ ...base, nights: 20 })).toBe("7 p.p. (21 totaal)");
    const knuffel = cats.find((c) => c.id === "kinderen")!.items.find((i) => i.id === "knuffel")!;
    expect(itemPersons(knuffel, base)).toEqual([2]);
    expect(packIds(kamperen, base)).toContain("kleding:ondergoed@2");
  });

  it("houdt instellingen binnen grenzen en vult ontbrekende aan (oude gegevens)", () => {
    expect(cleanSettings({ adults: 0, kids: -3, nights: 999 }, kamperen.defaults)).toMatchObject({ adults: 1, kids: 0, nights: 90, accommodation: "tent" });
  });
});

describe("vakantie", () => {
  it("rekent nachten uit de data", () => {
    expect(nightsFromDates("2027-07-12", "2027-07-26")).toBe(14);
    expect(nightsFromDates("2027-07-12", "2027-07-01")).toBeNull();
  });

  it("houdt namen vast bij meer of minder reizigers", () => {
    expect(defaultTravelers({ ...base, adults: 3 }, ["Joey", "Frances", "Zoë"], 2)).toEqual(["Joey", "Frances", "Volwassene 3", "Zoë"]);
    expect(defaultTravelers({ ...base, kids: 0 }, ["Joey", "Frances", "Zoë"], 2)).toEqual(["Joey", "Frances"]);
  });

  it("maakt binnenkomende gegevens netjes", () => {
    const trip = createTrip(kamperen, { name: "Test" });
    const back = normalizeTrip(JSON.parse(JSON.stringify(trip)), trip.id)!;
    expect(back).toEqual(trip);
    expect(normalizeTrip({ type: "onbekend", settings: { adults: "x" }, photos: [{ id: 1 }], checked: [1, "a"] }, "abc")).toMatchObject({ type: "kamperen", checked: ["a"], photos: [] });
  });
});

import { weatherTips } from "@/lib/weather";
describe("weertips", () => {
  it("geeft tips bij regen, hitte en kou", () => {
    const tips = weatherTips([
      { date: "2027-07-12", max: 31, min: 18, rain: 4, symbol: "rain" },
      { date: "2027-07-13", max: 26, min: 8, rain: 0, symbol: "clearsky" },
    ]).map((t) => t.item);
    expect(tips).toEqual(["Paraplu", "Extra zonnebrand (factor 50)", "Mini-ventilator", "Extra warme trui"]);
    expect(weatherTips([])).toEqual([]);
  });
});

import { IMAGES, typeImage } from "@/lib/images";
import { SHOP } from "@/lib/shop";
describe("vakantiewinkel en foto's", () => {
  it("heeft unieke categorieën en lijstjes, met bestaande foto's en types", () => {
    const slugs = SHOP.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const ids = SHOP.flatMap((c) => c.sections.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of SHOP) {
      expect(IMAGES[c.image]).toBeTruthy();
      for (const t of c.types) expect(tripTypeBySlug(t)).toBeTruthy();
      for (const s of c.sections) for (const i of s.items) expect(i.q.length).toBeGreaterThan(2);
    }
  });
  it("heeft voor elk vakantietype een eigen foto", () => {
    for (const t of TRIPS) expect(typeImage(t.slug)).not.toBe(IMAGES.hero);
  });
});
