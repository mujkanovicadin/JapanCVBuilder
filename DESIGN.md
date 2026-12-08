# Design

Rirekisho Maker looks like a desk with a Japanese form on it, and a teacher's red pen. Everything the app adds sits on grey; the rirekisho itself is white paper in Mincho, the way it will print.

## World

- **Desk and paper.** The page ground is desk grey (`--desk`). Panels, the auth sheet and the paper are near-white (`--paper`). Bands on the landing page alternate desk and paper; there are no cards floating on cards.
- **Indigo for actions.** `--accent` (#27407a) is the only action colour: primary buttons, links, focus rings, the closing band.
- **Vermilion for marks.** `--vermilion` (#b3261e) is the hanko seal and the red pen: loops, leader lines, numbered notes, errors. It never fills a button.
- **The form is sacred.** The preview's two pages stay exactly 1123px (A4 at 96dpi) in Mincho, black on white. Landing samples use the real `Preview` component, scaled with `zoom`, never a mock-up.

## Tokens (src/styles.css)

| Token | Value | Use |
|---|---|---|
| `--desk` | #e3e6eb | page ground |
| `--paper` | #fbfbfc | panels, sheets, bands |
| `--well` | #f0f2f5 | grouped entries in the editor |
| `--ink` / `--ink-2` / `--muted` | #1b2230 / #2b3342 / #566070 | text |
| `--rule` / `--rule-strong` | #d6dae1 / #b3bac6 | hairlines, input borders |
| `--accent` / `--accent-hover` | #27407a / #1d315f | actions |
| `--vermilion` | #b3261e | seal, pen, errors |
| `--ochre` | #7a5600 | warnings ("Worth a look") |
| `--green` | #1f6b45 | saved / passed |
| `--r-control` | 6px | buttons, inputs, chips |
| `--r-panel` | 10px | panels, sheets, the checks box |
| `--bar-h` | 64px | sticky nav and editor toolbar |

## Type

- **IBM Plex Sans**, self-hosted in `public/fonts` (latin, latin-ext and Vietnamese subsets), weights 400 to 600. Display headlines use 600 with tight tracking; body 400 at 16 to 18px.
- **Mincho** (system Yu Mincho / Hiragino Mincho, Noto Serif JP fallback) only inside the rirekisho and for the Japanese labels beside English headings (`.ja`).
- Sentence case everywhere. No eyebrows or kickers above headings.

## Signature: the red pen

The landing hero is the product's thesis: a sample person's finished rirekisho with numbered margin notes, each joined by a flat leader line to a hand-drawn loop around the text the app wrote. The loop is one SVG path (`PEN_LOOP`) that overshoots its start like a real pen, drawn with `stroke-dashoffset`. In the walkthrough a single loop moves between rows as the steps scroll past.

Motion is limited to that: the loops and leaders draw once, notes fade in, the walkthrough loop slides. All of it sits under `prefers-reduced-motion: no-preference`.

## Components

- **Buttons:** `.btn.primary` (indigo fill), `.ghost` (border only), `.text-link` (underlined). Minimum 44px tall on touch.
- **Chips** (sample picker): radio group, filled ink when selected.
- **Auth sheet:** one centred paper sheet on desk, max 440px, Google button first, then "or with email".
- **Checks box:** vermilion-tinted panel, "Fix before printing" in vermilion, "Worth a look" in ochre.

## Layout

- Landing: hero is copy left, paper bleeding off the right edge; notes in the gutter between. Below 900px the paper stacks under the copy and notes become a list under it.
- Walkthrough: sticky paper left, steps right; below 900px the paper sticks under the nav and steps scroll under it.
- Breakpoints: 900px and 600px, plus a short-screen rule at 820px height.

## Don't

- No gradients, glass, or tinted shadows beyond the soft paper shadow.
- No stock photos or fake testimonials. Sample people are labelled "Not a real CV."
- No em dashes in copy.
