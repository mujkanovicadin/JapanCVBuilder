/**
 * Data model for one rirekisho (履歴書, Japanese CV).
 *
 * The user fills these fields in English-friendly form. Anything that follows
 * fixed Japanese phrasing (school status, job status, licence verbs) is stored
 * as a code, not as Japanese text, so the rule engine in history.ts can write
 * the correct Japanese for it.
 */
import type { DegreeLevel } from "./countries";

/** Which calendar the whole document uses. A rirekisho must use one style throughout. */
export type DateStyle = "western" | "wareki";

/** Year + month, used by history and licence rows (a rirekisho has 年 and 月 columns). */
export interface YearMonth {
  year: number;
  /** 1-12 */
  month: number;
}

/** A full date, used for birth date and the "as of" date at the top. */
export interface YMD extends YearMonth {
  day: number;
}

/** School level decides the ending word: graduate school uses 修了, others 卒業. */
export type SchoolLevel = "highschool" | "vocational" | "university" | "graduate";

/** How a school period ended (or will end). */
export type SchoolOutcome = "graduated" | "expected" | "withdrew";

export interface EducationEntry {
  id: string;
  level: SchoolLevel;
  /** As it should appear, e.g. 名古屋大学大学院 or "University of Oslo". */
  school: string;
  /** Faculty / department / course, e.g. 経済学研究科. Optional. */
  department: string;
  start: YearMonth | null;
  end: YearMonth | null;
  outcome: SchoolOutcome;
  /** Country code from countries.ts ("JP", "BA", ...). Foreign schools get the country in brackets. "" = not set. */
  country: string;
  /** Degree level; printed after the ending word, e.g. 卒業（学士（経済学））. "" = none. */
  degree: DegreeLevel;
  /** Japanese field for the degree, e.g. 経済学. */
  degreeField: string;
}

export type EmploymentType = "fulltime" | "contract" | "parttime";

/** Reason for leaving; Japanese rirekisho state it in a fixed phrase. */
export type LeaveReason = "personal" | "contractEnd" | "company";

export interface WorkEntry {
  id: string;
  /** Company name as it should appear, e.g. 有限責任監査法人トーマツ or "Deloitte". */
  company: string;
  employmentType: EmploymentType;
  /** Optional one-line description in Japanese, printed under the 入社 line. */
  detail: string;
  start: YearMonth | null;
  /** null when the job is current. */
  end: YearMonth | null;
  current: boolean;
  leaveReason: LeaveReason;
}

/** Licence / qualification. "pass" prints 合格 (exams), "acquire" prints 取得 (licences, scores). */
export interface LicenseEntry {
  id: string;
  name: string;
  date: YearMonth | null;
  verb: "pass" | "acquire";
}

export interface Rirekisho {
  /** Bump when the shape changes, so old saved files can be detected. */
  version: 1;
  dateStyle: DateStyle;
  /** Date printed as 「◯年◯月◯日現在」. */
  asOf: YMD;
  name: string;
  /** Reading of the name. Kana only. */
  furigana: string;
  birthDate: YMD | null;
  /** Optional since the 2021 MHLW template. Empty string = not stated. */
  gender: string;
  postalCode: string;
  address: string;
  addressFurigana: string;
  phone: string;
  email: string;
  /** Photo as a data URL (stays in the browser). Empty when none. */
  photo: string;
  education: EducationEntry[];
  work: WorkEntry[];
  licenses: LicenseEntry[];
  /** 志望の動機、特技、好きな学科、アピールポイントなど */
  motivation: string;
  /** 本人希望記入欄 */
  wishes: string;
}

/** One row in the 学歴・職歴 or 免許・資格 table. */
export interface Line {
  year: string;
  month: string;
  text: string;
  align: "left" | "center" | "right";
}
