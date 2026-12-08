# Competitor analysis (researched 2026-12-07)

Sources are third-party listings and app-store pages unless marked. Prices and features should be rechecked on the official sites before quoting them.

## Who is out there

| Tool | Audience | Price | Strengths | Gaps for our users |
|---|---|---|---|---|
| Yagish (ヤギッシュ) | Japanese job hunters | Free; AI features in "Yagi Prime", reported at ¥550 per 30 days | 12 rirekisho and 28 shokumu-keirekisho templates; convenience-store printing at 7-Eleven, Lawson, FamilyMart, Ministop; PDF by email; photo from phone; reported 7.5-10 million users | Built for people who already write Japanese; AI writes in Japanese for Japanese users |
| rirekisho.io | Japanese-standard documents | Listed as free | AI grammar check, JIS-compliant templates, auto-save, shareable URL | English input and translation not confirmed; reported as Japanese-format only |
| Indeed app (Japan) | General | Free | Fills school entry and graduation years from your birth date (Japanese school calendar) | Japanese school system only; foreign schools don't follow April-March |
| Rakuraku Rirekisho (らくらく履歴書) | General | Free plus paid AI | AI self-PR, live preview, convenience-store printing | Japanese-first |
| YOLO JAPAN builder | Foreigners, mostly part-time jobs | Free | Aimed at foreigners | Funnel for its own job site; part-time focus |
| WPS, Jotform, Canva | Generic CVs | Freemium | Many designs | Not rirekisho conventions; "free" often ends at the download step |
| Human writers (Fiverr, Coconala, Lancers) | Foreigners | Paid per document | Native Japanese, personal | Slow, costs more, no editing afterwards |
| Free templates (Coto Academy PDF, LibreOffice) | Foreigners | Free | Simple | Need Japanese ability to fill in |

## What this means
1. **A PDF is worth nothing on its own.** The market leader gives PDFs, 40 templates and convenience-store printing away. The plan to charge ¥500 per PDF export will not work. Drop it.
2. **The gap is language, not layout.** Every strong tool assumes the user writes Japanese. No tool found takes English (or Vietnamese, Chinese, Nepali) input and explains the Japanese output. Foreign residents: 4.28 million in June 2026, the largest groups Chinese, Vietnamese and Korean (Immigration Services Agency via nippon.com).
3. **Foreign education is unsolved.** Indeed auto-fills Japanese school years; nobody handles a Norwegian videregående skole or a Bosnian gimnazija, foreign degree names, or katakana for foreign school names.
4. **Willingness to pay sits in AI writing help.** Yagish charges for AI motivation and self-PR, not for the document. That is the price anchor (about ¥550 a month).

## Our weaknesses today (v0.1)
| # | Weakness | Impact |
|---|---|---|
| W1 | Motivation, self-PR and job details must be typed in Japanese | The users who need us most can't finish the form |
| W2 | Pay-per-PDF model | Competes with free; nobody will pay |
| W3 | No shokumu keirekisho (職務経歴書) | Mid-career applicants need both documents |
| W4 | One template only (MHLW 2021) | Some employers or agencies ask for JIS or their own form |
| W5 | No help with foreign schools, degrees or katakana names | A main source of mistakes for foreigners |
| W6 | Printing needs a computer; no convenience-store print | Many students and workers only have a phone |
| W7 | No photo cropping to 3:4 or 30 x 40 mm | Photos print stretched or off-size |
| W8 | English UI only | Misses the largest foreign groups (Chinese, Vietnamese, Nepali, Indonesian) |
| W9 | Not online, no SEO pages | Nobody can find it |
| W10 | No human or expert review option | Users can't be sure the Japanese is natural |

## Improvements, in priority order
1. **AI writing assistant (fixes W1, W2).** User writes bullet points in English; the app drafts motivation and self-PR in polite Japanese, shows an English back-translation beside it, and flags casual phrasing. Paid feature (about ¥500 per document or ¥550-980 a month). Needs the Claude API, so needs your approval for API costs.
2. **Foreign education helper (W5).** Country-aware school entries (Norway, Bosnia, Serbia, Croatia, Vietnam, China first): Japanese equivalent level, typical school-year months, degree names (学士（経済学）), katakana suggestions for school and person names. Your languages make this hard to copy.
3. **Photo cropper (W7).** Crop to 3:4, scale to 30 x 40 mm in print. Small task.
4. **Mobile layout and phone-friendly PDF (W6).** Download a PDF on the phone; add a guide for printing it at a convenience store through the stores' own print apps. A direct integration like Yagish's would need a partner contract.
5. **Shokumu keirekisho (W3).** Second document from the same data plus job achievements; AI drafting as part of the paid tier.
6. **Interface in Vietnamese, Chinese, Nepali and Indonesian (W8).** Opens the largest groups of foreign workers, including Specified Skilled Worker (特定技能) visa holders.
7. **B2B plan for schools and support organisations.** Japanese language schools, university career centres and registered support organisations (登録支援機関) prepare many rirekisho for students and workers. A seat-based plan for them is the most realistic recurring revenue. Validate with 3-5 organisations first (outreach needs your approval).
8. **Optional human check (W10).** Partner with a native reviewer; charge per review. Don't present AI output as reviewed when it isn't.
9. **Launch and SEO (W9).** Free static hosting plus guide pages ("how to write 卒業見込み", "rirekisho for Vietnamese students"). Deploying needs your approval.

Not recommended: copying Yagish's template count, or charging for the PDF itself.
