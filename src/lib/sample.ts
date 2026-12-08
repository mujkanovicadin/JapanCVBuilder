/**
 * A fictional example person for the "Load sample" button and for demos.
 * Not a real person: name, address and contact details are made up.
 */
import type { Rirekisho } from "./types";

export function sampleRirekisho(): Rirekisho {
  return {
    version: 1,
    dateStyle: "wareki",
    asOf: { year: 2026, month: 12, day: 7 },
    name: "ペトロヴィッチ　アナ",
    furigana: "ぺとろゔぃっち　あな",
    birthDate: { year: 2000, month: 4, day: 15 },
    gender: "",
    postalCode: "464-0000",
    address: "愛知県名古屋市千種区サンプル町1-2-3 サンプルハイツ101",
    addressFurigana: "あいちけんなごやしちくさくさんぷるちょう",
    phone: "090-0000-0000",
    email: "ana.sample@example.com",
    photo: "",
    education: [
      {
        id: "e1",
        level: "highschool",
        school: "Oslo Katedralskole",
        department: "",
        start: { year: 2016, month: 8 },
        end: { year: 2019, month: 6 },
        outcome: "graduated",
        country: "NO",
        degree: "",
        degreeField: "",
      },
      {
        id: "e2",
        level: "university",
        school: "University of Sarajevo",
        department: "School of Economics and Business",
        start: { year: 2019, month: 10 },
        end: { year: 2022, month: 7 },
        outcome: "graduated",
        country: "BA",
        degree: "bachelor",
        degreeField: "経済学",
      },
      {
        id: "e3",
        level: "graduate",
        school: "名古屋大学大学院",
        department: "経済学研究科",
        start: { year: 2025, month: 4 },
        end: { year: 2027, month: 3 },
        outcome: "expected",
        country: "JP",
        degree: "master",
        degreeField: "経済学",
      },
    ],
    work: [
      {
        id: "w1",
        company: "Sample Audit d.o.o.",
        employmentType: "fulltime",
        detail: "監査部にて財務諸表監査の補助業務に従事",
        start: { year: 2022, month: 9 },
        end: { year: 2025, month: 2 },
        current: false,
        leaveReason: "personal",
      },
    ],
    licenses: [
      { id: "l1", name: "日本語能力試験　N2", date: { year: 2024, month: 12 }, verb: "pass" },
      { id: "l2", name: "TOEIC Listening & Reading　905点", date: { year: 2025, month: 6 }, verb: "acquire" },
    ],
    motivation:
      "貴社の海外事業に、会計監査の実務経験と英語・ボスニア語・日本語の語学力を活かして貢献したいと考え、志望いたしました。",
    wishes: "貴社の規定に従います。",
  };
}
