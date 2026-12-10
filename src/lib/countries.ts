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
  /** Typical first and last month of secondary school. Left out where it varies or is unsure. */
  school?: { start: number; end: number };
  /** Typical first and last month of university. Left out where it varies or is unsure. */
  university?: { start: number; end: number };
  /** Local names of upper-secondary school, shown as a hint ("this counts as high school"). */
  highSchoolTerms?: string;
}

type M = { start: number; end: number };
const m = (start: number, end: number): M => ({ start, end });

/** Japan first, then the rest A to Z by English name. */
const LIST: CountryInfo[] = [
  { code: "AU", nameEn: "Australia", nameJa: "オーストラリア", school: m(1, 12), university: m(2, 11), highSchoolTerms: "high school (Years 11-12)" },
  { code: "BD", nameEn: "Bangladesh", nameJa: "バングラデシュ", school: m(1, 12), highSchoolTerms: "HSC, college" },
  { code: "BA", nameEn: "Bosnia and Herzegovina", nameJa: "ボスニア・ヘルツェゴビナ", school: m(9, 6), university: m(10, 7), highSchoolTerms: "gimnazija, srednja škola" },
  { code: "BR", nameEn: "Brazil", nameJa: "ブラジル", school: m(2, 12), university: m(2, 12), highSchoolTerms: "ensino médio" },
  { code: "KH", nameEn: "Cambodia", nameJa: "カンボジア" },
  { code: "CA", nameEn: "Canada", nameJa: "カナダ", school: m(9, 6), university: m(9, 4), highSchoolTerms: "high school" },
  { code: "CN", nameEn: "China", nameJa: "中国", school: m(9, 6), university: m(9, 6), highSchoolTerms: "高中 / 高级中学" },
  { code: "HR", nameEn: "Croatia", nameJa: "クロアチア", school: m(9, 6), university: m(10, 7), highSchoolTerms: "gimnazija, srednja škola" },
  { code: "EG", nameEn: "Egypt", nameJa: "エジプト", highSchoolTerms: "thanaweya amma" },
  { code: "FI", nameEn: "Finland", nameJa: "フィンランド", school: m(8, 6), highSchoolTerms: "lukio" },
  { code: "FR", nameEn: "France", nameJa: "フランス", school: m(9, 7), university: m(9, 6), highSchoolTerms: "lycée" },
  { code: "DE", nameEn: "Germany", nameJa: "ドイツ", highSchoolTerms: "Gymnasium (Oberstufe), Abitur" },
  { code: "IN", nameEn: "India", nameJa: "インド", school: m(4, 3), highSchoolTerms: "higher secondary (Class 11-12)" },
  { code: "ID", nameEn: "Indonesia", nameJa: "インドネシア", school: m(7, 6), university: m(9, 8), highSchoolTerms: "SMA, SMK" },
  { code: "IE", nameEn: "Ireland", nameJa: "アイルランド", school: m(9, 6), university: m(9, 5), highSchoolTerms: "secondary school (Leaving Certificate)" },
  { code: "IT", nameEn: "Italy", nameJa: "イタリア", school: m(9, 6), highSchoolTerms: "liceo, istituto tecnico" },
  { code: "MY", nameEn: "Malaysia", nameJa: "マレーシア", highSchoolTerms: "secondary school (SPM)" },
  { code: "MX", nameEn: "Mexico", nameJa: "メキシコ", school: m(8, 7), highSchoolTerms: "preparatoria, bachillerato" },
  { code: "MN", nameEn: "Mongolia", nameJa: "モンゴル", school: m(9, 6), university: m(9, 6) },
  { code: "MM", nameEn: "Myanmar", nameJa: "ミャンマー" },
  { code: "NP", nameEn: "Nepal", nameJa: "ネパール", school: m(4, 3), university: m(4, 3), highSchoolTerms: "+2 / higher secondary school" },
  { code: "NL", nameEn: "Netherlands", nameJa: "オランダ", highSchoolTerms: "HAVO, VWO" },
  { code: "NZ", nameEn: "New Zealand", nameJa: "ニュージーランド", school: m(2, 12), university: m(2, 11), highSchoolTerms: "secondary school (NCEA)" },
  { code: "NG", nameEn: "Nigeria", nameJa: "ナイジェリア", highSchoolTerms: "senior secondary school (WAEC)" },
  { code: "NO", nameEn: "Norway", nameJa: "ノルウェー", school: m(8, 6), university: m(8, 6), highSchoolTerms: "videregående skole" },
  { code: "PK", nameEn: "Pakistan", nameJa: "パキスタン", highSchoolTerms: "intermediate (FA, FSc)" },
  { code: "PE", nameEn: "Peru", nameJa: "ペルー", school: m(3, 12), university: m(3, 12), highSchoolTerms: "educación secundaria" },
  { code: "PH", nameEn: "Philippines", nameJa: "フィリピン", highSchoolTerms: "senior high school (Grades 11-12)" },
  { code: "PL", nameEn: "Poland", nameJa: "ポーランド", school: m(9, 6), highSchoolTerms: "liceum, technikum" },
  { code: "PT", nameEn: "Portugal", nameJa: "ポルトガル", school: m(9, 6), highSchoolTerms: "ensino secundário" },
  { code: "RU", nameEn: "Russia", nameJa: "ロシア", school: m(9, 6), university: m(9, 6), highSchoolTerms: "школа (10-11 класс)" },
  { code: "RS", nameEn: "Serbia", nameJa: "セルビア", school: m(9, 6), university: m(10, 7), highSchoolTerms: "gimnazija, srednja škola" },
  { code: "KR", nameEn: "South Korea", nameJa: "韓国", school: m(3, 2), university: m(3, 2), highSchoolTerms: "고등학교" },
  { code: "ES", nameEn: "Spain", nameJa: "スペイン", school: m(9, 6), highSchoolTerms: "bachillerato" },
  { code: "LK", nameEn: "Sri Lanka", nameJa: "スリランカ", school: m(1, 12), highSchoolTerms: "A-levels" },
  { code: "SE", nameEn: "Sweden", nameJa: "スウェーデン", school: m(8, 6), university: m(8, 6), highSchoolTerms: "gymnasium" },
  { code: "TW", nameEn: "Taiwan", nameJa: "台湾", school: m(9, 6), university: m(9, 6), highSchoolTerms: "高中 / 高級中學" },
  { code: "TH", nameEn: "Thailand", nameJa: "タイ", school: m(5, 3), highSchoolTerms: "มัธยมปลาย (Mattayom 4-6)" },
  { code: "TR", nameEn: "Turkey", nameJa: "トルコ", school: m(9, 6), university: m(9, 6), highSchoolTerms: "lise" },
  { code: "UA", nameEn: "Ukraine", nameJa: "ウクライナ", school: m(9, 6), university: m(9, 6) },
  { code: "GB", nameEn: "United Kingdom", nameJa: "イギリス", school: m(9, 7), university: m(9, 6), highSchoolTerms: "sixth form, college (A-levels)" },
  { code: "US", nameEn: "United States", nameJa: "アメリカ合衆国", school: m(9, 6), university: m(9, 5), highSchoolTerms: "high school" },
  { code: "UZ", nameEn: "Uzbekistan", nameJa: "ウズベキスタン", school: m(9, 6) },
  { code: "VN", nameEn: "Vietnam", nameJa: "ベトナム", school: m(9, 5), university: m(9, 6), highSchoolTerms: "trung học phổ thông (THPT)" },
];

export const COUNTRIES: CountryInfo[] = [
  { code: "JP", nameEn: "Japan", nameJa: "日本", school: m(4, 3), university: m(4, 3), highSchoolTerms: "高等学校" },
  ...LIST.sort((a, b) => a.nameEn.localeCompare(b.nameEn)),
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
  return (university ? c.university : c.school) ?? null;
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
