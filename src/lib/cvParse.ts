/**
 * Read a pasted CV (plain text, usually English) and pull out what a
 * rirekisho needs: contacts, schools, jobs, licences. Runs entirely in the
 * browser, with no network calls.
 *
 * It is a heuristic reader for the common Western CV layout (section
 * headings, one block per school or job with a date range). Everything it
 * finds goes through a review screen before it touches the form, so a wrong
 * guess costs a click, not a wrong CV.
 */
import { COUNTRIES, DEGREE_FIELDS, typicalMonths, type DegreeLevel } from "./countries";
import type { NameLanguage } from "./names";
import { newId } from "./storage";
import type { EducationEntry, LicenseEntry, SchoolLevel, WorkEntry, YearMonth, YMD } from "./types";

export interface ParsedCv {
  /** Name as written in the alphabet, for the katakana helper. */
  name: string;
  /** Best guess at the name's spelling language, from the countries in the CV. */
  nameLanguage: NameLanguage;
  email: string;
  phone: string;
  postalCode: string;
  birthDate: YMD | null;
  education: EducationEntry[];
  work: WorkEntry[];
  licenses: LicenseEntry[];
  /** Things the reader guessed and the person should check, in plain English. */
  notes: string[];
}

/* ---------- dates ---------- */

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};
const MONTH_RE = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
/** One date: "Mar 2020", "March, 2020", "03/2020", "2020-03", "2020/3", "2020.03" or "2020". */
const DATE_RE = `(?:${MONTH_RE}\\.?,?\\s+\\d{4}|\\d{1,2}[/.\\-]\\d{4}|\\d{4}[/.\\-]\\d{1,2}(?![/.\\-]?\\d)|\\b(?:19|20)\\d{2}\\b)`;
const NOW_RE = "(?:present|current(?:ly)?|now|today|ongoing|to date)";
const RANGE = new RegExp(`(${DATE_RE})\\s*(?:-|–|—|~|to|until|till)\\s*(${DATE_RE}|${NOW_RE})`, "i");
const SINGLE = new RegExp(`(${DATE_RE})`, "i");

interface Approx {
  year: number;
  month: number | null;
}

function readDate(s: string): Approx | null {
  // "Sept. 2019" and "March, 2020" -> "sept 2019", "march 2020"; keep dots between digits (2020.03).
  const t = s.trim().toLowerCase().replace(/([a-z])\./g, "$1").replace(/,/g, " ").replace(/\s+/g, " ");
  let m = t.match(new RegExp(`^(${MONTH_RE})\\s+(\\d{4})$`, "i"));
  if (m) return { year: Number(m[2]), month: MONTHS[m[1].slice(0, 3)] ?? MONTHS[m[1].slice(0, 4)] ?? null };
  m = t.match(/^(\d{1,2})[/.\-](\d{4})$/);
  if (m) return { year: Number(m[2]), month: clampMonth(Number(m[1])) };
  m = t.match(/^(\d{4})[/.\-](\d{1,2})$/);
  if (m) return { year: Number(m[1]), month: clampMonth(Number(m[2])) };
  m = t.match(/^(\d{4})$/);
  if (m) return { year: Number(m[1]), month: null };
  return null;
}
const clampMonth = (n: number) => (n >= 1 && n <= 12 ? n : null);

/* ---------- lines and sections ---------- */

type Section = "education" | "work" | "licenses" | "skip" | "top";

const HEADINGS: [Section, RegExp][] = [
  ["education", /^(education|academic (background|history|qualifications)|studies|schooling|education (and|&) training)$/i],
  ["work", /^((professional |work |employment |career )?(experience|history)|employment|work|career|positions held|jobs?)$/i],
  ["licenses", /^(certifications?|certificates?|licen[cs]es?( (and|&) certifications?)?|qualifications|languages?|language skills|awards?( (and|&) certifications?)?)$/i],
  ["skip", /^(summary|profile|about( me)?|objective|career objective|skills|technical skills|key skills|interests|hobbies|references|projects|publications|volunteer(ing)?( experience)?|activities|personal (details|information)|contact( details)?)$/i],
];

const BULLET = /^\s*([-•*·▪●◦‣–]|\d+[.)])\s+/;

function headingOf(line: string): Section | null {
  const t = line.replace(/[:：\-–—_=#*]+$/g, "").replace(/^[#*\s]+/, "").trim();
  if (!t || t.length > 40) return null;
  for (const [section, re] of HEADINGS) if (re.test(t)) return section;
  return null;
}

/* ---------- entries ---------- */

interface Block {
  header: string[];
  start: Approx;
  end: Approx | "now" | null;
}

/** Split a section into blocks, one per date range (or single date). */
function blocks(lines: string[]): Block[] {
  const out: Block[] = [];
  const dated = lines.map((l) => RANGE.test(l) || (SINGLE.test(l) && !BULLET.test(l) && l.length < 80));
  let lastEnd = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!dated[i] || BULLET.test(lines[i])) continue;
    const line = lines[i];
    const r = line.match(RANGE);
    const s = r ? null : line.match(SINGLE);
    const start = readDate(r ? r[1] : s![1]);
    if (!start) continue;
    const end = r ? (new RegExp(`^${NOW_RE}$`, "i").test(r[2].trim()) ? "now" : readDate(r[2])) : start;
    const rest = line.replace(r ? r[0] : s![0], " ").replace(/[|,–—\-()]+\s*$/, "").replace(/^\s*[|,–—\-:()]+/, "").trim();

    const header: string[] = [];
    // Title lines just above the date, back to the previous block, a bullet or a blank.
    for (let j = i - 1; j >= lastEnd && header.length < 3; j--) {
      const l = lines[j];
      if (!l.trim() || BULLET.test(l) || dated[j]) break;
      header.unshift(l.trim());
    }
    if (rest) header.unshift(rest);
    // "Date first" layouts put the titles underneath.
    if (header.length === 0) {
      for (let j = i + 1; j < lines.length && header.length < 2; j++) {
        const l = lines[j];
        if (!l.trim() || BULLET.test(l) || dated[j]) break;
        header.push(l.trim());
      }
    }
    lastEnd = i + 1;
    if (header.length) out.push({ header, start, end });
  }
  // Bullets under a block (or lines eaten as headers of the next one) are ignored on purpose.
  return out;
}

const SCHOOL_WORD = /(universit|college|school|institut|academy|polytechnic|gymnasi|gimnazij|lyc[eé]e|liceo|colegio|col[eé]gio|universidad|universidade|universit[àa]|hochschule|đại học|trường|大学|学校|高校|高等学校|学院)/i;
const COMPANY_WORD = /(\b(co\.?|corp\.?|corporation|inc\.?|ltd\.?|llc|gmbh|plc|s\.?a\.?|k\.?k\.?|group|company|holdings|bank|agency|studio|hotel|restaurant)\b|株式会社|有限会社|合同会社)/i;
const TITLE_WORD = /\b(engineer|developer|manager|assistant|intern(ship)?|teacher|tutor|instructor|analyst|designer|staff|consultant|specialist|coordinator|officer|sales|clerk|lead|director|researcher|cashier|server|waiter|waitress|accountant|translator|interpreter|associate|representative|administrator|scientist|editor|writer|nurse|driver|operator|technician|receptionist|programmer|architect|head of|chief|supervisor|trainee|volunteer)\b/i;

function splitParts(header: string[]): string[] {
  return header
    .flatMap((h) => h.split(/\s+(?:\||—|–|-|@|at)\s+|,\s+(?=[A-Z])(?!(?:Ltd|Inc|LLC|GmbH|S\.?A|PLC|Corp|K\.?K)\b)|\s{3,}|\t/))
    .map((p) => p.trim())
    .filter((p) => p && !/^[|,–—\-]+$/.test(p));
}

/** Country from any part of a block, by English name or a few common short forms. */
function findCountryIn(text: string): string {
  const t = ` ${text.toLowerCase()} `;
  const aliases: [RegExp, string][] = [
    [/\b(usa|u\.s\.a?\.?|united states|america)\b/, "US"],
    [/\b(uk|u\.k\.|united kingdom|england|scotland|wales)\b/, "GB"],
    [/\bviet ?nam\b/, "VN"],
    [/\bjapan\b|日本|東京|大阪|名古屋|京都|福岡|札幌/, "JP"],
    [/\b(south )?korea\b/, "KR"],
    [/\bbosnia\b|sarajevo|tuzla|mostar|banja luka/, "BA"],
    [/\bczech/, "CZ"],
  ];
  for (const [re, code] of aliases) if (re.test(t) && COUNTRIES.some((c) => c.code === code)) return code;
  for (const c of COUNTRIES) {
    const name = c.nameEn.toLowerCase();
    if (t.includes(` ${name}`) || t.includes(`${name},`)) return c.code;
  }
  return "";
}

function degreeOf(text: string): { level: SchoolLevel; degree: DegreeLevel } {
  if (/\b(ph\.?\s?d|doctor(ate| of)|d\.?phil)\b|博士/i.test(text)) return { level: "graduate", degree: "doctor" };
  if (/\b(master|m\.?sc|m\.?a\.?|mba|m\.?eng|m\.?ed|llm|graduate school)\b|修士|大学院/i.test(text))
    return { level: "graduate", degree: "master" };
  if (/\b(bachelor|b\.?sc|b\.?a\.?|b\.?eng|b\.?ed|b\.?com|llb|undergraduate|licenciatura|licenciado|bacharel|cử nhân)\b|学士|大学/i.test(text))
    return { level: "university", degree: "bachelor" };
  if (/\b(high school|secondary|gymnasi|gimnazij|lyc[eé]e|liceo|ensino m[eé]dio|preparatoria|bachillerato|a-levels?|hsc|slc|see)\b|高校|高等学校/i.test(text))
    return { level: "highschool", degree: "" };
  if (/\b(vocational|diploma|technical school|trade school|language school|associate)\b|専門学校|日本語学校/i.test(text))
    return { level: "vocational", degree: "" };
  if (/universit|college|universidad|universidade|đại học/i.test(text)) return { level: "university", degree: "bachelor" };
  return { level: "highschool", degree: "" };
}

/** Japanese degree field when the CV names a common subject. */
function fieldOf(text: string): string {
  const t = text.toLowerCase();
  const map: [RegExp, string][] = [
    [/computer|informatics|software|information (technology|systems)|\bit\b|data science/, "情報学"],
    [/economics|economy/, "経済学"],
    [/business|management|mba|marketing/, "経営学"],
    [/accounting|commerce|finance/, "商学"],
    [/\blaw\b|legal|\bllb\b|\bllm\b/, "法学"],
    [/international relations|international studies/, "国際関係学"],
    [/politic|public policy/, "政治学"],
    [/engineering|\bb\.?eng|\bm\.?eng/, "工学"],
    [/japanese|literature|linguistics|languages?|english|philology|arts/, "文学"],
    [/education|pedagog/, "教育学"],
    [/sociology|social science|psychology|anthropology/, "社会学"],
    [/medicine|medical/, "医学"],
    [/agricultur/, "農学"],
    [/tourism|hospitality/, "観光学"],
    [/physics|chemistry|biology|mathematics|science/, "理学"],
  ];
  for (const [re, ja] of map) if (re.test(t)) return DEGREE_FIELDS.some((f) => f.ja === ja) ? ja : "";
  return "";
}

const today = () => {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
};
const after = (a: YearMonth, b: YearMonth) => a.year > b.year || (a.year === b.year && a.month > b.month);

function toEducation(b: Block, notes: Set<string>): EducationEntry {
  const parts = splitParts(b.header);
  const all = b.header.join(" ");
  const schoolIdx = parts.findIndex((p) => SCHOOL_WORD.test(p));
  const school = schoolIdx >= 0 ? parts[schoolIdx] : parts[0] ?? "";
  const rest = parts.filter((_, i) => i !== (schoolIdx >= 0 ? schoolIdx : 0));
  const country = findCountryIn(all);
  const { level, degree } = degreeOf(all);
  // Keep faculty and department names only. City names and degree statements
  // ("Bachelor of Engineering in ...") would repeat what the row already says.
  const department = rest
    .filter((p) => /\b(faculty|department|school of|college of|division|graduate school of|programme|program)\b|学部|学科|研究科|専攻/i.test(p))
    .join(" ");
  if (level !== "highschool" && !department)
    notes.add("Add each university's faculty or department in Japanese if you know it, e.g. 工学部 情報工学科.");
  const months = typicalMonths(country, level !== "highschool");
  const fill = (d: Approx, which: "start" | "end"): YearMonth => {
    if (d.month) return { year: d.year, month: d.month };
    notes.add("Some schools only had a year, so the months are guesses (the country's usual school year, or April to March). Check them.");
    return { year: d.year, month: months ? months[which] : which === "start" ? 4 : 3 };
  };
  const start = fill(b.start, "start");
  const end = b.end === "now" ? null : b.end ? fill(b.end, "end") : null;
  const stillThere = b.end === "now" || (end !== null && after(end, today()));
  if (b.end === "now") notes.add("A school is marked as ongoing. Set its expected end month.");
  return {
    id: newId(),
    level,
    school,
    department,
    start,
    end,
    outcome: stillThere ? "expected" : "graduated",
    country,
    degree,
    degreeField: degree ? fieldOf(all) : "",
  };
}

function toWork(b: Block, notes: Set<string>): WorkEntry {
  const parts = splitParts(b.header);
  const all = b.header.join(" ");
  let company = parts.find((p) => COMPANY_WORD.test(p) && !TITLE_WORD.test(p));
  if (!company) company = parts.find((p) => !TITLE_WORD.test(p) && !findCountryIn(p)) ?? parts[0] ?? "";
  const title = parts.filter((p) => p !== company && TITLE_WORD.test(p)).join(", ");
  const type = /part[- ]?time|アルバイト|パート|\bintern(ship)?\b|casual/i.test(all)
    ? "parttime"
    : /contract|temporary|fixed[- ]term|freelance|契約|派遣/i.test(all)
      ? "contract"
      : "fulltime";
  const fill = (d: Approx): YearMonth => {
    if (d.month) return { year: d.year, month: d.month };
    notes.add("Some jobs only had a year, so their month is set to January. Check them.");
    return { year: d.year, month: 1 };
  };
  const current = b.end === "now";
  if (title) notes.add("Job titles were copied in English into the detail line. Translate them, or clear the line.");
  return {
    id: newId(),
    company: company.replace(/\s*\(.*\)\s*$/, ""),
    employmentType: type,
    detail: title,
    start: fill(b.start),
    end: b.end === "now" || !b.end ? null : fill(b.end),
    current,
    leaveReason: type === "contract" ? "contractEnd" : "personal",
  };
}

/* ---------- licences found anywhere ---------- */

function licensesFrom(text: string, sectionLines: string[]): LicenseEntry[] {
  const out: LicenseEntry[] = [];
  const near = (index: number) => {
    const m = text.slice(index, index + 60).match(SINGLE);
    const d = m ? readDate(m[1]) : null;
    return d ? { year: d.year, month: d.month ?? (d.year ? 12 : 1) } : null;
  };
  const jlpt = /\b(?:JLPT|Japanese[- ]Language Proficiency Test|日本語能力試験)\b[^\n]{0,20}?\bN\s?([1-5])\b|\bN([1-5])\b(?=[^\n]{0,20}\b(?:JLPT|Japanese))/gi;
  for (const m of text.matchAll(jlpt)) {
    const level = m[1] ?? m[2];
    if (out.some((l) => l.name.endsWith(`N${level}`))) continue;
    out.push({ id: newId(), name: `日本語能力試験　N${level}`, date: near(m.index ?? 0), verb: "pass" });
  }
  for (const m of text.matchAll(/\bTOEIC\b[^\n\d]{0,25}(\d{3})/gi))
    out.push({ id: newId(), name: `TOEIC Listening & Reading Test　${m[1]}点`, date: near(m.index ?? 0), verb: "acquire" });
  for (const m of text.matchAll(/\bIELTS\b[^\n\d]{0,25}(\d(?:\.\d)?)/gi))
    out.push({ id: newId(), name: `IELTS　${m[1]}`, date: near(m.index ?? 0), verb: "acquire" });
  for (const m of text.matchAll(/\bTOEFL\b(?:\s*iBT)?[^\n\d]{0,25}(\d{2,3})/gi))
    out.push({ id: newId(), name: `TOEFL iBT　${m[1]}点`, date: near(m.index ?? 0), verb: "acquire" });

  // Other lines in a certifications section, with a year, kept as written.
  for (const line of sectionLines) {
    const clean = line.replace(BULLET, "").trim();
    if (!clean || /JLPT|日本語能力試験|TOEIC|IELTS|TOEFL|\bN[1-5]\b/i.test(clean)) continue;
    const m = clean.match(SINGLE);
    const d = m ? readDate(m[1]) : null;
    if (!d || !m) continue;
    const name = clean.replace(m[0], "").replace(/[\s,–—\-|:()]+$/g, "").replace(/^[\s,–—\-|:()]+/, "").trim();
    if (name.length < 3 || name.length > 60) continue;
    out.push({ id: newId(), name, date: { year: d.year, month: d.month ?? 1 }, verb: "acquire" });
  }
  return out;
}

/* ---------- top of the CV ---------- */

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE = /(?:\+?\d[\d\s().-]{8,}\d)/;
const POSTAL = /(?:〒\s?)?\b(\d{3}-\d{4})\b/;

function nameFrom(lines: string[]): string {
  const labelled = lines.map((l) => l.match(/^\s*(?:full\s+)?name\s*[:：]\s*(.+)$/i)).find(Boolean);
  if (labelled) return labelled[1].trim();
  for (const raw of lines.slice(0, 6)) {
    const l = raw.replace(/^#+\s*/, "").trim();
    if (!l || EMAIL.test(l) || PHONE.test(l) || headingOf(l)) continue;
    if (/^(curriculum vitae|cv|resume|résumé)$/i.test(l)) continue;
    const words = l.split(/\s+/);
    if (words.length >= 2 && words.length <= 5 && l.length <= 45 && /^[\p{L}\s.'\-]+$/u.test(l)) return l;
  }
  return "";
}

function birthFrom(text: string): YMD | null {
  const m = text.match(/\b(?:date of birth|birth ?date|born|d\.?o\.?b\.?)\b\s*[:：]?\s*([^\n]{6,30})/i);
  if (!m) return null;
  const s = m[1].trim();
  let d = s.match(/^(\d{4})[/.\-](\d{1,2})[/.\-](\d{1,2})/);
  if (d) return ymd(+d[1], +d[2], +d[3]);
  d = s.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})/); // day first, the common form outside the US
  if (d) return +d[2] > 12 ? ymd(+d[3], +d[1], +d[2]) : ymd(+d[3], +d[2], +d[1]);
  d = s.match(new RegExp(`^(\\d{1,2})\\s+(${MONTH_RE})\\.?,?\\s+(\\d{4})`, "i"));
  if (d) return ymd(+d[3], MONTHS[d[2].toLowerCase().slice(0, 3)], +d[1]);
  d = s.match(new RegExp(`^(${MONTH_RE})\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})`, "i"));
  if (d) return ymd(+d[3], MONTHS[d[1].toLowerCase().slice(0, 3)], +d[2]);
  return null;
}
const ymd = (year: number, month: number, day: number): YMD | null =>
  month >= 1 && month <= 12 && day >= 1 && day <= 31 && year > 1900 ? { year, month, day } : null;

/** Countries whose names the katakana helper spells by their own rules. */
const NAME_LANG_BY_COUNTRY: Record<string, NameLanguage> = {
  VN: "vi", BR: "pt", PT: "pt", ES: "es", MX: "es", PE: "es", ID: "id", MY: "id", PH: "id", NP: "id", IN: "id",
  BA: "bcs", HR: "bcs", RS: "bcs",
};

function nameLanguageOf(text: string, education: EducationEntry[]): NameLanguage {
  // The earliest school is the best hint at where someone grew up.
  for (const e of education) if (e.country && NAME_LANG_BY_COUNTRY[e.country]) return NAME_LANG_BY_COUNTRY[e.country];
  const top = findCountryIn(text.split("\n").slice(0, 8).join(" "));
  return NAME_LANG_BY_COUNTRY[top] ?? "en";
}

/* ---------- main ---------- */

export function parseCv(input: string): ParsedCv {
  const text = input.replace(/\r\n?/g, "\n").replace(/ /g, " ");
  const lines = text.split("\n").map((l) => l.replace(/\s+$/, ""));
  const notes = new Set<string>();

  const sections: Record<Section, string[]> = { top: [], education: [], work: [], licenses: [], skip: [] };
  let current: Section = "top";
  for (const l of lines) {
    const h = headingOf(l);
    if (h) current = h;
    else sections[current].push(l);
  }

  const education = blocks(sections.education).map((b) => toEducation(b, notes));
  const work = blocks(sections.work).map((b) => toWork(b, notes));
  const licenses = licensesFrom(text, sections.licenses);

  // Oldest first, the order a rirekisho uses.
  const byStart = <T extends { start: YearMonth | null }>(a: T, b: T) =>
    (a.start ? a.start.year * 12 + a.start.month : 0) - (b.start ? b.start.year * 12 + b.start.month : 0);
  education.sort(byStart);
  work.sort(byStart);
  licenses.sort((a, b) => (a.date ? a.date.year * 12 + a.date.month : 0) - (b.date ? b.date.year * 12 + b.date.month : 0));
  if (licenses.some((l) => !l.date))
    notes.add("Some licences have no date. Add the month you passed or got them.");

  const phone = text.match(PHONE)?.[0].replace(/\s+/g, " ").trim() ?? "";
  if (phone && !/^0\d/.test(phone.replace(/[\s().-]/g, "")))
    notes.add("The phone number is not a Japanese one. Use the number you can be reached on in Japan, if you have one.");
  if (!education.length && !work.length)
    notes.add("No schools or jobs with dates were found. The reader looks for headings like Education and Experience, with a date range on each entry.");

  return {
    name: nameFrom(lines),
    nameLanguage: nameLanguageOf(text, education),
    email: text.match(EMAIL)?.[0] ?? "",
    phone,
    postalCode: text.match(POSTAL)?.[1] ?? "",
    birthDate: birthFrom(text),
    education,
    work,
    licenses,
    notes: [...notes],
  };
}
