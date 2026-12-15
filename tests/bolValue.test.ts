import { describe, expect, it } from "vitest";
import { isAccessory, missesMust, pickValue, splitExclusions } from "../src/lib/bolMatch";

describe("productkeuze", () => {
  it("+woord moet in de titel staan", () => {
    expect(splitExclusions("+tarp camping !clips")).toEqual({ query: "tarp camping", exclude: ["clips"], must: ["tarp"], max: null });
    expect(missesMust("Tent clips / Tarp Clips / Canvas", ["tarp"])).toBe(false);
    expect(missesMust("Xiaomi Elektrische Pomp - Caravans", ["gasdrukregelaar"])).toBe(true);
  });
  it("herkent losse onderdelen, tenzij erom gevraagd", () => {
    expect(isAccessory("Handdoek clips - Badlaken knijpers", "strandlaken groot")).toBe(true);
    expect(isAccessory("Rubberen hamer met tent haringen uittrekker", "haringen tent staal")).toBe(true);
    expect(isAccessory("Tablet Houder Auto Hoofdsteun", "tablethouder hoofdsteun auto")).toBe(false);
    expect(isAccessory("Funnies Strandlaken XXL", "strandlaken groot")).toBe(false);
  });
  it("kiest de voordeligste uit de top 3, geen rommel", () => {
    const list = [{ price: 30 }, { price: 25 }, { price: 40 }, { price: 9 }, { price: 28 }];
    expect(pickValue(list)?.price).toBe(25);
    expect(pickValue([{ price: 3 }, { price: 30 }, { price: 28 }, { price: 35 }])?.price).toBe(28);
    expect(pickValue([{ price: null }])?.price).toBe(null);
  });
});

import { shortTitle } from "../src/lib/bolMatch";
describe("korte titels", () => {
  it("houdt het herkenbare deel", () => {
    expect(shortTitle("Bo-Camp - Autokoelbox - Arctic - Blauw - Polyethyleen - 12 Liter")).toBe("Bo-Camp Autokoelbox");
    expect(shortTitle("Intex Twin Ultra Plush Luchtbed met ingebouwde pomp - 191x99x46 cm")).toBe("Intex Twin Ultra Plush Luchtbed met ingebouwde pomp");
    expect(shortTitle("Camping lamp | Tent hang lamp |Oplaadbare LED")).toBe("Camping lamp Tent hang lamp");
  });
});

import { isAccessory as isAcc2 } from "../src/lib/bolMatch";
import { test as t2, expect as e2 } from "vitest";
t2("stoelhoes telt als accessoire bij campingstoel", () => {
  e2(isAcc2("Velvet Office Chair Slipcover XL - Stoelhoes", "campingstoel hoge rugleuning")).toBe(true);
  e2(isAcc2("Eurotrail Campingstoel hoge rug", "campingstoel hoge rugleuning")).toBe(false);
});

import { splitExclusions as split2 } from "../src/lib/bolMatch";
t2("€-grens wordt gelezen en niet meegezocht", () => {
  e2(split2("+dakzak waterdicht !hoes €90")).toEqual({ query: "dakzak waterdicht", exclude: ["hoes"], must: ["dakzak"], max: 90 });
});
