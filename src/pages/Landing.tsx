/**
 * Landing page (route /). The page is a real rirekisho being checked by a
 * teacher: the first screen shows a sample person's form with red-pen notes
 * pinned to its boxes, then a walkthrough circles one box at a time while the
 * visitor scrolls. Every line on the paper comes from the same rule engine as
 * the editor, so the page demonstrates the product instead of describing it.
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Preview } from "../components/Preview";
import { COUNTRIES } from "../lib/countries";
import { DEMO_PEOPLE, type DemoPerson, type Target } from "../lib/demoPeople";
import { educationLines } from "../lib/history";
import { countryLabel, LANDING, LANGS, langPath, type Lang, type LandingText } from "../i18n/landing";
import { linkTo, navigate } from "../lib/router";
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

/** The page language and its copy, shared by every section. */
const LangCtx = createContext<{ lang: Lang; t: LandingText }>({ lang: "en", t: LANDING.en });
const useT = () => useContext(LangCtx);

/**
 * Render copy markup: {日本語} becomes a lang="ja" span (Japanese glyphs, even
 * on the Chinese page) and *word* becomes a highlighted span.
 */
function rich(s: string, star = "mark-hl"): ReactNode[] {
  return s
    .split(/(\{[^}]+\}|\*[^*]+\*)/)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("{") ? (
        <span key={i} lang="ja">
          {part.slice(1, -1)}
        </span>
      ) : part.startsWith("*") ? (
        <span key={i} className={star}>
          {part.slice(1, -1)}
        </span>
      ) : (
        part
      ),
    );
}

/** A sample person's country in the page language. */
const personCountry = (lang: Lang, p: DemoPerson) => countryLabel(lang, p.id.toUpperCase(), p.country);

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
  const { lang, t } = useT();
  return (
    <div className="picker" role="radiogroup" aria-label={t.hero.pickerAria}>
      <span className="picker-label">{t.hero.pickerLabel}</span>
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
          {personCountry(lang, p)}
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
  const { lang, t } = useT();
  const country = personCountry(lang, person);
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
    const text = t.notes[person.id as keyof LandingText["notes"]]?.[i] ?? n.text;
    return { ...n, text, rect: r, top, n: i + 1 };
  });

  return (
    <section className="hero" onMouseEnter={() => onPause(true)} onMouseLeave={() => onPause(false)}>
      <div className="hero-copy">
        <h1>{rich(t.hero.h1)}</h1>
        <p className="hero-sub">{rich(t.hero.sub)}</p>
        <div className="hero-actions">
          {ready ? (
            <a className="btn primary big" href="/app" onClick={linkTo("/app")}>
              {t.nav.open}
            </a>
          ) : (
            <>
              <a className="btn primary big" href="/signup" onClick={linkTo("/signup")}>
                {t.hero.cta}
              </a>
              <a className="text-link" href="/login" onClick={linkTo("/login")}>
                {t.nav.login}
              </a>
            </>
          )}
        </div>
        <p className="hero-promise">{t.hero.promise}</p>
        <PersonPicker person={person} onPick={setPerson} cycling={cycling} />
      </div>

      <div className="hero-stage" ref={stage}>
        <ol className="notes" aria-label={t.hero.notesAria(country)}>
          {placed.map(
            (p) =>
              p && (
                <li key={`${person.id}-${p.n}`} className="note" style={{ top: p.top, animationDelay: `${300 + p.n * 220}ms` }}>
                  <span className="note-n">{p.n}</span>
                  {rich(p.text)}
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
        <p className="sample-tag">{t.hero.sampleTag(country)}</p>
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
  const { t } = useT();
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
        <h2 id="walk-title">{t.walk.title}</h2>
        <ol>
          {t.walk.steps.map(([title, body], i) => (
            <li key={i} ref={(el) => void (steps.current[i] = el)} data-step={i} className={active === i ? "on" : ""}>
              <h3>{rich(title, "hl")}</h3>
              <p>{rich(body)}</p>
              {i === 3 && (
                <label className="try">
                  <span>
                    {t.walk.tryIt} {lastSchool.school} {lastSchool.department}
                  </span>
                  <select value={outcome ?? lastSchool.outcome} onChange={(e) => setOutcome(e.target.value as Outcome)}>
                    <option value="graduated">{t.walk.outcomes.graduated}</option>
                    <option value="expected">{t.walk.outcomes.expected}</option>
                    <option value="withdrew">{t.walk.outcomes.withdrew}</option>
                  </select>
                  <output lang="ja">{lastSchoolEndLine(doc)}</output>
                </label>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
    </div>
  );
}

/* ---------- checks, countries, privacy, print, FAQ ---------- */

function ChecksDemo({ person }: { person: DemoPerson }) {
  // A half-finished copy of the sample, run through the real validator.
  const { t } = useT();
  const issues = validate({ ...person.doc, furigana: "Mai", phone: "", motivation: "" })
    .slice(0, 4)
    .map((i) => ({ ...i, message: t.checks.messages[i.message] ?? i.message }));
  const errors = issues.filter((i) => i.level === "error");
  const notes = issues.filter((i) => i.level === "warning");
  return (
    <section className="band checks-band" aria-labelledby="checks-title">
      <div className="band-copy">
        <h2 id="checks-title">{t.checks.title}</h2>
        <p>{t.checks.body}</p>
      </div>
      <div className="checks has-errors demo-checks" aria-label={t.checks.aria}>
        <div className="checks-head">
          <h3 className="checks-title">{t.checks.head}</h3>
          <span className="checks-count">{t.checks.count(errors.length, notes.length)}</span>
        </div>
        {errors.length > 0 && (
          <>
            <h4 className="error">{t.checks.fix}</h4>
            <ul>
              {errors.map((i) => (
                <li key={i.message}>{i.message}</li>
              ))}
            </ul>
          </>
        )}
        {notes.length > 0 && (
          <>
            <h4 className="warning">{t.checks.worth}</h4>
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
  const { t } = useT();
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
      <h2 id="journey-title">{t.journey.title}</h2>
      <p>{t.journey.body}</p>
      <div className="road">
        <svg className="road-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20,22 C180,8 300,34 480,20 C640,8 780,32 960,18" pathLength={1} />
        </svg>
        <ol>
          {t.journey.stops.map(([when, what], i) => (
            <li key={when} className={i === 3 ? "goal" : undefined}>
              {i === 0 ? (
                <span className="road-dot faces" aria-hidden="true">
                  {DEMO_PEOPLE.map((p) => (
                    <img key={p.id} src={p.doc.photo} alt="" width={40} height={40} />
                  ))}
                </span>
              ) : i === 3 ? (
                <Stamp mark="内" ring="NAITEI · JOB OFFER · NAITEI · " className="goal-stamp" />
              ) : (
                <span className="road-dot" aria-hidden="true" />
              )}
              <strong>{when}</strong>
              <span>{rich(what)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Countries() {
  const { lang, t } = useT();
  const abroad = COUNTRIES.filter((c) => c.code !== "JP");
  return (
    <section className="band countries" aria-labelledby="countries-title">
      <h2 id="countries-title">{t.countries.title}</h2>
      <p>{t.countries.body(abroad.length)}</p>
      <ul className="country-list">
        {abroad.map((c) => (
          <li key={c.code}>
            <span lang="ja">{c.nameJa}</span> {countryLabel(lang, c.code, c.nameEn)}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Privacy() {
  const { t } = useT();
  return (
    <section className="band privacy" id="privacy" aria-labelledby="privacy-title">
      <h2 id="privacy-title">{t.privacy.title}</h2>
      <dl>
        {t.privacy.items.map(([dt, dd]) => (
          <div key={dt}>
            <dt>{dt}</dt>
            <dd>{dd}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function PrintSteps() {
  const { t } = useT();
  return (
    <section className="band print" aria-labelledby="print-title">
      <h2 id="print-title">{t.print.title}</h2>
      <ol>
        {t.print.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>
  );
}

function Faq() {
  const { t } = useT();
  return (
    <section className="band faq" aria-labelledby="faq-title">
      <h2 id="faq-title">{t.faq.title}</h2>
      {t.faq.items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{rich(a)}</p>
        </details>
      ))}
    </section>
  );
}

/* ---------- page ---------- */

/** Set <html lang>, the title and the description for the page language; restore them on leave. */
function useHead(t: LandingText) {
  useEffect(() => {
    const html = document.documentElement;
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const before = { lang: html.lang, title: document.title, desc: desc?.content ?? "" };
    html.lang = t.htmlLang;
    document.title = t.title;
    if (desc) desc.content = t.description;
    return () => {
      html.lang = before.lang;
      document.title = before.title;
      if (desc) desc.content = before.desc;
    };
  }, [t]);
}

function LangSwitch() {
  const { lang, t } = useT();
  return (
    <label className="lang-switch">
      <span className="sr-only">{t.nav.language}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
      </svg>
      <select value={lang} onChange={(e) => navigate(langPath(e.target.value as Lang))}>
        {LANGS.map((l) => (
          <option key={l} value={l} lang={LANDING[l].htmlLang}>
            {LANDING[l].name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Landing({ auth, lang = "en" }: { auth: AuthState; lang?: Lang }) {
  const t = LANDING[lang];
  useHead(t);
  const ctx = useMemo(() => ({ lang, t }), [lang, t]);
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
    const timer = window.setTimeout(() => {
      if (window.scrollY > window.innerHeight * 0.5 || document.hidden) return setPaused(true);
      const i = DEMO_PEOPLE.findIndex((p) => p.id === person.id);
      setPerson(DEMO_PEOPLE[(i + 1) % DEMO_PEOPLE.length]);
    }, CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [cycling, person.id]);
  const pick = (p: DemoPerson) => {
    setPicked(true);
    setPerson(p);
  };
  const home = langPath(lang);

  return (
    <LangCtx.Provider value={ctx}>
    <div className="landing" lang={t.htmlLang}>
      <header className="site-nav">
        <a className="auth-brand" href={home} onClick={linkTo(home)} aria-label={t.nav.home}>
          <span className="seal" aria-hidden="true">
            履
          </span>
          <span className="brand-name" lang="en">
            Japan CV Builder
            <small>Rirekisho maker</small>
          </span>
        </a>
        <nav aria-label={t.nav.account}>
          <LangSwitch />
          {ready ? (
            <a className="btn primary" href="/app" onClick={linkTo("/app")}>
              {t.nav.open}
            </a>
          ) : (
            <>
              <a className="text-link" href="/login" onClick={linkTo("/login")}>
                {t.nav.login}
              </a>
              <a className="btn primary" href="/signup" onClick={linkTo("/signup")}>
                {t.nav.startFree}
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
            <span className="you">{t.closing.you}</span>
          </div>
          <h2 id="closing-title">{rich(t.closing.title)}</h2>
          <p>{t.closing.body}</p>
          <a className="btn primary big" href={ready ? "/app" : "/signup"} onClick={linkTo(ready ? "/app" : "/signup")}>
            {ready ? t.nav.open : t.hero.cta}
          </a>
        </section>
      </main>

      <footer className="site-foot">
        <span>{rich(t.foot.line)}</span>
        <a href="#privacy">{t.foot.privacy}</a>
        <a href="https://github.com/mujkanovicadin/JapanCVBuilder">{t.foot.source}</a>
      </footer>
    </div>
    </LangCtx.Provider>
  );
}
