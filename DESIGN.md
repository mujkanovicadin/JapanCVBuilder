# Design

Japan CV Builder looks like a desk with a Japanese form on it, and a teacher's red pen. Everything the app adds sits on grey; the rirekisho itself is white paper in Mincho, the way it will print.

## World

Japanese stationery on a sunny desk. The landing page is warm and hopeful; the editor stays calm (desk grey and paper) because people work there for a long time.

- **Indigo fields.** `--cobalt` #233a7a (藍, ai-iro: indigo-dyed cloth) owns the hero and the closing as a flat field, no pattern. Text on it is white (10.7:1), secondary `--on-cobalt` #d2dbf5 (7.8:1). `--cobalt-deep` #182a5c is the countries band and button hover. Earlier tries: full yellow was too loud, pale blue too corporate, bright cobalt with a grid too busy.
- **Sun is the highlighter and the go button.** `--sun` #ffc83d marks words ("one page", "next", the active walkthrough step), fills the primary button and the selected chip on cobalt, the note badges and leader lines, and the Japanese country names. Text on yellow is always ink.
- **Quiet bands between.** Paper white (walkthrough, privacy, FAQ), `--mist` #f3f4fa (checks, printing), `--sun-pale` #fff4d1 (journey).
- **Sky.** `--sky` #dce7f7 is the ID-photo backdrop behind the avatars.
- **Indigo for actions.** `--accent` #27407a fills buttons and links; `--indigo-deep` #1f2d6b owns the one dark band (countries) and selected chips.
- **Vermilion for marks.** `--vermilion` #b3261e is the hanko seal, stamps and the red pen: loops, leaders, numbered notes, errors. On the paper it stays vermilion; on cobalt the notes switch to white with yellow badges. It never fills a button.
- **The form is sacred.** The preview's two pages stay exactly 1123px (A4 at 96dpi) in Mincho, black on white. Landing samples use the real `Preview` component, scaled with `zoom`, never a mock-up.
- **Sample people** have cartoon ID photos (DiceBear "Lorelei", CC0, generated once by `scripts/avatars.mjs` into `public/avatars`). They are labelled "Not a real CV."

Landing tokens live on `.landing` in `src/pages.css`; shared tokens in `src/styles.css`.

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

Around it, the same pen and seal do all the motion:
- a yellow highlighter sweeps across "one page" first, then loops, leaders and notes, then a round 済 stamp ("checked, ready to send") presses onto the paper;
- the hero plays through the four samples every 7 s, with a fill bar on the active chip; it stops when the visitor picks one, hovers, or scrolls away;
- the walkthrough loop slides between rows and the active step's title gets a yellow highlighter stroke;
- the journey line draws from "Today" to a 内定 (job offer) stamp when it scrolls into view.

All motion sits under `prefers-reduced-motion: no-preference`; with reduced motion the hero does not auto-play.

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

- No gradients (the only one fades the hero paper into the sun), no glass. Shadows are tinted to the ground they sit on.
- No promises we can't keep: the page never claims it gets you hired.
- No stock photos or fake testimonials. Sample people are labelled "Not a real CV."
- No em dashes in copy.
