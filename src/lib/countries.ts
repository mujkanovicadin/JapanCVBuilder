/**
 * Country data for foreign education entries.
 *
 * Japanese recruiters can't place a foreign school by its name alone, so the
 * rirekisho shows the country in brackets, e.g. 「サラエボ大学（ボスニア・ヘルツェゴビナ）」.
 * The typical school-year months pre-fill start/end months when the user only
 * knows the year. They are typical values, not rules: the form always lets the
 * user change them, and the UI says so.
 */

export interface CountryInfo {
  code: string;
  nameEn: string;
  /** Name as printed on the rirekisho. */
  nameJa: string;
  /** Typical first and last month of secondary school. */
  school: { start: number; end: number };
  /** Typical first and last month of university. */
  university: { start: number; end: number };
  /** Local names of upper-secondary school, shown as a hint ("this counts as high school"). */
  highSchoolTerms: string;
}

export const COUNTRIES: CountryInfo[] = [
  { code: "JP", nameEn: "Japan", nameJa: "日本", school: { start: 4, end: 3 }, university: { start: 4, end: 3 }, highSchoolTerms: "高等学校" },
  { code: "BA", nameEn: "Bosnia and Herzegovina", nameJa: "ボスニア・ヘルツェゴビナ", school: { start: 9, end: 6 }, university: { start: 10, end: 7 }, highSchoolTerms: "gimnazija, srednja škola" },
  { code: "HR", nameEn: "Croatia", nameJa: "クロアチア", school: { start: 9, end: 6 }, university: { start: 10, end: 7 }, highSchoolTerms: "gimnazija, srednja škola" },
  { code: "RS", nameEn: "Serbia", nameJa: "セルビア", school: { start: 9, end: 6 }, university: { start: 10, end: 7 }, highSchoolTerms: "gimnazija, srednja škola" },
  { code: "NO", nameEn: "Norway", nameJa: "ノルウェー", school: { start: 8, end: 6 }, university: { start: 8, end: 6 }, highSchoolTerms: "videregående skole" },
  { code: "VN", nameEn: "Vietnam", nameJa: "ベトナム", school: { start: 9, end: 5 }, university: { start: 9, end: 6 }, highSchoolTerms: "trung học phổ thông (THPT)" },
  { code: "CN", nameEn: "China", nameJa: "中国", school: { start: 9, end: 6 }, university: { start: 9, end: 6 }, highSchoolTerms: "高中 / 高级中学" },
  { code: "KR", nameEn: "South Korea", nameJa: "韓国", school: { start: 3, end: 2 }, university: { start: 3, end: 2 }, highSchoolTerms: "고등학교" },
  { code: "NP", nameEn: "Nepal", nameJa: "ネパール", school: { start: 4, end: 3 }, university: { start: 4, end: 3 }, highSchoolTerms: "+2 / higher secondary school" },
  { code: "ID", nameEn: "Indonesia", nameJa: "インドネシア", school: { start: 7, end: 6 }, university: { start: 9, end: 8 }, highSchoolTerms: "SMA, SMK" },
  { code: "US", nameEn: "United States", nameJa: "アメリカ合衆国", school: { start: 9, end: 6 }, university: { start: 9, end: 5 }, highSchoolTerms: "high school" },
  { code: "GB", nameEn: "United Kingdom", nameJa: "イギリス", school: { start: 9, end: 7 }, university: { start: 9, end: 6 }, highSchoolTerms: "sixth form, college (A-levels)" },
];

export function findCountry(code: string): CountryInfo | undefined {
  return COUNTRIES.find((c) => c.code === code);
}

/** Bracketed country label for foreign schools; empty for Japan or no country. */
export function countryLabel(code: string): string {
  const c = findCountry(code);
  return c && c.code !== "JP" ? `（${c.nameJa}）` : "";
}

/** Typical start/end month for a school type in a country, or null if unknown. */
export function typicalMonths(code: string, university: boolean): { start: number; end: number } | null {
  const c = findCountry(code);
  if (!c) return null;
  return university ? c.university : c.school;
}

/* ---------- degrees ---------- */

export type DegreeLevel = "" | "bachelor" | "master" | "doctor";

const DEGREE_TITLE: Record<Exclude<DegreeLevel, "">, string> = {
  bachelor: "学士",
  master: "修士",
  doctor: "博士",
};

/** Common fields of study with their Japanese degree field. */
export const DEGREE_FIELDS: { en: string; ja: string }[] = [
  { en: "Economics", ja: "経済学" },
  { en: "Business / Management", ja: "経営学" },
  { en: "Commerce / Accounting", ja: "商学" },
  { en: "Law", ja: "法学" },
  { en: "Political science / Policy", ja: "政治学" },
  { en: "International relations", ja: "国際関係学" },
  { en: "Engineering", ja: "工学" },
  { en: "Computer science / Informatics", ja: "情報学" },
  { en: "Science", ja: "理学" },
  { en: "Arts / Literature / Languages", ja: "文学" },
  { en: "Education", ja: "教育学" },
  { en: "Social sciences", ja: "社会学" },
  { en: "Medicine", ja: "医学" },
  { en: "Agriculture", ja: "農学" },
  { en: "Tourism", ja: "観光学" },
];

/** e.g. ("master", "経済学") -> "修士（経済学）". Empty when level or field is missing. */
export function degreeName(level: DegreeLevel, field: string): string {
  if (!level || !field.trim()) return "";
  return `${DEGREE_TITLE[level]}（${field.trim()}）`;
}
