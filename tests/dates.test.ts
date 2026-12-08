// Tests for Japanese-era conversion, age and date validity (src/lib/dates.ts).
import { ageOn, formatFullDate, isValidYMD, toEra, yearColumn } from "../src/lib/dates";

describe("toEra", () => {
  it("switches from 平成 to 令和 on 2019-05-01", () => {
    expect(toEra({ year: 2019, month: 4, day: 30 })).toEqual({ era: "平成", year: 31 });
    expect(toEra({ year: 2019, month: 5, day: 1 })).toEqual({ era: "令和", year: 1 });
  });
  it("switches from 昭和 to 平成 on 1989-01-08", () => {
    expect(toEra({ year: 1989, month: 1, day: 7 })).toEqual({ era: "昭和", year: 64 });
    expect(toEra({ year: 1989, month: 1, day: 8 })).toEqual({ era: "平成", year: 1 });
  });
  it("rejects dates before 昭和", () => {
    expect(() => toEra({ year: 1900, month: 1, day: 1 })).toThrow();
  });
});

describe("yearColumn", () => {
  it("prints the western year", () => {
    expect(yearColumn({ year: 2024, month: 4 }, "western")).toBe("2024");
  });
  it("prints 元 for the first year of an era", () => {
    expect(yearColumn({ year: 2019, month: 5 }, "wareki")).toBe("令和元");
    expect(yearColumn({ year: 2019, month: 4 }, "wareki")).toBe("平成31");
  });
  it("prints later era years as numbers", () => {
    expect(yearColumn({ year: 2026, month: 12 }, "wareki")).toBe("令和8");
  });
});

describe("formatFullDate", () => {
  it("formats both styles", () => {
    const d = { year: 2026, month: 12, day: 7 };
    expect(formatFullDate(d, "western")).toBe("2026年12月7日");
    expect(formatFullDate(d, "wareki")).toBe("令和8年12月7日");
  });
});

describe("ageOn", () => {
  const birth = { year: 2000, month: 4, day: 15 };
  it("counts completed years only", () => {
    expect(ageOn(birth, { year: 2026, month: 4, day: 14 })).toBe(25);
    expect(ageOn(birth, { year: 2026, month: 4, day: 15 })).toBe(26);
  });
});

describe("isValidYMD", () => {
  it("knows month lengths and leap years", () => {
    expect(isValidYMD({ year: 2024, month: 2, day: 29 })).toBe(true);
    expect(isValidYMD({ year: 2025, month: 2, day: 29 })).toBe(false);
    expect(isValidYMD({ year: 2025, month: 13, day: 1 })).toBe(false);
  });
});
