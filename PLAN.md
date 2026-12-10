# Japan CV Builder: build plan

## Problem
International job hunters in Japan must submit a rirekisho (履歴書), a Japanese CV with a fixed layout and strict phrasing rules: Japanese era dates, 入学/卒業/修了 for each school, 入社/退社 for each job, 現在に至る, a right-aligned 以上 at the end, and so on. People who don't read Japanese well get these wrong, and recruiters notice.

## Who pays and for what
International students and foreign professionals in Japan. They pay for a correct, print-ready rirekisho without needing to know the conventions. Price idea: free preview, one-off fee (about ¥500 to ¥980) per PDF export, later an AI translation add-on.

## MVP scope (smallest version someone would pay for)
In:
1. A bilingual form (English labels, Japanese output) with dropdowns instead of free Japanese for the parts that follow rules: school status (entered / graduated / completed / expected / withdrew), job status (joined / left / current).
2. Rule engine that writes the Japanese lines automatically:
   - Western (西暦) or Japanese era (和暦) dates, used consistently, including 元年.
   - 学歴 and 職歴 headings, 入学 / 卒業 / 修了 (graduate school) / 卒業見込み / 中途退学.
   - 入社 / 一身上の都合により退社 / 現在に至る, 職歴 なし when empty, and a final 以上.
   - Age (満) calculated at the document date.
3. A4 two-page preview following the 2021 Ministry of Health, Labour and Welfare template layout (gender optional, no commute or dependents fields).
4. Checks: missing required fields, furigana in kana, more history lines than the page holds.
5. Download as PDF through the browser's print dialog (Japanese fonts render correctly with no font files to ship).
6. Data stays in the browser: auto-save to localStorage, export and import as JSON. No server, so no personal data is stored by us.

Out (later, needs approval or money):
- Payment (Stripe) to unlock PDF export. Needs your account and approval.
- AI translation of motivation text and school/company names (Claude API, paid per use).
- Importing a LinkedIn PDF.
- Hosting on a public domain.

## Data sources / APIs
None needed for v1. Era boundaries and phrasing rules are public conventions coded into `src/lib`. Fonts come from the user's system (Japanese fonts are built into Windows, macOS, iOS and Android).

## Tech stack and why
- Vite + React + TypeScript: fast static app, type-safe, deploys free as static files.
- Vitest: unit tests for the rule engine, which is where mistakes would hurt users.
- Plain CSS with print rules: precise A4 layout without a PDF library.

## Structure
```
src/
  lib/
    types.ts        data model for a rirekisho
    dates.ts        Western/Japanese-era formatting and age
    history.ts      builds the 学歴・職歴 and 免許・資格 lines
    validate.ts     checks shown to the user
    storage.ts      localStorage save/load, JSON import/export
    sample.ts       example data for the demo button
  components/
    Form.tsx        input form
    Preview.tsx     A4 rirekisho preview
  App.tsx           layout, state, toolbar
  styles.css        screen and print styles
tests/              Vitest unit tests for lib/
```

## Task list
- [x] T1 Write this plan
- [x] T2 Scaffold Vite + React + TS, add Vitest
- [x] T3 Data model (types.ts) and sample data
- [x] T4 Date engine (dates.ts) with tests
- [x] T5 History line builder (history.ts) with tests
- [x] T6 Validation (validate.ts) with tests
- [x] T7 Form component
- [x] T8 A4 preview component and print CSS
- [x] T9 Save/load and JSON import/export
- [x] T10 Run tests, build, run locally, write README with test steps

## v0.2 tasks (from COMPETITORS.md)
- [x] Foreign education helper (countries.ts, degree names, typical months) with tests
- [x] Katakana name helper for Bosnian/Croatian/Serbian (katakana.ts) with tests
- [x] Photo cropper (photo.ts + PhotoCropper.tsx) with tests for the crop maths
- [x] Row-width check so long rows never break the A4 layout
- [x] Phone layout and printing guide
- [ ] AI writing assistant (waiting for approval of API costs)
