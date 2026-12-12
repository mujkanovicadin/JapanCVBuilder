# Japan CV Builder (rirekisho maker)

Make a correctly formatted Japanese rirekisho (履歴書, CV) from English-friendly input. Built for international students and foreign professionals job hunting in Japan.

You pick statuses from dropdowns ("graduated", "expected to graduate", "left for personal reasons"); the app writes the Japanese the way recruiters expect: 入学 / 卒業 / 修了見込み, 一身上の都合により退社, 現在に至る, 以上, Japanese-era dates (令和元年), and age (満). The output follows the 2021 Ministry of Health, Labour and Welfare template and prints on two A4 pages.

Privacy: the CV never leaves the browser. It is stored in localStorage (one copy for guests, one per account) and in JSON files you export yourself. The account menu can remove it from the browser, for shared computers. Accounts (Supabase) hold only the email, sign-in details and the two-factor factor.

## Pages

- `/` landing page: a sample rirekisho with red-pen notes, a scroll walkthrough, live checks, supported countries, privacy, printing, FAQ.
- `/signup`, `/login`, `/forgot`: email and password or Google, with an optional authenticator-app code (TOTP 2FA) that users can turn on at `/two-factor`.
- `/app`: the editor. Works without an account (guest copy in this browser); signing up later takes the guest copy over. Accounts with two-factor on must enter the code first.
- `/privacy`: privacy policy. Unknown paths get a real 404 (`public/404.html`).

Accounts need two environment variables. Without them the landing page works and the account pages say accounts are off. See [SETUP_AUTH.md](SETUP_AUTH.md).

## Run it

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values
npm run dev        # open http://localhost:5179
npm test           # 89 unit tests (rules, names, accounts, CV reader, file import)
npm run build      # type-check and build static files into dist/
```

## How to test it by hand (5 minutes)

1. `npm run dev`, open the URL, click **Start free**: the editor opens without an account. Accounts and two-factor are optional, from the account menu.
2. In the editor, click **Load sample**. The right side shows a filled rirekisho for a fictional person.
3. Check the rules:
   - Switch **Date style** between Western and Japanese era. All dates change together; May 2019 shows 令和元.
   - In Education, change the Nagoya graduate school's outcome to **Graduated**. The Checks panel shows an error (end date is in the future). Set it back to **Expected**: the row reads 修了見込み.
   - In Work history, tick **Current job**. The leaving row disappears and 現在に至る appears.
   - Delete all jobs. The 職歴 section shows なし.
   - Type latin letters in **Name reading**. The Checks panel asks for kana.
4. Upload a photo. Adjust zoom and position in the cropper, click **Use photo**; it appears in the photo box.
   In the name helper pick a language and type a name ("Nguyễn Văn An" in Vietnamese, "José García" in Spanish, "Ana Petrović" in Bosnian/Croatian/Serbian), then click **Suggest katakana**.
   On a school, choose a country: its name appears in brackets, and typing only a year pre-fills that country's usual month.
5. Refresh the page. Your data is still there (auto-save).
6. **Export JSON**, click **New**, then **Import JSON** with the file. Everything comes back.
7. **Print / Save as PDF**, choose "Save as PDF", paper A4, margins "None", scale 100%. You get two clean pages.

## How it works (for explaining the project)

```
src/lib/          pure TypeScript, no React, fully unit-tested
  types.ts        data model; rule-based parts stored as codes, not Japanese text
  dates.ts        era conversion (令和/平成/昭和, 元年), age, date validity
  history.ts      the rule engine that writes the 学歴・職歴 and 免許・資格 rows
  validate.ts     errors and warnings shown before printing
  storage.ts      localStorage auto-save, JSON import/export with shape checks
  sample.ts       fictional demo data
  countries.ts    foreign school countries, typical school-year months, degree names
  names.ts        name to katakana for English, Vietnamese, Spanish, Portuguese, Indonesian, Nepali and more
  katakana.ts     Bosnian/Croatian/Serbian name to katakana, katakana to hiragana
  supabase.ts     Supabase client (null when not configured)
  authStep.ts     signed-out / enter code / ready, plus redirect and password rules
  useAuth.ts      React hook that follows the session
  router.ts       small History API router
  demoPeople.ts   fictional sample people for the landing page
  photo.ts        3:4 crop maths for the photo
src/components/
  Form.tsx        controlled form, English labels with the Japanese term
  Preview.tsx     two A4 pages, sized in millimetres
  PhotoCropper.tsx  crop preview with zoom and position sliders
src/pages/
  Landing.tsx     landing page
  Auth.tsx        sign-up, log-in, reset, 2FA setup and code entry
  Editor.tsx      state, toolbar, checks panel, account menu
src/App.tsx       routes
src/styles.css    screen layout + @media print rules
tests/            Vitest tests for src/lib
```

Design decisions worth mentioning in an interview:
- **Rules as data, not free text.** Storing "graduated" instead of 卒業 lets one engine produce correct Japanese, switch date styles instantly and validate dates.
- **Logic separated from UI.** Everything that can be wrong lives in `src/lib` and is unit-tested; React only displays it.
- **Shared constants.** Row capacities in `history.ts` drive both the layout and the overflow check, so they can't disagree.
- **Print with CSS instead of a PDF library.** The browser's print engine renders Japanese fonts correctly, keeping the bundle small (about 77 kB gzipped).
- **No CV backend.** Accounts live in Supabase, but the CV stays on the device, so a leak of the account database exposes no CVs.
- **2FA is optional.** Accounts open at aal1; once a user turns on an authenticator, every log-in needs aal2. The step logic is a pure function with tests.

## Design

The app chrome (toolbar, editor, checks) was restyled in v0.3. The printed A4 document was not touched: both pages still measure exactly 297 mm.
- **Light theme only, on purpose.** People fill in a paper form here and the preview is white paper, so the editor is a light desk around it.
- **One accent colour.** Indigo, like the ink on Japanese stationery. Vermilion is kept for the seal logo and for errors, so red always means "look here".
- **The seal.** The logo is a small hanko-style stamp with 履, set in the same Mincho typeface as the printed form, so the UI and the document belong together.
- **Type.** IBM Plex Sans, self-hosted in `public/fonts` (Latin, Latin Extended and Vietnamese, so č, đ and ễ render). Japanese text falls back to the system gothic.
- **Sticky preview.** On wide screens the paper stays in view while you scroll the form, so every edit is visible right away.
- **Checks panel** groups problems into "Fix before printing" and "Worth a look" and changes colour by state (green, ochre, red).
- Radius rule: controls 6px, panels 10px. Buttons have hover, focus, pressed and disabled states; motion is limited to short colour changes and switches off under reduced motion.

## Not built yet (next steps)
See COMPETITORS.md for the reasoning. In short: competitors give PDFs away, so the PDF stays free and the paid part is AI writing help.
- AI writing assistant: English bullet points to Japanese motivation and self-PR, with back-translation (Claude API, paid feature; needs approval for API costs).
- Job-history document (職務経歴書).
- Interface in Vietnamese, Chinese, Nepali and Indonesian.
- 2FA recovery codes (Supabase support is still experimental).

## Added in v0.4
- Landing page, accounts with Google sign-in and optional two-factor codes.
- Name helper for many languages, not only Bosnian/Croatian/Serbian. About 45 school countries.
- Full design notes in DESIGN.md.

## Added in v0.2
- Foreign education helper: country per school (printed in brackets for foreign schools), typical school-year months pre-filled per country, degree names such as 学士（経済学）.
- Name helper: Bosnian/Croatian/Serbian spelling (Latin or Cyrillic) to katakana name and hiragana furigana.
- Photo cropper: 3:4 crop with zoom and position, saved at 600 x 800.
- Long rows shrink their font instead of breaking the A4 layout; rows too long to fit get a warning.
- Phone layout and printing guide (PDF on a phone, convenience-store printing).
- Import from a LinkedIn PDF.
- Public hosting (static files in `dist/` can go on any free static host; deploying needs your approval).

## Known limits
- Dates before 1926 (pre-昭和) are not supported.
- For year-month rows the era on the 1st of the month is used (January 1989 shows 昭和64).
- Fonts come from the device. Windows, macOS, iOS and Android include Japanese fonts; some minimal Linux setups don't.
