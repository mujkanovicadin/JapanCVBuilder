/**
 * Persistence. Everything stays on the user's device:
 *  - auto-save to localStorage so a refresh doesn't lose work
 *  - export/import as a JSON file to move between devices or keep backups
 * No data is sent to any server.
 *
 * Each account gets its own key, so two people who share a computer don't see
 * each other's rirekisho in the app. This is a separation, not encryption: the
 * data is readable on that computer, so the app offers to remove it on sign-out.
 * Visitors without an account use the "guest" key; when they sign up or log in,
 * an account with no CV of its own takes over the guest copy.
 * A copy saved before accounts existed (the old shared key) is handed to the
 * first user who opens the editor on that browser.
 */
import { today } from "./dates";
import type { Rirekisho } from "./types";

const LEGACY_KEY = "rirekisho-maker:v1";
const keyFor = (userId: string) => `${LEGACY_KEY}:${userId}`;

/** Storage id for someone using the editor without an account. */
export const GUEST = "guest";

const STRING_FIELDS = [
  "name", "furigana", "gender", "postalCode", "address", "addressFurigana", "phone", "email", "photo", "motivation", "wishes",
] as const;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : null);

function ymOrNull(v: unknown) {
  if (!isObj(v)) return null;
  const year = num(v.year);
  const month = num(v.month);
  return year && month && month >= 1 && month <= 12 ? { year, month } : null;
}
function ymdOrNull(v: unknown) {
  const ym = ymOrNull(v);
  const day = isObj(v) ? num(v.day) : null;
  return ym && day && day >= 1 && day <= 31 ? { ...ym, day } : null;
}
/** Keep only allowed values; anything else falls back to the first (the default). */
const oneOf = <T extends string>(v: unknown, allowed: readonly T[]): T =>
  allowed.includes(v as T) ? (v as T) : allowed[0];

export function emptyRirekisho(): Rirekisho {
  return {
    version: 1,
    dateStyle: "western",
    asOf: today(),
    name: "",
    furigana: "",
    birthDate: null,
    gender: "",
    postalCode: "",
    address: "",
    addressFurigana: "",
    phone: "",
    email: "",
    photo: "",
    education: [],
    work: [],
    licenses: [],
    motivation: "",
    wishes: "貴社の規定に従います。",
  };
}

/**
 * Parse JSON from a saved file or localStorage.
 * Throws a readable error if it isn't a rirekisho file.
 * Missing fields are filled from the empty template, so older files still load.
 */
export function parseRirekisho(json: string): Rirekisho {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("This file is not valid JSON.");
  }
  if (typeof data !== "object" || data === null || (data as { version?: unknown }).version !== 1) {
    throw new Error("This is not a Japan CV Builder file (version 1).");
  }
  const d = data as Record<string, unknown>;
  for (const key of ["education", "work", "licenses"] as const) {
    if (d[key] !== undefined && !Array.isArray(d[key])) throw new Error(`The file's "${key}" field is not a list.`);
  }
  // Rebuild the document field by field, so a hand-edited or hostile file can
  // only ever produce the shape the app expects. Files saved before the
  // foreign-education fields existed get those fields' defaults.
  const base = emptyRirekisho();
  const out: Rirekisho = { ...base };
  for (const k of STRING_FIELDS) out[k] = typeof d[k] === "string" ? (d[k] as string) : base[k];
  // The photo must be an image embedded in the file. A web address would make
  // the browser fetch it, telling that server the user's IP address.
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(out.photo)) out.photo = "";
  out.dateStyle = oneOf(d.dateStyle, ["western", "wareki"] as const);
  out.asOf = ymdOrNull(d.asOf) ?? base.asOf;
  out.birthDate = ymdOrNull(d.birthDate);
  out.education = ((d.education as unknown[]) ?? []).filter(isObj).map((e) => ({
    id: str(e.id) || newId(),
    level: oneOf(e.level, ["highschool", "vocational", "university", "graduate"] as const),
    school: str(e.school),
    department: str(e.department),
    start: ymOrNull(e.start),
    end: ymOrNull(e.end),
    outcome: oneOf(e.outcome, ["graduated", "expected", "withdrew"] as const),
    country: str(e.country),
    degree: oneOf(e.degree, ["", "bachelor", "master", "doctor"] as const),
    degreeField: str(e.degreeField),
  }));
  out.work = ((d.work as unknown[]) ?? []).filter(isObj).map((w) => ({
    id: str(w.id) || newId(),
    company: str(w.company),
    employmentType: oneOf(w.employmentType, ["fulltime", "contract", "parttime"] as const),
    detail: str(w.detail),
    start: ymOrNull(w.start),
    end: ymOrNull(w.end),
    current: w.current === true,
    leaveReason: oneOf(w.leaveReason, ["personal", "contractEnd", "company"] as const),
  }));
  out.licenses = ((d.licenses as unknown[]) ?? []).filter(isObj).map((l) => ({
    id: str(l.id) || newId(),
    name: str(l.name),
    date: ymOrNull(l.date),
    verb: oneOf(l.verb, ["pass", "acquire"] as const),
  }));
  return out;
}


export function loadSaved(userId: string): Rirekisho | null {
  try {
    let raw = localStorage.getItem(keyFor(userId));
    if (!raw) {
      raw = localStorage.getItem(LEGACY_KEY);
      if (raw) {
        localStorage.setItem(keyFor(userId), raw);
        localStorage.removeItem(LEGACY_KEY);
      }
    }
    return raw ? parseRirekisho(raw) : null;
  } catch {
    return null;
  }
}

/** Returns false if the browser refused (e.g. storage full because of a large photo). */
export function save(userId: string, r: Rirekisho): boolean {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(r));
    return true;
  } catch {
    return false;
  }
}

export function clearSaved(userId: string): void {
  localStorage.removeItem(keyFor(userId));
}

/**
 * Load an account's CV. An account with none of its own takes over the guest
 * copy (made before signing up), which is then removed from the guest slot.
 */
export function loadForUser(userId: string): Rirekisho | null {
  const own = loadSaved(userId);
  if (own || userId === GUEST) return own;
  const guest = loadSaved(GUEST);
  if (guest && save(userId, guest)) clearSaved(GUEST);
  return guest;
}

/** Short random id for list items (React keys). */
export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}
