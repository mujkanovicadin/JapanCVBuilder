/**
 * Landing page (route /). The page is a real rirekisho being checked by a
 * teacher: the first screen shows a sample person's form with red-pen notes
 * pinned to its boxes, then a walkthrough circles one box at a time while the
 * visitor scrolls. Every line on the paper comes from the same rule engine as
 * the editor, so the page demonstrates the product instead of describing it.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Preview } from "../components/Preview";
import { COUNTRIES } from "../lib/countries";
import { DEMO_PEOPLE, type DemoPerson, type Target } from "../lib/demoPeople";
import { educationLines } from "../lib/history";
import { linkTo } from "../lib/router";
import type { EducationEntry, Rirekisho } from "../lib/types";
import type { AuthState } from "../lib/useAuth";
import { validate } from "../lib/validate";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Find the element on the paper that a note points at. */
function findTarget(paper: HTMLElement, t: Target): HTMLElement | null {
  const page = paper.querySelector<HTMLElement>(".page");
  if (!page) return null;
  if (t.kind !== "row") {
    const selector = { name: ".personal tr.name td", birth: ".personal tbody tr:nth-child(3) td", photo: ".photo" }[t.kind];
    return page.querySelector(selector);
  }
  const cells = [...page.querySelectorAll<HTMLElement>(".hist-row .c-text")];
  return cells.find((c) => c.textContent?.includes(t.includes)) ?? null;
}

/** Measure targets relative to `stage`, using the text's own extent so the circle hugs the words. */
function measure(stage: HTMLElement, paper: HTMLElement, targets: Target[]): (Rect | null)[] {
  const base = stage.getBoundingClientRect();
  return targets.map((t) => {
    const el = findTarget(paper, t);
    if (!el) return null;
    let r = el.getBoundingClientRect();
    if (t.kind !== "photo") {
      const range = document.createRange();
      range.selectNodeContents(el);
      const text = range.getBoundingClientRect();
      if (text.width > 0) r = text;
    }
    return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
  });
}

function useRects(
  stage: RefObject<HTMLElement | null>,
  paper: RefObject<HTMLElement | null>,
  targets: Target[],
  key: string,
): (Rect | null)[] {
  const [rects, setRects] = useState<(Rect | null)[]>([]);
  useLayoutEffect(() => {
    const s = stage.current;
    const p = paper.current;
    if (!s || !p) return;
    const run = () => setRects(measure(s, p, targets));
    run();
    const ro = new ResizeObserver(run);
    ro.observe(s);
    void document.fonts?.ready.then(run);
    return () => ro.disconnect();
    // `key` stands in for the targets array, which is rebuilt on every render.
  }, [key]);
  return rects;
}

/** A red-pen loop in a 0..1 box; it overshoots its start like a real pen. */
const PEN_LOOP =
  "M0.1,0.62 C0.02,0.26 0.32,0.02 0.6,0.04 C0.9,0.06 1.03,0.32 0.98,0.58 C0.93,0.88 0.58,1.02 0.33,0.97 C0.08,0.92 -0.03,0.66 0.07,0.38 C0.12,0.24 0.22,0.14 0.34,0.1";

function PenLoop({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`pen-loop ${className ?? ""}`} style={style} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <path d={PEN_LOOP} pathLength={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Pad a text rect so the loop sits around the words, not on them. */
const pad = (r: Rect, px = 10, py = 7): Rect => ({ x: r.x - px, y: r.y - py, w: r.w + px * 2, h: r.h + py * 2 });

/** "from the United States", but "from Brazil". */
const countryName = (c: string) => (/^United |Netherlands|Philippines/.test(c) ? `the ${c}` : c);

/* ---------- first screen ---------- */

/** How long each sample stays on screen while the hero plays by itself. */
const CYCLE_MS = 7000;

function PersonPicker({
  person,
  onPick,
  cycling,
}: {
  person: DemoPerson;
  onPick: (p: DemoPerson) => void;
  cycling: boolean;
}) {
  return (
    <div className="picker" role="radiogroup" aria-label="Show a sample from">
      <span className="picker-label">See a sample rirekisho for someone from</span>
      {DEMO_PEOPLE.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={p.id === person.id}
          className={`chip${p.id === person.id ? " on" : ""}${cycling ? " cycling" : ""}`}
          style={{ ["--cycle" as string]: `${CYCLE_MS}ms` }}
          onClick={() => onPick(p)}
        >
          <img src={p.doc.photo} alt="" width={24} height={24} />
          {p.country}
        </button>
      ))}
    </div>
  );
}

/** A round hanko stamp: one character in the middle, a line of text around it. */
function Stamp({ mark, ring, className }: { mark: string; ring: string; className?: string }) {
  return (
    <svg className={`stamp ${className ?? ""}`} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id={`ring-${mark}`} d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
      </defs>
      <circle cx="50" cy="50" r="46" />
      <circle cx="50" cy="50" r="29" className="inner" />
      <text className="ring">
        <textPath href={`#ring-${mark}`} startOffset="0">
          {ring}
        </textPath>
      </text>
      <text className="mark" x="50" y="50" dominantBaseline="central" textAnchor="middle">
        {mark}
      </text>
    </svg>
  );
}

function Hero({
  person,
  setPerson,
  ready,
  cycling,
  onPause,
}: {
  person: DemoPerson;
  setPerson: (p: DemoPerson) => void;
  ready: boolean;
  cycling: boolean;
  onPause: (paused: boolean) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const targets = person.notes.map((n) => n.target);
  const rects = useRects(stage, paper, targets, person.id);
  const [stageH, setStageH] = useState(0);
  useLayoutEffect(() => {
    const s = stage.current;
    if (!s) return;
    const ro = new ResizeObserver(() => setStageH(s.clientHeight));
    ro.observe(s);
    return () => ro.disconnect();
  }, []);

  // Only boxes visible in the first screen get a note: the stage (desktop) or the
  // paper's clip (phones) may cut the lower rows off.
  const clip = paper.current ? paper.current.offsetTop + paper.current.clientHeight : Infinity;
  const limit = Math.min(stageH || Infinity, clip) - 96;
  // Stack the notes beside their targets without overlapping each other.
  let floor = 8;
  const placed = person.notes.map((n, i) => {
    const r = rects[i];
    if (!r || r.y + r.h > limit) return null;
    // The number badge is 21px tall: centre it on the row so the leader runs flat.
    const top = Math.max(r.y + r.h / 2 - 10, floor);
    floor = top + 118;
    return { ...n, rect: r, top, n: i + 1 };
  });

  return (
    <section className="hero" onMouseEnter={() => onPause(true)} onMouseLeave={() => onPause(false)}>
      <div className="hero-copy">
        <h1>
          Your job in Japan starts with{" "}
          <span className="pen-under">
            one page
            <svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3,11 C40,4 80,5 120,8 C150,10 175,6 197,4" pathLength={1} />
            </svg>
          </span>
          .
        </h1>
        <p className="hero-sub">
          Answer in English. Japan CV Builder writes your rirekisho <span lang="ja">(履歴書)</span> in the Japanese
          recruiters expect, checks every box and prints it on A4.
        </p>
        <div className="hero-actions">
          {ready ? (
            <a className="btn primary big" href="/app" onClick={linkTo("/app")}>
              Open your rirekisho
            </a>
          ) : (
            <>
              <a className="btn primary big" href="/signup" onClick={linkTo("/signup")}>
                Start my rirekisho, free
              </a>
              <a className="text-link" href="/login" onClick={linkTo("/login")}>
                Log in
              </a>
            </>
          )}
        </div>
        <p className="hero-promise">Free. No card. Works on your phone.</p>
        <PersonPicker person={person} onPick={setPerson} cycling={cycling} />
      </div>

      <div className="hero-stage" ref={stage}>
        <ol className="notes" aria-label={`What the app wrote for the sample from ${countryName(person.country)}`}>
          {placed.map(
            (p) =>
              p && (
                <li key={`${person.id}-${p.n}`} className="note" style={{ top: p.top, animationDelay: `${300 + p.n * 220}ms` }}>
                  <span className="note-n">{p.n}</span>
                  {p.text}
                </li>
              ),
          )}
        </ol>
        <svg className="leaders" aria-hidden="true">
          {placed.map((p) => {
            if (!p) return null;
            // Stop at the paper's edge, level with the row, so the line never
            // runs through the year and label cells like a strike-through.
            const x1 = 214;
            const y1 = p.top + 10;
            const r = pad(p.rect);
            const edge = paper.current ? paper.current.offsetLeft - 8 : r.x;
            const x2 = Math.max(edge, x1 + 24);
            const y2 = r.y + r.h / 2;
            return (
              <g
                key={`${person.id}-${p.n}`}
                style={{ animationDelay: `${200 + p.n * 220}ms`, ["--d" as string]: `${200 + p.n * 220}ms` }}
              >
                <path d={`M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`} pathLength={1} />
                <circle cx={x2} cy={y2} r={2.6} />
              </g>
            );
          })}
        </svg>
        {placed.map((p) => {
          if (!p) return null;
          const r = pad(p.rect);
          return (
            <PenLoop
              key={`${person.id}-${p.n}`}
              className="draw"
              style={{ left: r.x, top: r.y, width: r.w, height: r.h, animationDelay: `${100 + p.n * 220}ms` }}
            />
          );
        })}
        <div className="specimen hero-paper" ref={paper}>
          <Stamp key={person.id} mark="済" ring="CHECKED · READY TO SEND · CHECKED · " className="hero-stamp" />
          <Preview value={person.doc} />
        </div>
        <p className="sample-tag">Sample person from {countryName(person.country)}. Not a real CV.</p>
      </div>
    </section>
  );
}

/* ---------- walkthrough ---------- */

type Outcome = EducationEntry["outcome"];

function lastSchoolEndLine(doc: Rirekisho): string {
  const lines = educationLines(doc.education, doc.dateStyle).map((l) => l.text);
  return lines[lines.length - 1] ?? "";
}

function Walkthrough({ person }: { person: DemoPerson }) {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => setOutcome(null), [person.id]);

  const doc = useMemo(() => {
    if (!outcome) return person.doc;
    const edu = person.doc.education.map((e, i, all) => (i === all.length - 1 ? { ...e, outcome } : e));
    return { ...person.doc, education: edu };
  }, [person, outcome]);

  const lastSchool = doc.education[doc.education.length - 1];
  const workRow = person.doc.work.some((w) => w.current) ? "現在に至る" : "退社";
  const targets: Target[] = [
    { kind: "name" },
    { kind: "birth" },
    { kind: "photo" },
    { kind: "row", includes: lastSchoolEndLine(doc) },
    { kind: "row", includes: workRow },
  ];
  const rects = useRects(stage, paper, targets, `${person.id}-${outcome}`);
  const rect = rects[active];

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const loop = rect ? pad(rect, 12, 8) : null;

  return (
    <div className="walk-band">
    <section className="walk" aria-labelledby="walk-title">
      <div className="walk-stage" ref={stage}>
        <div className="specimen walk-paper" ref={paper}>
          <Preview value={doc} />
        </div>
        {loop && (
          <PenLoop
            className="moving"
            style={{ transform: `translate(${loop.x}px, ${loop.y}px) scale(${loop.w / 100}, ${loop.h / 100})` }}
          />
        )}
      </div>
      <div className="walk-steps">
        <h2 id="walk-title">Every box, explained in English.</h2>
        <ol>
          <li ref={(el) => void (steps.current[0] = el)} data-step={0} className={active === 0 ? "on" : ""}>
            <h3>
              <span className="hl">Name</span> <span lang="ja">氏名・ふりがな</span>
            </h3>
            <p>
              Type your name the way you spell it. The name helper suggests katakana for English, Vietnamese, Spanish,
              Portuguese, Indonesian, Nepali and more, and fills the hiragana reading. Names written in kanji stay in
              kanji.
            </p>
          </li>
          <li ref={(el) => void (steps.current[1] = el)} data-step={1} className={active === 1 ? "on" : ""}>
            <h3>
              <span className="hl">Date of birth</span> <span lang="ja">生年月日</span>
            </h3>
            <p>Pick a date. It prints in Western years or Japanese eras such as 令和 and 平成, and adds your age as 満 ◯ 歳.</p>
          </li>
          <li ref={(el) => void (steps.current[2] = el)} data-step={2} className={active === 2 ? "on" : ""}>
            <h3>
              <span className="hl">Photo</span> <span lang="ja">写真</span>
            </h3>
            <p>Upload any photo, then zoom and move it into the 3 by 4 cm frame Japanese employers expect.</p>
          </li>
          <li ref={(el) => void (steps.current[3] = el)} data-step={3} className={active === 3 ? "on" : ""}>
            <h3>
              <span className="hl">Education</span> <span lang="ja">学歴</span>
            </h3>
            <p>
              Choose what happened in English. It writes 入学, 卒業, 卒業見込み or 中途退学, adds the country for schools
              abroad and fills each country's usual school-year months.
            </p>
            <label className="try">
              <span>
                Try it: {lastSchool.school} {lastSchool.department}
              </span>
              <select value={outcome ?? lastSchool.outcome} onChange={(e) => setOutcome(e.target.value as Outcome)}>
                <option value="graduated">Graduated</option>
                <option value="expected">Expected to graduate</option>
                <option value="withdrew">Withdrew</option>
              </select>
              <output lang="ja">{lastSchoolEndLine(doc)}</output>
            </label>
          </li>
          <li ref={(el) => void (steps.current[4] = el)} data-step={4} className={active === 4 ? "on" : ""}>
            <h3>
              <span className="hl">Work history</span> <span lang="ja">職歴</span>
            </h3>
            <p>
              Full-time, contract or part-time. Left a job? It picks the standard phrase, such as 一身上の都合により退社.
              A current job ends with 現在に至る, and the list closes with 以上.
            </p>
          </li>
        </ol>
      </div>
    </section>
    </div>
  );
}

/* ---------- checks, countries, privacy, print, FAQ ---------- */

function ChecksDemo({ person }: { person: DemoPerson }) {
  // A half-finished copy of the sample, run through the real validator.
  const issues = validate({ ...person.doc, furigana: "Mai", phone: "", motivation: "" }).slice(0, 4);
  const errors = issues.filter((i) => i.level === "error");
  const notes = issues.filter((i) => i.level === "warning");
  return (
    <section className="band checks-band" aria-labelledby="checks-title">
      <div className="band-copy">
        <h2 id="checks-title">Mistakes are caught before a recruiter sees them.</h2>
        <p>
          The checks panel reads your rirekisho as you type: missing boxes, furigana in the wrong script, dates that
          don't add up, rows too long for the form. These are real results for a half-finished copy of the sample.
        </p>
      </div>
      <div className="checks has-errors demo-checks" aria-label="Example checks">
        <div className="checks-head">
          <h3 className="checks-title">Checks</h3>
          <span className="checks-count">
            {errors.length} to fix, {notes.length} {notes.length === 1 ? "note" : "notes"}
          </span>
        </div>
        {errors.length > 0 && (
          <>
            <h4 className="error">Fix before printing</h4>
            <ul>
              {errors.map((i) => (
                <li key={i.message}>{i.message}</li>
              ))}
            </ul>
          </>
        )}
        {notes.length > 0 && (
          <>
            <h4 className="warning">Worth a look</h4>
            <ul>
              {notes.map((i) => (
                <li key={i.message}>{i.message}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

/** The road from this page to a job offer, drawn as one pen line that ends in a 内定 stamp. */
function Journey() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`band journey${seen ? " seen" : ""}`} aria-labelledby="journey-title">
      <h2 id="journey-title">From this page to your first day at work.</h2>
      <p>
        Every job in Japan starts with a rirekisho. We can't promise the job, but we can make sure this part follows
        every rule, so you can spend your energy on the interview.
      </p>
      <div className="road">
        <svg className="road-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20,22 C180,8 300,34 480,20 C640,8 780,32 960,18" pathLength={1} />
        </svg>
        <ol>
          <li>
            <span className="road-dot faces" aria-hidden="true">
              {DEMO_PEOPLE.map((p) => (
                <img key={p.id} src={p.doc.photo} alt="" width={40} height={40} />
              ))}
            </span>
            <strong>Today</strong>
            <span>
              Write it in English. <span lang="ja">履歴書</span>
            </span>
          </li>
          <li>
            <span className="road-dot" aria-hidden="true" />
            <strong>This week</strong>
            <span>
              Send it with your application. <span lang="ja">応募</span>
            </span>
          </li>
          <li>
            <span className="road-dot" aria-hidden="true" />
            <strong>Next</strong>
            <span>
              Walk into the interview prepared. <span lang="ja">面接</span>
            </span>
          </li>
          <li className="goal">
            <Stamp mark="内" ring="NAITEI · JOB OFFER · NAITEI · " className="goal-stamp" />
            <strong>Then</strong>
            <span>
              The job offer. <span lang="ja">内定</span>
            </span>
          </li>
        </ol>
      </div>
    </section>
  );
}

function Countries() {
  const abroad = COUNTRIES.filter((c) => c.code !== "JP");
  return (
    <section className="band countries" aria-labelledby="countries-title">
      <h2 id="countries-title">Made for people from everywhere.</h2>
      <p>
        Hanoi, São Paulo, Pokhara, Seattle or Sarajevo: schools from {abroad.length} countries get their Japanese name
        in brackets and their usual school-year months. Not listed? Type the country after the school name.
      </p>
      <ul className="country-list">
        {abroad.map((c) => (
          <li key={c.code}>
            <span lang="ja">{c.nameJa}</span> {c.nameEn}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Privacy() {
  return (
    <section className="band privacy" id="privacy" aria-labelledby="privacy-title">
      <h2 id="privacy-title">Your CV stays on your device.</h2>
      <dl>
        <div>
          <dt>Where your rirekisho lives</dt>
          <dd>
            In your browser, never on a server. Export a file to move it to another computer or keep a backup.
          </dd>
        </div>
        <div>
          <dt>What the account stores</dt>
          <dd>Your email address and sign-in details. Nothing from your CV.</dd>
        </div>
        <div>
          <dt>How sign-in is protected</dt>
          <dd>Your password or Google account, plus a code from an authenticator app every time you log in.</dd>
        </div>
      </dl>
    </section>
  );
}

function PrintSteps() {
  return (
    <section className="band print" aria-labelledby="print-title">
      <h2 id="print-title">Print at home or at a convenience store.</h2>
      <ol>
        <li>Save the two A4 pages as a PDF, on a laptop or a phone.</li>
        <li>Upload the PDF to netprint (7-Eleven) or network print (Lawson, FamilyMart, Ministop).</li>
        <li>Print it at the store's machine with your reservation number.</li>
      </ol>
    </section>
  );
}

const FAQ: [string, string][] = [
  ["Is it really free?", "Yes. Making, saving and printing your rirekisho costs nothing."],
  [
    "Why do I need an account?",
    "It keeps each person's rirekisho separate on a shared computer, and two-factor sign-in keeps other people out.",
  ],
  [
    "Do companies accept a typed rirekisho?",
    "Many accept a typed rirekisho or a PDF. Check the job posting. If it asks for handwriting, use this as your draft.",
  ],
  [
    "Which template does it follow?",
    "The 2021 template from Japan's Ministry of Health, Labour and Welfare (厚生労働省), on two A4 pages. Gender is optional on it.",
  ],
  ["My name is written in kanji. Can I use it?", "Yes. Type the kanji directly; the name helper is for names written in the alphabet."],
];

function Faq() {
  return (
    <section className="band faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions</h2>
      {FAQ.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}

/* ---------- page ---------- */

export function Landing({ auth }: { auth: AuthState }) {
  const [person, setPerson] = useState<DemoPerson>(DEMO_PEOPLE[0]);
  const ready = auth.step === "ready";

  // The hero plays through the samples by itself until the visitor picks one.
  // It holds still under reduced motion, while hovered, and once scrolled away.
  const [picked, setPicked] = useState(false);
  const [paused, setPaused] = useState(false);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const cycling = !picked && !paused && !still;
  useEffect(() => {
    if (!cycling) return;
    const t = window.setTimeout(() => {
      if (window.scrollY > window.innerHeight * 0.5 || document.hidden) return setPaused(true);
      const i = DEMO_PEOPLE.findIndex((p) => p.id === person.id);
      setPerson(DEMO_PEOPLE[(i + 1) % DEMO_PEOPLE.length]);
    }, CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [cycling, person.id]);
  const pick = (p: DemoPerson) => {
    setPicked(true);
    setPerson(p);
  };

  return (
    <div className="landing">
      <header className="site-nav">
        <a className="auth-brand" href="/" onClick={linkTo("/")} aria-label="Japan CV Builder, home">
          <span className="seal" aria-hidden="true">
            履
          </span>
          <span className="brand-name">
            Japan CV Builder
            <small>Rirekisho maker</small>
          </span>
        </a>
        <nav aria-label="Account">
          {ready ? (
            <a className="btn primary" href="/app" onClick={linkTo("/app")}>
              Open your rirekisho
            </a>
          ) : (
            <>
              <a className="text-link" href="/login" onClick={linkTo("/login")}>
                Log in
              </a>
              <a className="btn primary" href="/signup" onClick={linkTo("/signup")}>
                Start free
              </a>
            </>
          )}
        </nav>
      </header>

      <main>
        <Hero
          person={person}
          setPerson={pick}
          ready={ready}
          cycling={cycling}
          onPause={(p) => {
            // Leaving the hero only resumes play if the visitor hasn't scrolled on.
            if (!p && window.scrollY > window.innerHeight * 0.5) return;
            setPaused(p);
          }}
        />
        <Walkthrough person={person} />
        <ChecksDemo person={person} />
        <Journey />
        <Countries />
        <Privacy />
        <PrintSteps />
        <Faq />
        <section className="closing" aria-labelledby="closing-title">
          <div className="closing-faces" aria-hidden="true">
            {DEMO_PEOPLE.map((p) => (
              <img key={p.id} src={p.doc.photo} alt="" width={72} height={72} />
            ))}
            <span className="you">You?</span>
          </div>
          <h2 id="closing-title">Your rirekisho could be next.</h2>
          <p>Free, in English, and ready to print the day you apply.</p>
          <a className="btn primary big" href={ready ? "/app" : "/signup"} onClick={linkTo(ready ? "/app" : "/signup")}>
            {ready ? "Open your rirekisho" : "Start my rirekisho, free"}
          </a>
        </section>
      </main>

      <footer className="site-foot">
        <span>Japan CV Builder, the free rirekisho (履歴書) maker for job hunting in Japan.</span>
        <a href="#privacy">Privacy</a>
        <a href="https://github.com/mujkanovicadin/JapanCVBuilder">Source code</a>
      </footer>
    </div>
  );
}
