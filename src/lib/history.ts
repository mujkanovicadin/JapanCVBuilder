/**
 * Builds the rows of the 学歴・職歴 (education and work) and 免許・資格
 * (licences) tables. This is the core value of the app: the user picks
 * statuses from dropdowns and this file writes the Japanese the way Japanese
 * recruiters expect it.
 *
 * Conventions applied:
 *  - Centered heading 学歴, then each school: "<school> <department> 入学", then
 *    卒業 / 修了 (graduate school) / 卒業見込み / 修了見込み / 中途退学.
 *  - Centered heading 職歴, then each job: "<company> 入社", an optional detail
 *    line, then the leaving phrase, e.g. 一身上の都合により退社.
 *  - No jobs: a single なし row.
 *  - Current job: a dateless 現在に至る row after the last job.
 *  - Right-aligned 以上 closes the table.
 *  - Licences: "<name> 合格" or "<name> 取得", or 特になし when empty.
 */
import { countryLabel, degreeName } from "./countries";
import { compareYM, yearColumn } from "./dates";
import type {
  DateStyle,
  EducationEntry,
  EmploymentType,
  LeaveReason,
  Line,
  LicenseEntry,
  Rirekisho,
  WorkEntry,
  YearMonth,
} from "./types";

/** Table capacity of the A4 layout in Preview.tsx. Validation warns above these. */
export const PAGE1_HISTORY_ROWS = 20;
export const PAGE2_HISTORY_ROWS = 6;
export const LICENSE_ROWS = 6;

const EMPLOYMENT_SUFFIX: Record<EmploymentType, string> = {
  fulltime: "",
  contract: "（契約社員）",
  parttime: "（アルバイト）",
};

const LEAVE_PHRASE: Record<LeaveReason, string> = {
  personal: "一身上の都合により退社",
  contractEnd: "契約期間満了により退社",
  company: "会社都合により退社",
};

function dated(ym: YearMonth | null, style: DateStyle, text: string): Line {
  return {
    year: ym ? yearColumn(ym, style) : "",
    month: ym ? String(ym.month) : "",
    text,
    align: "left",
  };
}

const plain = (text: string, align: Line["align"] = "left"): Line => ({ year: "", month: "", text, align });

/** Join name parts with a full-width space, skipping empty parts. */
function join(...parts: string[]): string {
  return parts.map((p) => p.trim()).filter(Boolean).join("　");
}

/** Sort by start date; entries without a start go last, keeping their order. */
function byStart<T extends { start: YearMonth | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (!a.start) return b.start ? 1 : 0;
    if (!b.start) return -1;
    return compareYM(a.start, b.start);
  });
}

export function endingWord(e: EducationEntry): string {
  const graduate = e.level === "graduate";
  switch (e.outcome) {
    case "graduated":
      return graduate ? "修了" : "卒業";
    case "expected":
      return graduate ? "修了見込み" : "卒業見込み";
    case "withdrew":
      return "中途退学";
  }
}

/**
 * School name as printed: school, department, then the country in brackets for
 * foreign schools, e.g. 「University of Sarajevo　School of Economics（ボスニア・ヘルツェゴビナ）」.
 */
export function schoolName(e: EducationEntry): string {
  return join(e.school, e.department) + countryLabel(e.country);
}

export function educationLines(entries: EducationEntry[], style: DateStyle): Line[] {
  const lines: Line[] = [plain("学歴", "center")];
  for (const e of byStart(entries)) {
    const name = schoolName(e);
    // The degree, e.g. 学士（経済学）, follows the ending word unless the user withdrew.
    const degree = e.outcome === "withdrew" ? "" : degreeName(e.degree, e.degreeField);
    lines.push(dated(e.start, style, `${name}　入学`));
    lines.push(dated(e.end, style, `${name}　${endingWord(e)}${degree ? `（${degree}）` : ""}`));
  }
  return lines;
}

export function workLines(entries: WorkEntry[], style: DateStyle): Line[] {
  const lines: Line[] = [plain("職歴", "center")];
  const jobs = byStart(entries);
  if (jobs.length === 0) {
    lines.push(plain("なし"));
    return lines;
  }
  for (const w of jobs) {
    lines.push(dated(w.start, style, `${w.company.trim()}　入社${EMPLOYMENT_SUFFIX[w.employmentType]}`));
    if (w.detail.trim()) lines.push(plain(`　${w.detail.trim()}`));
    if (!w.current) lines.push(dated(w.end, style, LEAVE_PHRASE[w.leaveReason]));
  }
  // 現在に至る only makes sense if the most recent job is still ongoing.
  if (jobs.some((w) => w.current)) lines.push(plain("現在に至る"));
  return lines;
}

/** All rows of the 学歴・職歴 table, ending with 以上. */
export function historyLines(r: Pick<Rirekisho, "education" | "work" | "dateStyle">): Line[] {
  return [...educationLines(r.education, r.dateStyle), ...workLines(r.work, r.dateStyle), plain("以上", "right")];
}

export function licenseLines(entries: LicenseEntry[], style: DateStyle): Line[] {
  const valid = entries.filter((l) => l.name.trim());
  if (valid.length === 0) return [plain("特になし")];
  return byStart(valid.map((l) => ({ ...l, start: l.date }))).map((l) =>
    dated(l.date, style, `${l.name.trim()}　${l.verb === "pass" ? "合格" : "取得"}`),
  );
}

/**
 * Printed width of a row in full-width characters (half-width letters count 0.5).
 * The text column holds about 40 full-width characters at the normal font size;
 * Preview.tsx shrinks the font for longer rows and validate.ts warns above MAX_ROW_WIDTH.
 */
export function visualWidth(text: string): number {
  let w = 0;
  for (const ch of text) w += ch.charCodeAt(0) < 0x2000 ? 0.5 : 1;
  return w;
}

export const NORMAL_ROW_WIDTH = 40;
export const MAX_ROW_WIDTH = 56;

/** CSS class for a row: normal, smaller font, or smallest font. */
export function rowSizeClass(text: string): "" | "tight" | "tighter" {
  const w = visualWidth(text);
  if (w <= NORMAL_ROW_WIDTH) return "";
  return w <= 47 ? "tight" : "tighter";
}
