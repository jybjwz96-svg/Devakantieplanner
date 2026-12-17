import { describe, expect, it } from "vitest";
import { createTrip, normalizeTrip } from "@/lib/trip";
import { progressOf } from "@/lib/progress";
import { TRIPS, packIds, tripTypeBySlug, visibleCategories, type Settings } from "@/lib/trips";

const T = (slug: string) => tripTypeBySlug(slug)!;
const cats = (slug: string, s: Partial<Settings> = {}) => visibleCategories(T(slug), { ...T(slug).defaults, ...s });
const catIds = (slug: string, s: Partial<Settings> = {}) => cats(slug, s).map((c) => c.id);
const itemIds = (slug: string, s: Partial<Settings> = {}) => cats(slug, s).flatMap((c) => c.items.map((i) => i.id));

describe("uitgebreide paklijst", () => {
  it("toont elk punt maar één keer, in elke combinatie", () => {
    for (const t of TRIPS)
      for (const transport of ["auto", "vliegtuig", "trein"] as const)
        for (const accommodation of ["tent", "camper", "hotel", "appartement", "vakantiehuis"] as const)
          for (const kids of [0, 2]) {
            const s = { adults: 2, kids, nights: 9, dog: true, transport, accommodation };
            const keys = visibleCategories(t, s).flatMap((c) => c.items.map((i) => i.group ?? i.id));
            expect(new Set(keys).size, `${t.slug} ${transport} ${accommodation} ${kids}`).toBe(keys.length);
          }
  });

  it("kamperen: tent, stroom, keuken en sanitair; geen tent bij een hotel", () => {
    const ids = catIds("kamperen");
    for (const c of ["tent", "stroom", "keuken", "sanitair", "buiten", "onderweg", "auto"]) expect(ids).toContain(c);
    const hotel = catIds("kamperen", { accommodation: "hotel" });
    for (const c of ["tent", "stroom", "keuken", "sanitair"]) expect(hotel).not.toContain(c);
  });

  it("vliegvakantie: handbagage en koffer, geen auto", () => {
    const ids = catIds("vliegvakantie");
    expect(ids).toContain("handbagage");
    expect(ids).toContain("koffer");
    expect(ids).not.toContain("auto");
    expect(ids).not.toContain("onderweg");
    expect(itemIds("vliegvakantie")).toContain("vloeistoffen");
  });

  it("kinderen en hond alleen als ze meegaan", () => {
    expect(catIds("gezinsvakantie")).toEqual(expect.arrayContaining(["kinderen", "gezin"]));
    expect(catIds("gezinsvakantie", { kids: 0 })).not.toContain("kinderen");
    expect(catIds("gezinsvakantie", { kids: 0 })).not.toContain("gezin");
    expect(catIds("stedentrip")).not.toContain("hond");
    expect(catIds("stedentrip", { dog: true })).toContain("hond");
    expect(itemIds("stedentrip", { dog: true })).toEqual(expect.arrayContaining(["bakken", "riem", "dierenpaspoort", "bench", "poepzakjes", "medicijnen-hond"]));
  });

  it("reisdocumenten zijn één afvinkpunt, geen aantal per persoon", () => {
    const docs = cats("kamperen").find((c) => c.id === "documenten")!;
    for (const id of ["paspoort", "zorgpas", "boeking", "rijbewijs"]) {
      const i = docs.items.find((x) => x.id === id)!;
      expect(i.qty, id).toBeUndefined();
    }
    expect(packIds(T("kamperen"), T("kamperen").defaults)).toContain("documenten:paspoort");
  });

  it("niet nodig: punten en hele categorieën tellen niet mee", () => {
    const t = createTrip(T("kamperen"));
    const before = progressOf(t).pack.total;
    const one = progressOf({ ...t, skipped: ["tent:pomp"] }).pack.total;
    expect(one).toBe(before - 1);
    const cat = progressOf({ ...t, skipped: ["gezin"] }).pack.total;
    expect(cat).toBe(before - cats("kamperen").find((c) => c.id === "gezin")!.items.length);
  });
});

describe("bestaande vakanties", () => {
  it("behoudt afgevinkte paspoorten als iedereen ze had afgevinkt", () => {
    const t = createTrip(T("kamperen"));
    const n = t.travelers.length;
    const all = Array.from({ length: n }, (_, i) => `documenten:paspoort@${i}`);
    const back = normalizeTrip({ ...t, checked: [...all, "documenten:zorgpas@0", "tent:tent"] }, t.id)!;
    expect(back.checked).toContain("documenten:paspoort");
    expect(back.checked).not.toContain("documenten:zorgpas");
    expect(back.checked).toContain("tent:tent");
    expect(back.skipped).toEqual([]);
  });

  it("houdt eigen artikelen met en zonder categorie", () => {
    const t = createTrip(T("kamperen"));
    const back = normalizeTrip({ ...t, custom: [{ id: "a", name: "Gitaar" }, { id: "b", name: "Hamer", cat: "tent" }], skipped: ["gezin", 3] }, t.id)!;
    expect(back.custom).toEqual([{ id: "a", name: "Gitaar" }, { id: "b", name: "Hamer", cat: "tent" }]);
    expect(back.skipped).toEqual(["gezin"]);
  });

  it("oude vlieg- en roadtrip-afvinkpunten bestaan nog", () => {
    const v = packIds(T("vliegvakantie"), T("vliegvakantie").defaults);
    for (const k of ["koffer:koffer", "koffer:packingcubes", "koffer:waszakje", "koffer:zwemkleding@0"]) expect(v).toContain(k);
    const r = packIds(T("roadtrip"), T("roadtrip").defaults);
    for (const k of ["onderweg:koelbox", "onderweg:playlist", "onderweg:weekendtas"]) expect(r).toContain(k);
    const g = packIds(T("gezinsvakantie"), T("gezinsvakantie").defaults);
    for (const k of ["gezin:buggy", "kinderen:spelletjes", "kinderen:knuffel@2"]) expect(g).toContain(k);
  });
});

describe("verhuisde punten", () => {
  it("neemt afgevinkte kofferlabels mee naar de koffer-categorie", () => {
    const t = createTrip(T("strandvakantie"));
    const back = normalizeTrip({ ...t, checked: ["handbagage:kofferlabel", "apotheek:zonnebrand"] }, t.id)!;
    expect(back.checked).toEqual(expect.arrayContaining(["koffer:kofferlabel", "strand:strandzonnebrand"]));
  });
});
