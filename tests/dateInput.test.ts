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

import { formatTyping } from "../src/lib/dateInput";
describe("formatTyping", () => {
  const typeAll = (s: string) => [...s].reduce((acc, ch) => formatTyping(acc, acc + ch), "");
  it("zet de streepjes zelf", () => {
    expect(typeAll("15072027")).toBe("15-07-2027");
    expect(typeAll("1507")).toBe("15-07-");
    expect(typeAll("1.7.2027")).toBe("1-7-2027");
    expect(typeAll("15.07.2027")).toBe("15-07-2027");
    expect(typeAll("12/7")).toBe("12-7");
    expect(typeAll("120727")).toBe("12-07-27");
  });
  it("laat wissen, woorden en ISO met rust", () => {
    expect(formatTyping("15-", "15")).toBe("15");
    expect(formatTyping("12 jul", "12 juli")).toBe("12 juli");
    expect(formatTyping("", "2027-07-12")).toBe("2027-07-12");
  });
  it("blijft te begrijpen", () => {
    expect(parseDateInput(typeAll("15072027"), undefined, today)).toBe("2027-07-15");
    expect(parseDateInput(typeAll("1.7.2027"), undefined, today)).toBe("2027-07-01");
  });
});
