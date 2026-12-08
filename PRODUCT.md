# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

International students and foreign workers in Japan, from any country, who must hand in a Japanese rirekisho (履歴書) to apply for a job or part-time work. Many read Japanese only partly and do not know the form's conventions. They fill it in on a laptop or phone, then save a PDF or print it at home or at a convenience store.

## Product Purpose

Turn English input into a correctly formatted rirekisho on the 2021 MHLW template: the right Japanese wording (入学, 卒業見込み, 一身上の都合により退社, 現在に至る, 以上), era dates, age, foreign schools with their country, and a 3:4 photo. Success means a user prints a rirekisho a Japanese recruiter accepts without corrections.

## Positioning

Japanese CV tools assume a Japanese user. This one starts from English choices (graduated, expected, left for personal reasons) and writes the Japanese, explains every box, and handles foreign education, foreign names and school years that do not start in April.

## Operating Context

- Users get their Japanese terms from the residence card (在留カード), which sets the official name spelling.
- Output is two A4 pages, printed or saved as PDF. Convenience-store printing (netprint and network print) is common.
- Accounts: users sign up with email or Google and must set up two-factor authentication (authenticator app) before using the editor. Auth runs on Supabase.
- CV content is stored only in the user's browser (localStorage and JSON export). The account stores email and login data, not the CV.

## Capabilities and Constraints

- Rule engine for history and licence rows, validation checks, Western or Japanese era dates.
- Foreign education helper (country in brackets, typical school-year months, degree names).
- Name helper: katakana suggestion from Latin-script names. Spelling rules for English, Vietnamese, Spanish/Portuguese, Indonesian/Malay/Tagalog, romanized Nepali/Hindi, and Bosnian/Croatian/Serbian. People with kanji names (Chinese, Taiwanese, many Korean) use their kanji instead.
- Free to make and print. A paid AI writing assistant is a possible later addition, not built.
- Static site on Vercel. No server code of its own.

## Brand Commitments

- Name: Japan CV Builder.
- Logo: vermilion hanko-style seal with 履, set in Mincho.
- Plain, direct English copy; Japanese terms shown next to English labels.

## Evidence on Hand

- The working product itself and its fictional sample CV (src/lib/sample.ts).
- No users, testimonials, ratings, press or usage numbers exist. Do not invent any.

## Product Principles

1. Explain the Japanese, never assume it.
2. The printed form must be correct; looks never override the template.
3. Keep personal data on the device unless the user chooses otherwise.
4. Work for every nationality, not one community.
