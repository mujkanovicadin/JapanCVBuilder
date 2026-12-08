/**
 * Checks shown in the "Checks" panel before the user prints.
 * Errors = the document would be wrong or incomplete.
 * Warnings = allowed, but a recruiter may notice.
 * Messages are in English because the user may not read Japanese well.
 */
import { compareYM, compareYMD, isValidYMD } from "./dates";
import { historyLines, LICENSE_ROWS, MAX_ROW_WIDTH, PAGE1_HISTORY_ROWS, PAGE2_HISTORY_ROWS, visualWidth } from "./history";
import type { Rirekisho, YearMonth } from "./types";

export interface Issue {
  level: "error" | "warning";
  message: string;
}

/** Hiragana, katakana, long-vowel mark, middle dot and spaces. */
const KANA_ONLY = /^[぀-ゟ゠-ヿー・\s　]+$/;
const PHONE = /^[0-9+\-() ]{9,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTAL = /^\d{3}-?\d{4}$/;

/** Rough capacity of the motivation box at the printed font size. */
export const MOTIVATION_MAX_CHARS = 400;

const ym = (d: YearMonth) => `${d.year}/${d.month}`;

export function validate(r: Rirekisho): Issue[] {
  const issues: Issue[] = [];
  const err = (message: string) => issues.push({ level: "error", message });
  const warn = (message: string) => issues.push({ level: "warning", message });
  const asOfYM: YearMonth = { year: r.asOf.year, month: r.asOf.month };

  if (!isValidYMD(r.asOf)) err("The 'as of' date is not a real date.");
  if (!r.name.trim()) err("Name is required.");
  if (!r.furigana.trim()) err("Name reading (furigana) is required.");
  else if (!KANA_ONLY.test(r.furigana)) err("Furigana must be written in hiragana or katakana only.");
  if (!r.birthDate) err("Date of birth is required.");
  else if (!isValidYMD(r.birthDate)) err("Date of birth is not a real date.");
  else if (compareYMD(r.birthDate, r.asOf) >= 0) err("Date of birth must be before the 'as of' date.");
  if (!r.address.trim()) err("Address is required.");
  if (r.addressFurigana.trim() && !KANA_ONLY.test(r.addressFurigana))
    err("Address furigana must be written in hiragana or katakana only.");
  if (r.postalCode.trim() && !POSTAL.test(r.postalCode.trim())) warn("Postal code should look like 464-8601.");
  if (!r.phone.trim()) err("Phone number is required.");
  else if (!PHONE.test(r.phone.trim())) warn("Phone number looks unusual. Use digits and hyphens, e.g. 090-1234-5678.");
  if (!r.email.trim()) err("Email is required.");
  else if (!EMAIL.test(r.email.trim())) err("Email address is not valid.");
  if (!r.photo) warn("No photo. Most Japanese employers expect a 3 x 4 cm photo.");

  if (r.education.length === 0) err("Add at least one school (usually from high school onwards).");
  for (const e of r.education) {
    const label = e.school.trim() || "A school";
    if (!e.school.trim()) err("A school entry has no name.");
    if (!e.start || !e.end) err(`${label}: start and end month are required.`);
    else {
      if (compareYM(e.end, e.start) < 0) err(`${label}: end (${ym(e.end)}) is before start (${ym(e.start)}).`);
      if (e.outcome === "expected" && compareYM(e.end, asOfYM) < 0)
        warn(`${label}: marked as expected to finish, but the end date has passed.`);
      if (e.outcome !== "expected" && compareYM(e.end, asOfYM) > 0)
        err(`${label}: the end date is in the future. Choose "expected to graduate" instead.`);
    }
  }

  const current = r.work.filter((w) => w.current);
  if (current.length > 1) warn("More than one current job. Check that this is intended.");
  for (const w of r.work) {
    const label = w.company.trim() || "A job";
    if (!w.company.trim()) err("A job entry has no company name.");
    if (!w.start) err(`${label}: start month is required.`);
    if (!w.current && !w.end) err(`${label}: end month is required, or tick "current job".`);
    if (w.start && w.end && !w.current && compareYM(w.end, w.start) < 0)
      err(`${label}: end (${ym(w.end)}) is before start (${ym(w.start)}).`);
  }

  const rows = historyLines(r).length;
  const capacity = PAGE1_HISTORY_ROWS + PAGE2_HISTORY_ROWS;
  if (rows > capacity)
    err(`Education and work history need ${rows} rows but the form has ${capacity}. Shorten details or drop early schools.`);

  for (const line of historyLines(r)) {
    if (visualWidth(line.text) > MAX_ROW_WIDTH)
      warn(`This row is too long to fit and will be cut off: "${line.text}". Shorten the school or department name.`);
  }

  for (const l of r.licenses) {
    if (l.name.trim() && !l.date) err(`${l.name}: date is required.`);
  }
  if (r.licenses.filter((l) => l.name.trim()).length > LICENSE_ROWS)
    err(`Only ${LICENSE_ROWS} licences fit. Keep the most relevant ones.`);

  if (!r.motivation.trim()) warn("The motivation / self-PR box is empty. Most employers read it closely.");
  else if (r.motivation.length > MOTIVATION_MAX_CHARS)
    warn(`Motivation text is ${r.motivation.length} characters; about ${MOTIVATION_MAX_CHARS} fit in the box.`);

  return issues;
}
