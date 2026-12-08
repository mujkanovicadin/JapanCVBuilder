/**
 * Fictional sample people for the landing page, one per country, so visitors
 * see a rirekisho for someone like them. None of them is a real person; the
 * page labels them as samples. Schools are real institutions, used only as
 * familiar examples. Every printed line comes from the real rule engine.
 */
import type { Rirekisho } from "./types";

/** What a red note on the landing page points at. */
export type Target = { kind: "name" | "birth" | "photo" } | { kind: "row"; includes: string };

export interface DemoPerson {
  id: string;
  country: string;
  doc: Rirekisho;
  /** Three notes for the first screen, pinned to boxes on the form. */
  notes: { target: Target; text: string }[];
}

const base = (): Omit<Rirekisho, "name" | "furigana" | "education" | "work" | "licenses" | "motivation"> => ({
  version: 1,
  dateStyle: "wareki",
  asOf: { year: 2026, month: 12, day: 1 },
  birthDate: { year: 2001, month: 7, day: 9 },
  gender: "",
  postalCode: "464-0000",
  address: "愛知県名古屋市千種区サンプル町1-2-3",
  addressFurigana: "あいちけんなごやしちくさくさんぷるちょう",
  phone: "090-0000-0000",
  email: "sample@example.com",
  photo: "",
  wishes: "貴社の規定に従います。",
});

const PEOPLE: DemoPerson[] = [
  {
    id: "vn",
    country: "Vietnam",
    doc: {
      ...base(),
      name: "グエン　ティ　マイ",
      furigana: "ぐえん　てぃ　まい",
      education: [
        { id: "a", level: "highschool", school: "Hanoi-Amsterdam High School", department: "", start: { year: 2016, month: 9 }, end: { year: 2019, month: 5 }, outcome: "graduated", country: "VN", degree: "", degreeField: "" },
        { id: "b", level: "university", school: "Hanoi University", department: "Faculty of Japanese", start: { year: 2019, month: 9 }, end: { year: 2023, month: 6 }, outcome: "graduated", country: "VN", degree: "bachelor", degreeField: "文学" },
        { id: "c", level: "graduate", school: "名古屋大学大学院", department: "国際開発研究科", start: { year: 2025, month: 4 }, end: { year: 2027, month: 3 }, outcome: "expected", country: "JP", degree: "master", degreeField: "" },
      ],
      work: [
        { id: "w", company: "Sample Trading Co., Ltd.", employmentType: "contract", detail: "", start: { year: 2023, month: 7 }, end: { year: 2025, month: 2 }, current: false, leaveReason: "personal" },
      ],
      licenses: [{ id: "l", name: "日本語能力試験　N2", date: { year: 2024, month: 12 }, verb: "pass" }],
      motivation: "ベトナム語・日本語・英語を活かし、貴社の東南アジア事業に貢献したいと考えています。",
    },
    notes: [
      { target: { kind: "name" }, text: "Nguyễn Thị Mai in katakana, family name first." },
      { target: { kind: "row", includes: "（ベトナム）" }, text: "Schools abroad get their country in brackets." },
      { target: { kind: "row", includes: "修了見込み" }, text: "Still studying? It writes 修了見込み, expected to finish." },
    ],
  },
  {
    id: "br",
    country: "Brazil",
    doc: {
      ...base(),
      dateStyle: "western",
      name: "シルヴァ　ルカス",
      furigana: "しるゔぁ　るかす",
      education: [
        { id: "a", level: "highschool", school: "Colégio Bandeirantes", department: "", start: { year: 2015, month: 2 }, end: { year: 2017, month: 12 }, outcome: "graduated", country: "BR", degree: "", degreeField: "" },
        { id: "b", level: "university", school: "Universidade de São Paulo", department: "Faculdade de Economia", start: { year: 2018, month: 2 }, end: { year: 2021, month: 12 }, outcome: "graduated", country: "BR", degree: "bachelor", degreeField: "経済学" },
      ],
      work: [
        { id: "w", company: "株式会社サンプル物流", employmentType: "fulltime", detail: "海外営業部にて南米向け輸出業務を担当", start: { year: 2023, month: 4 }, end: null, current: true, leaveReason: "personal" },
      ],
      licenses: [{ id: "l", name: "日本語能力試験　N1", date: { year: 2022, month: 12 }, verb: "pass" }],
      motivation: "ポルトガル語と日本語を活かし、南米との取引拡大に貢献したいと考えています。",
    },
    notes: [
      { target: { kind: "name" }, text: "Lucas Silva in katakana, ready for the residence-card check." },
      { target: { kind: "row", includes: "（ブラジル）" }, text: "February to December: Brazil's school year, filled in for you." },
      { target: { kind: "row", includes: "現在に至る" }, text: "Still working there? The row ends with 現在に至る." },
    ],
  },
  {
    id: "np",
    country: "Nepal",
    doc: {
      ...base(),
      name: "グルン　ラム",
      furigana: "ぐるん　らむ",
      education: [
        { id: "a", level: "highschool", school: "Pokhara Higher Secondary School", department: "", start: { year: 2017, month: 4 }, end: { year: 2019, month: 3 }, outcome: "graduated", country: "NP", degree: "", degreeField: "" },
        { id: "b", level: "vocational", school: "名古屋サンプル専門学校", department: "国際ビジネス学科", start: { year: 2025, month: 4 }, end: { year: 2027, month: 3 }, outcome: "expected", country: "JP", degree: "", degreeField: "" },
      ],
      work: [
        { id: "w", company: "株式会社サンプルマート", employmentType: "parttime", detail: "", start: { year: 2024, month: 5 }, end: null, current: true, leaveReason: "personal" },
      ],
      licenses: [{ id: "l", name: "日本語能力試験　N2", date: { year: 2025, month: 7 }, verb: "pass" }],
      motivation: "接客のアルバイトで学んだ丁寧な対応を活かし、貴社の店舗運営に貢献したいと考えています。",
    },
    notes: [
      { target: { kind: "name" }, text: "Ram Gurung in katakana, from the romanized spelling." },
      { target: { kind: "row", includes: "卒業見込み" }, text: "Graduating next March? It writes 卒業見込み." },
      { target: { kind: "row", includes: "（アルバイト）" }, text: "Part-time work is marked アルバイト." },
    ],
  },
  {
    id: "us",
    country: "United States",
    doc: {
      ...base(),
      dateStyle: "western",
      name: "ジョンソン　エミリー",
      furigana: "じょんそん　えみりー",
      education: [
        { id: "a", level: "university", school: "University of Washington", department: "", start: { year: 2016, month: 9 }, end: { year: 2020, month: 6 }, outcome: "graduated", country: "US", degree: "bachelor", degreeField: "国際関係学" },
      ],
      work: [
        { id: "w1", company: "Sample English School", employmentType: "contract", detail: "英会話講師として勤務", start: { year: 2020, month: 8 }, end: { year: 2023, month: 7 }, current: false, leaveReason: "contractEnd" },
        { id: "w2", company: "株式会社サンプル", employmentType: "fulltime", detail: "", start: { year: 2023, month: 9 }, end: null, current: true, leaveReason: "personal" },
      ],
      licenses: [{ id: "l", name: "日本語能力試験　N2", date: { year: 2022, month: 7 }, verb: "pass" }],
      motivation: "英語教育の経験を活かし、貴社の人材育成事業に貢献したいと考えています。",
    },
    notes: [
      { target: { kind: "name" }, text: "Emily Johnson in katakana, family name first." },
      { target: { kind: "row", includes: "学士" }, text: "Your degree is printed in Japanese: 学士（国際関係学）." },
      { target: { kind: "row", includes: "契約期間満了" }, text: "Contract ended? It picks the standard phrase for you." },
    ],
  },
];

/** Each sample gets a cartoon ID photo (public/avatars, made by scripts/avatars.mjs). */
export const DEMO_PEOPLE: DemoPerson[] = PEOPLE.map((p) => ({ ...p, doc: { ...p.doc, photo: `/avatars/${p.id}.svg` } }));
