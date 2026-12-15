import { describe, expect, it } from "vitest";
import { TRIPS, allCheckIds, cleanSettings, tripBySlug, visibleCategories, visibleTimeline } from "@/lib/trips";

const kamperen = tripBySlug("kamperen")!;

describe("vakantietypes", () => {
  it("heeft drie types met unieke slugs", () => {
    expect(TRIPS.map((t) => t.slug)).toEqual(["kamperen", "wintersport", "strandvakantie"]);
  });

  it("heeft geen dubbele afvinkpunten", () => {
    for (const t of TRIPS) {
      for (const transport of ["auto", "vliegtuig"] as const) {
        const ids = allCheckIds(t, { adults: 2, kids: 2, nights: 7, dog: true, transport });
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
  });
});

describe("slimme paklijst", () => {
  it("toont kinder- en hondenspullen alleen als dat nodig is", () => {
    const zonder = visibleCategories(kamperen, { adults: 2, kids: 0, nights: 5, dog: false, transport: "auto" }).map((c) => c.id);
    expect(zonder).not.toContain("kinderen");
    expect(zonder).not.toContain("hond");
    const met = visibleCategories(kamperen, { adults: 2, kids: 1, nights: 5, dog: true, transport: "auto" }).map((c) => c.id);
    expect(met).toContain("kinderen");
    expect(met).toContain("hond");
  });

  it("toont autospullen alleen met de auto", () => {
    const strand = tripBySlug("strandvakantie")!;
    const vlieg = visibleCategories(strand, { ...strand.defaults, transport: "vliegtuig" }).map((c) => c.id);
    expect(vlieg).not.toContain("auto");
    expect(vlieg).toContain("handbagage");
    const auto = visibleCategories(strand, { ...strand.defaults, transport: "auto" }).map((c) => c.id);
    expect(auto).toContain("auto");
    expect(visibleTimeline(strand, { ...strand.defaults, transport: "vliegtuig" }).flatMap((p) => p.tasks.map((t) => t.id))).toContain("t-inchecken");
  });

  it("rekent kleding uit per dag, met wassen na een week", () => {
    const kleding = visibleCategories(kamperen, { adults: 2, kids: 1, nights: 3, dog: false, transport: "auto" }).find((c) => c.id === "kleding")!;
    const s = { adults: 2, kids: 1, nights: 3, dog: false, transport: "auto" as const };
    expect(kleding.items.find((i) => i.id === "ondergoed")!.qty!(s)).toBe("4 p.p. (12 totaal)");
    expect(kleding.items.find((i) => i.id === "ondergoed")!.qty!({ ...s, nights: 20 })).toBe("7 p.p. (21 totaal)");
  });

  it("houdt instellingen binnen grenzen", () => {
    expect(cleanSettings({ adults: 0, kids: -3, nights: 999 }, kamperen.defaults)).toMatchObject({ adults: 1, kids: 0, nights: 60 });
  });
});
