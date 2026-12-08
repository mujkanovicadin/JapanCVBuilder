// Tests for the foreign-education helper, katakana names, photo crop and row widths.
import { countryLabel, degreeName, typicalMonths } from "../src/lib/countries";
import { educationLines, rowSizeClass, visualWidth } from "../src/lib/history";
import { bcsToKatakana, toHiragana } from "../src/lib/katakana";
import { cropRect } from "../src/lib/photo";
import { parseRirekisho } from "../src/lib/storage";
import type { EducationEntry } from "../src/lib/types";

describe("countries", () => {
  it("labels foreign schools but not Japanese ones", () => {
    expect(countryLabel("BA")).toBe("（ボスニア・ヘルツェゴビナ）");
    expect(countryLabel("JP")).toBe("");
    expect(countryLabel("")).toBe("");
  });
  it("knows typical school-year months", () => {
    expect(typicalMonths("NO", false)).toEqual({ start: 8, end: 6 });
    expect(typicalMonths("JP", true)).toEqual({ start: 4, end: 3 });
    expect(typicalMonths("XX", true)).toBeNull();
  });
  it("builds degree names", () => {
    expect(degreeName("master", "経済学")).toBe("修士（経済学）");
    expect(degreeName("", "経済学")).toBe("");
    expect(degreeName("bachelor", " ")).toBe("");
  });
});

describe("education lines with country and degree", () => {
  const entry: EducationEntry = {
    id: "1",
    level: "university",
    school: "University of Sarajevo",
    department: "",
    start: { year: 2019, month: 10 },
    end: { year: 2022, month: 7 },
    outcome: "graduated",
    country: "BA",
    degree: "bachelor",
    degreeField: "経済学",
  };
  it("adds the country and the degree after 卒業", () => {
    const [, start, end] = educationLines([entry], "western").map((l) => l.text);
    expect(start).toBe("University of Sarajevo（ボスニア・ヘルツェゴビナ）　入学");
    expect(end).toBe("University of Sarajevo（ボスニア・ヘルツェゴビナ）　卒業（学士（経済学））");
  });
  it("drops the degree when the student withdrew", () => {
    const end = educationLines([{ ...entry, outcome: "withdrew" }], "western")[2].text;
    expect(end.endsWith("中途退学")).toBe(true);
  });
});

describe("bcsToKatakana", () => {
  it.each([
    ["Adin Mujkanović", "アディン　ムイカノヴィッチ"],
    ["Ana Petrović", "アナ　ペトロヴィッチ"],
    ["Hodžić", "ホジッチ"],
    ["Đorđević", "ジョルジェヴィッチ"],
    ["Jelena", "イェレナ"],
    ["Ljubljana", "リュブリャナ"],
    ["Zagreb", "ザグレブ"],
    ["Srđan", "スルジャン"],
    ["Јована Ђурић", "ヨヴァナ　ジュリッチ"], // Cyrillic input
  ])("%s -> %s", (latin, kana) => {
    expect(bcsToKatakana(latin)).toBe(kana);
  });
  it("converts to hiragana for furigana", () => {
    expect(toHiragana("ペトロヴィッチ　アナ")).toBe("ぺとろゔぃっち　あな");
  });
});

describe("cropRect", () => {
  it("takes the largest centred 3:4 area from a landscape photo", () => {
    expect(cropRect(1600, 1200)).toEqual({ sx: 350, sy: 0, sw: 900, sh: 1200 });
  });
  it("zooms and moves within the image", () => {
    const r = cropRect(900, 1200, 2, -1, 1);
    expect(r).toEqual({ sx: 0, sy: 600, sw: 450, sh: 600 });
  });
  it("clamps zoom and offsets", () => {
    expect(cropRect(900, 1200, 10, 5, 5)).toEqual(cropRect(900, 1200, 3, 1, 1));
  });
});

describe("row width", () => {
  it("counts half-width letters as half", () => {
    expect(visualWidth("abcd")).toBe(2);
    expect(visualWidth("卒業")).toBe(2);
  });
  it("shrinks long rows", () => {
    expect(rowSizeClass("短い")).toBe("");
    expect(rowSizeClass("あ".repeat(45))).toBe("tight");
    expect(rowSizeClass("あ".repeat(52))).toBe("tighter");
  });
});

describe("older saved files", () => {
  it("get the new education fields filled in", () => {
    const old = {
      version: 1,
      education: [{ id: "1", level: "university", school: "X", department: "", start: null, end: null, outcome: "graduated" }],
      work: [],
      licenses: [],
    };
    const e = parseRirekisho(JSON.stringify(old)).education[0];
    expect(e).toMatchObject({ country: "", degree: "", degreeField: "" });
  });
});
