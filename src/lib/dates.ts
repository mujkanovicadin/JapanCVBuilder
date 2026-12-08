/**
 * Date formatting for the rirekisho.
 *
 * Japanese era (和暦) rules:
 *  - 令和 starts 2019-05-01, 平成 1989-01-08, 昭和 1926-12-25.
 *  - The first year of an era is written 元年, not 1年.
 *  - For year-month rows we use the era in effect on the 1st of that month
 *    (so 2019年5月 = 令和元年5月, 2019年4月 = 平成31年4月).
 */
import type { DateStyle, YearMonth, YMD } from "./types";

interface Era {
  name: string;
  start: YMD;
}

/** Newest first, so the first era whose start is <= the date wins. */
const ERAS: Era[] = [
  { name: "令和", start: { year: 2019, month: 5, day: 1 } },
  { name: "平成", start: { year: 1989, month: 1, day: 8 } },
  { name: "昭和", start: { year: 1926, month: 12, day: 25 } },
];

/** Compare two dates: negative if a < b, 0 if equal, positive if a > b. */
export function compareYMD(a: YMD, b: YMD): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

/** Same as compareYMD but for year-month values. */
export function compareYM(a: YearMonth, b: YearMonth): number {
  return a.year - b.year || a.month - b.month;
}

/** Era name and era year for a full date, e.g. 2026-12-07 -> { era: "令和", year: 8 }. */
export function toEra(date: YMD): { era: string; year: number } {
  for (const era of ERAS) {
    if (compareYMD(date, era.start) >= 0) {
      return { era: era.name, year: date.year - era.start.year + 1 };
    }
  }
  throw new Error(`Date before 昭和 is not supported: ${date.year}`);
}

function eraYearText(date: YMD): string {
  const { era, year } = toEra(date);
  return `${era}${year === 1 ? "元" : year}`;
}

/** The text for the 年 column of a history row: "2024" or "令和6". */
export function yearColumn(ym: YearMonth, style: DateStyle): string {
  return style === "western" ? String(ym.year) : eraYearText({ ...ym, day: 1 });
}

/** A full date as one string: "2026年12月7日" or "令和8年12月7日". */
export function formatFullDate(d: YMD, style: DateStyle): string {
  const year = style === "western" ? String(d.year) : eraYearText(d);
  return `${year}年${d.month}月${d.day}日`;
}

/** Age in completed years (満年齢) on a given date. */
export function ageOn(birth: YMD, on: YMD): number {
  let age = on.year - birth.year;
  if (on.month < birth.month || (on.month === birth.month && on.day < birth.day)) age -= 1;
  return age;
}

/** True if the values form a real calendar date (e.g. rejects Feb 30). */
export function isValidYMD(d: YMD): boolean {
  if (!Number.isInteger(d.year) || !Number.isInteger(d.month) || !Number.isInteger(d.day)) return false;
  if (d.month < 1 || d.month > 12 || d.day < 1) return false;
  const daysInMonth = new Date(d.year, d.month, 0).getDate();
  return d.day <= daysInMonth;
}

/** Today's date in the user's local time zone. */
export function today(): YMD {
  const n = new Date();
  return { year: n.getFullYear(), month: n.getMonth() + 1, day: n.getDate() };
}
