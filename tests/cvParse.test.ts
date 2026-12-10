// Tests for the pasted-CV reader (src/lib/cvParse.ts), on three common layouts.
import { parseCv } from "../src/lib/cvParse";

const CLASSIC = `Nguyen Van An
Hanoi, Vietnam | an.nguyen@example.com | +84 912 345 678
Date of birth: 14/07/2000

SUMMARY
Engineer who wants to work in Japan.

EXPERIENCE
Software Engineer — FPT Software Co., Ltd.
Jan 2022 – Present
- Built internal tools
- Worked with Japanese clients

Part-time Tutor, Sakura Language Center
06/2020 - 12/2021
- Taught English

EDUCATION
Hanoi University of Science and Technology
Bachelor of Engineering in Computer Science
Sep 2018 – Jun 2022

Chu Van An High School, Hanoi, Vietnam
2015 - 2018

CERTIFICATIONS
JLPT N2 (December 2023)
TOEIC 850, 2021
AWS Certified Cloud Practitioner 2023
`;

const ONE_LINE = `Lucas Silva
lucas@example.com
Phone: 080-1234-5678

Work Experience
2023-04 to present  Sample Logistics Inc. | Export sales staff
2019-03 to 2023-02  Banco Exemplo S.A., Analyst (contract)

Education
2015 - 2018  Universidade de São Paulo, Brazil, Bachelor in Economics
2025 - 2027  Nagoya University Graduate School, Master of International Development
`;

const DATE_FIRST = `Curriculum Vitae
Emily Johnson

Education
2016 – 2020
University of Washington
B.A. International Relations

Employment
Aug 2020 – Jul 2023
English teacher
Sample English School (contract)
`;

describe("parseCv", () => {
  it("reads contacts and the name at the top", () => {
    const cv = parseCv(CLASSIC);
    expect(cv.name).toBe("Nguyen Van An");
    expect(cv.nameLanguage).toBe("vi");
    expect(cv.email).toBe("an.nguyen@example.com");
    expect(cv.phone).toBe("+84 912 345 678");
    expect(cv.birthDate).toEqual({ year: 2000, month: 7, day: 14 });
  });

  it("reads jobs with titles above or beside the dates, oldest first", () => {
    const cv = parseCv(CLASSIC);
    expect(cv.work).toHaveLength(2);
    const [tutor, engineer] = cv.work;
    expect(tutor.company).toBe("Sakura Language Center");
    expect(tutor.employmentType).toBe("parttime");
    expect(tutor.start).toEqual({ year: 2020, month: 6 });
    expect(tutor.end).toEqual({ year: 2021, month: 12 });
    expect(engineer.company).toBe("FPT Software Co., Ltd.");
    expect(engineer.current).toBe(true);
    expect(engineer.end).toBeNull();
    expect(engineer.detail).toBe("Software Engineer");
  });

  it("reads schools, degree, country and fills missing months", () => {
    const cv = parseCv(CLASSIC);
    expect(cv.education).toHaveLength(2);
    const [high, uni] = cv.education;
    expect(high.school).toBe("Chu Van An High School");
    expect(high.level).toBe("highschool");
    expect(high.country).toBe("VN");
    expect(high.start?.year).toBe(2015);
    expect(high.start?.month).toBeGreaterThan(0);
    expect(uni.school).toBe("Hanoi University of Science and Technology");
    expect(uni.degree).toBe("bachelor");
    expect(uni.degreeField).toBe("情報学");
    expect(uni.start).toEqual({ year: 2018, month: 9 });
    expect(uni.outcome).toBe("graduated");
    expect(cv.notes.some((n) => /months are guesses/.test(n))).toBe(true);
  });

  it("writes licences in their Japanese form", () => {
    const names = parseCv(CLASSIC).licenses.map((l) => l.name);
    expect(names).toContain("日本語能力試験　N2");
    expect(names).toContain("TOEIC Listening & Reading Test　850点");
    expect(names).toContain("AWS Certified Cloud Practitioner");
    const jlpt = parseCv(CLASSIC).licenses.find((l) => l.name.includes("N2"));
    expect(jlpt?.date).toEqual({ year: 2023, month: 12 });
    expect(jlpt?.verb).toBe("pass");
  });

  it("reads one-line entries with the dates first", () => {
    const cv = parseCv(ONE_LINE);
    expect(cv.phone).toBe("080-1234-5678");
    expect(cv.work.map((w) => w.company)).toEqual(["Banco Exemplo S.A.", "Sample Logistics Inc."]);
    expect(cv.work[0].employmentType).toBe("contract");
    expect(cv.work[0].leaveReason).toBe("contractEnd");
    expect(cv.work[1].current).toBe(true);
    const [usp, nagoya] = cv.education;
    expect(usp.school).toBe("Universidade de São Paulo");
    expect(usp.country).toBe("BR");
    expect(usp.degreeField).toBe("経済学");
    expect(nagoya.level).toBe("graduate");
    expect(nagoya.degree).toBe("master");
  });

  it("reads entries whose titles sit under the dates", () => {
    const cv = parseCv(DATE_FIRST);
    expect(cv.name).toBe("Emily Johnson");
    expect(cv.nameLanguage).toBe("en");
    expect(cv.education[0].school).toBe("University of Washington");
    expect(cv.education[0].degreeField).toBe("国際関係学");
    expect(cv.work[0].company).toBe("Sample English School");
    expect(cv.work[0].employmentType).toBe("contract");
    expect(cv.work[0].end).toEqual({ year: 2023, month: 7 });
  });

  it("says so when it finds nothing", () => {
    const cv = parseCv("Just a paragraph about me with no sections.");
    expect(cv.education).toEqual([]);
    expect(cv.work).toEqual([]);
    expect(cv.notes.some((n) => /No schools or jobs/.test(n))).toBe(true);
  });
});
