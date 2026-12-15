import { describe, expect, it } from "vitest";
import { parseDateInput } from "../src/lib/dateInput";

const today = new Date(2026, 11, 15);
describe("parseDateInput", () => {
  it("begrijpt gangbare schrijfwijzen", () => {
    expect(parseDateInput("12-7-2027", undefined, today)).toBe("2027-07-12");
    expect(parseDateInput("12/07/27", undefined, today)).toBe("2027-07-12");
    expect(parseDateInput("12.7.2027", undefined, today)).toBe("2027-07-12");
    expect(parseDateInput("12072027", undefined, today)).toBe("2027-07-12");
    expect(parseDateInput("12 juli 2027", undefined, today)).toBe("2027-07-12");
    expect(parseDateInput("2027-07-12", undefined, today)).toBe("2027-07-12");
  });
  it("kiest zonder jaar de eerstvolgende keer", () => {
    expect(parseDateInput("12-7", undefined, today)).toBe("2027-07-12");
    expect(parseDateInput("20 dec", undefined, today)).toBe("2026-12-20");
    expect(parseDateInput("3-1", "2026-12-28", today)).toBe("2027-01-03");
  });
  it("weigert onzin", () => {
    expect(parseDateInput("31-2-2027", undefined, today)).toBeNull();
    expect(parseDateInput("hallo", undefined, today)).toBeNull();
    expect(parseDateInput("12", undefined, today)).toBeNull();
  });
});
