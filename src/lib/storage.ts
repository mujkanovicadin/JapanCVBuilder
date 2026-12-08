/**
 * Persistence. Everything stays on the user's device:
 *  - auto-save to localStorage so a refresh doesn't lose work
 *  - export/import as a JSON file to move between devices or keep backups
 * No data is sent to any server.
 */
import { today } from "./dates";
import type { Rirekisho } from "./types";

const KEY = "rirekisho-maker:v1";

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
    throw new Error("This is not a Rirekisho Maker file (version 1).");
  }
  const merged = { ...emptyRirekisho(), ...(data as Partial<Rirekisho>) };
  for (const key of ["education", "work", "licenses"] as const) {
    if (!Array.isArray(merged[key])) throw new Error(`The file's "${key}" field is not a list.`);
  }
  // Files saved before the foreign-education fields existed: fill the new fields.
  merged.education = merged.education.map((e) => ({ ...EDUCATION_DEFAULTS, ...e }));
  return merged;
}

/** Defaults for education fields added after v0.1. */
const EDUCATION_DEFAULTS = { country: "", degree: "" as const, degreeField: "" };

export function loadSaved(): Rirekisho | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseRirekisho(raw) : null;
  } catch {
    return null;
  }
}

/** Returns false if the browser refused (e.g. storage full because of a large photo). */
export function save(r: Rirekisho): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(r));
    return true;
  } catch {
    return false;
  }
}

export function clearSaved(): void {
  localStorage.removeItem(KEY);
}

/** Short random id for list items (React keys). */
export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}
