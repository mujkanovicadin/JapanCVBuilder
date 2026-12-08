// Tests for the pre-print checks (src/lib/validate.ts) and file parsing (src/lib/storage.ts).
import { sampleRirekisho } from "../src/lib/sample";
import { emptyRirekisho, parseRirekisho } from "../src/lib/storage";
import { validate } from "../src/lib/validate";

const errors = (r = sampleRirekisho()) => validate(r).filter((i) => i.level === "error").map((i) => i.message);

describe("validate", () => {
  it("accepts the sample with no errors", () => {
    expect(errors()).toEqual([]);
  });

  it("flags every required field on an empty form", () => {
    const msgs = errors(emptyRirekisho());
    for (const part of ["Name", "furigana", "birth", "Address", "Phone", "Email", "school"]) {
      expect(msgs.some((m) => m.includes(part))).toBe(true);
    }
  });

  it("rejects furigana written in kanji or latin letters", () => {
    expect(errors({ ...sampleRirekisho(), furigana: "Ana" }).join()).toContain("hiragana or katakana");
  });

  it("rejects a finished school whose end date is in the future", () => {
    const r = sampleRirekisho();
    r.education[2].outcome = "graduated"; // ends 2027/3, after the 2026/12 'as of' date
    expect(errors(r).join()).toContain("Choose \"expected to graduate\"");
  });

  it("rejects an end date before the start date", () => {
    const r = sampleRirekisho();
    r.work[0].end = { year: 2020, month: 1 };
    expect(errors(r).join()).toContain("before start");
  });

  it("errors when history does not fit on the form", () => {
    const r = sampleRirekisho();
    r.work = Array.from({ length: 10 }, (_, i) => ({ ...r.work[0], id: String(i) }));
    expect(errors(r).join()).toContain("rows but the form has");
  });
});

describe("parseRirekisho", () => {
  it("round-trips the sample", () => {
    expect(parseRirekisho(JSON.stringify(sampleRirekisho()))).toEqual(sampleRirekisho());
  });
  it("rejects other JSON files with a readable message", () => {
    expect(() => parseRirekisho("{}")).toThrow("not a Japan CV Builder file");
    expect(() => parseRirekisho("not json")).toThrow("not valid JSON");
  });
});
