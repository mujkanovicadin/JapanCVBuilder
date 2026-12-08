// Tests for the Japanese phrasing rules (src/lib/history.ts).
import { educationLines, endingWord, historyLines, licenseLines, workLines } from "../src/lib/history";
import type { EducationEntry, WorkEntry } from "../src/lib/types";

const school = (over: Partial<EducationEntry> = {}): EducationEntry => ({
  id: "x",
  level: "university",
  school: "名古屋大学",
  department: "経済学部",
  start: { year: 2019, month: 4 },
  end: { year: 2023, month: 3 },
  outcome: "graduated",
  country: "",
  degree: "",
  degreeField: "",
  ...over,
});

const job = (over: Partial<WorkEntry> = {}): WorkEntry => ({
  id: "j",
  company: "株式会社サンプル",
  employmentType: "fulltime",
  detail: "",
  start: { year: 2023, month: 4 },
  end: { year: 2025, month: 3 },
  current: false,
  leaveReason: "personal",
  ...over,
});

const texts = (lines: { text: string }[]) => lines.map((l) => l.text);

describe("endingWord", () => {
  it("uses 卒業 for undergraduate and 修了 for graduate school", () => {
    expect(endingWord(school())).toBe("卒業");
    expect(endingWord(school({ level: "graduate" }))).toBe("修了");
    expect(endingWord(school({ outcome: "expected" }))).toBe("卒業見込み");
    expect(endingWord(school({ level: "graduate", outcome: "expected" }))).toBe("修了見込み");
    expect(endingWord(school({ outcome: "withdrew" }))).toBe("中途退学");
  });
});

describe("educationLines", () => {
  it("starts with a centered heading and writes entry and exit rows", () => {
    const lines = educationLines([school()], "western");
    expect(lines[0]).toMatchObject({ text: "学歴", align: "center" });
    expect(lines[1]).toMatchObject({ year: "2019", month: "4", text: "名古屋大学　経済学部　入学" });
    expect(lines[2]).toMatchObject({ year: "2023", month: "3", text: "名古屋大学　経済学部　卒業" });
  });
  it("sorts schools by start date", () => {
    const later = school({ school: "B大学", start: { year: 2023, month: 4 } });
    const earlier = school({ school: "A高等学校", department: "", start: { year: 2016, month: 4 } });
    expect(texts(educationLines([later, earlier], "western"))[1]).toBe("A高等学校　入学");
  });
});

describe("workLines", () => {
  it("writes なし when there is no work history", () => {
    expect(texts(workLines([], "western"))).toEqual(["職歴", "なし"]);
  });
  it("writes join, detail and leaving phrase", () => {
    expect(texts(workLines([job({ detail: "経理部に配属" })], "western"))).toEqual([
      "職歴",
      "株式会社サンプル　入社",
      "　経理部に配属",
      "一身上の都合により退社",
    ]);
  });
  it("marks employment type and ends with 現在に至る for a current job", () => {
    expect(texts(workLines([job({ employmentType: "contract", current: true, end: null })], "western"))).toEqual([
      "職歴",
      "株式会社サンプル　入社（契約社員）",
      "現在に至る",
    ]);
  });
});

describe("historyLines", () => {
  it("ends with a right-aligned 以上", () => {
    const lines = historyLines({ education: [school()], work: [], dateStyle: "western" });
    expect(lines.at(-1)).toMatchObject({ text: "以上", align: "right" });
  });
  it("uses Japanese era years when chosen", () => {
    const lines = historyLines({ education: [school()], work: [], dateStyle: "wareki" });
    expect(lines[1].year).toBe("平成31");
    expect(lines[2].year).toBe("令和5");
  });
});

describe("licenseLines", () => {
  it("writes 特になし when empty", () => {
    expect(texts(licenseLines([], "western"))).toEqual(["特になし"]);
  });
  it("uses 合格 for exams and 取得 for licences", () => {
    const lines = licenseLines(
      [
        { id: "a", name: "普通自動車第一種運転免許", date: { year: 2022, month: 8 }, verb: "acquire" },
        { id: "b", name: "日本語能力試験　N2", date: { year: 2021, month: 12 }, verb: "pass" },
      ],
      "western",
    );
    expect(texts(lines)).toEqual(["日本語能力試験　N2　合格", "普通自動車第一種運転免許　取得"]);
  });
});
