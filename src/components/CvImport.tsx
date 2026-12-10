/**
 * "Paste your CV": read a pasted CV with cvParse.ts, show what was found, and
 * fill only the groups the person keeps ticked. Nothing leaves the browser.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { findCountry } from "../lib/countries";
import { parseCv, type ParsedCv } from "../lib/cvParse";
import { toHiragana } from "../lib/katakana";
import { NAME_LANGUAGES, nameToKatakana, type NameLanguage } from "../lib/names";
import type { Rirekisho, YearMonth } from "../lib/types";

interface Props {
  open: boolean;
  doc: Rirekisho;
  onClose: () => void;
  onApply: (next: Rirekisho) => void;
}

type Group = "name" | "contact" | "education" | "work" | "licenses";

const ym = (d: YearMonth | null) => (d ? `${d.year}/${String(d.month).padStart(2, "0")}` : "");
const span = (a: YearMonth | null, b: YearMonth | null, now: boolean) => `${ym(a)} – ${now ? "now" : ym(b)}`;

/** Merge the kept groups into the document. Lists are replaced, not appended, so nothing is doubled. */
export function applyCv(doc: Rirekisho, cv: ParsedCv, keep: Record<Group, boolean>, kana: string): Rirekisho {
  const next = { ...doc };
  if (keep.name && kana) {
    next.name = kana;
    next.furigana = toHiragana(kana);
  }
  if (keep.contact) {
    if (cv.email) next.email = cv.email;
    if (cv.phone) next.phone = cv.phone;
    if (cv.postalCode) next.postalCode = cv.postalCode;
    if (cv.birthDate) next.birthDate = cv.birthDate;
  }
  if (keep.education && cv.education.length) next.education = cv.education;
  if (keep.work && cv.work.length) next.work = cv.work;
  if (keep.licenses && cv.licenses.length) next.licenses = cv.licenses;
  return next;
}

export function CvImport({ open, doc, onClose, onApply }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [cv, setCv] = useState<ParsedCv | null>(null);
  const [latin, setLatin] = useState("");
  const [lang, setLang] = useState<NameLanguage>("en");
  const [keep, setKeep] = useState<Record<Group, boolean>>({
    name: true,
    contact: true,
    education: true,
    work: true,
    licenses: true,
  });

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const kana = useMemo(() => (latin.trim() ? nameToKatakana(latin, lang) : ""), [latin, lang]);

  function read() {
    const result = parseCv(text);
    setCv(result);
    setLatin(result.name);
    setLang(result.nameLanguage);
    setKeep({
      name: Boolean(result.name),
      contact: Boolean(result.email || result.phone || result.birthDate || result.postalCode),
      education: result.education.length > 0,
      work: result.work.length > 0,
      licenses: result.licenses.length > 0,
    });
  }

  function close() {
    setCv(null);
    onClose();
  }

  const toggle = (g: Group) => setKeep((k) => ({ ...k, [g]: !k[g] }));
  const replaces = (g: "education" | "work" | "licenses") =>
    doc[g].length > 0 ? <span className="cv-warn">Replaces the {doc[g].length} you have now.</span> : null;

  return (
    <dialog ref={dialog} className="cv-dialog" onClose={close} aria-labelledby="cv-title">
      <div className="cv-head">
        <h2 id="cv-title">{cv ? "Check what was found" : "Paste your CV"}</h2>
        <button type="button" className="ghost" onClick={close} aria-label="Close">
          Close
        </button>
      </div>

      {!cv ? (
        <>
          <p className="field-hint">
            Copy the text of your CV (from Word, Google Docs, a PDF or LinkedIn) and paste it here. It is read in this
            browser and never sent anywhere. You check everything before it goes into the form.
          </p>
          <textarea
            className="cv-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"Your Name\nyou@example.com · +81 90 1234 5678\n\nEXPERIENCE\nSales staff, Sample Co., Ltd.\nApr 2023 – Present\n\nEDUCATION\nUniversity of Somewhere, Bachelor of Economics\n2018 – 2022"}
            autoFocus
          />
          <div className="row">
            <button type="button" className="primary" onClick={read} disabled={text.trim().length < 20}>
              Read my CV
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="cv-groups">
            <fieldset className={keep.name ? "" : "off"}>
              <legend>
                <label>
                  <input type="checkbox" checked={keep.name} onChange={() => toggle("name")} /> Name in katakana
                </label>
              </legend>
              <div className="row">
                <select value={lang} onChange={(e) => setLang(e.target.value as NameLanguage)} aria-label="Spelling of">
                  {NAME_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <input value={latin} onChange={(e) => setLatin(e.target.value)} aria-label="Your name in the alphabet" />
              </div>
              <p className="cv-kana" lang="ja">
                {kana || "No name found. Type it above."}
              </p>
              <p className="field-hint">Put your family name where your residence card has it, then check the katakana.</p>
            </fieldset>

            <fieldset className={keep.contact ? "" : "off"}>
              <legend>
                <label>
                  <input type="checkbox" checked={keep.contact} onChange={() => toggle("contact")} /> Contact details
                </label>
              </legend>
              <dl className="cv-facts">
                <dt>Email</dt>
                <dd>{cv.email || "not found"}</dd>
                <dt>Phone</dt>
                <dd>{cv.phone || "not found"}</dd>
                <dt>Birth date</dt>
                <dd>{cv.birthDate ? `${cv.birthDate.year}/${cv.birthDate.month}/${cv.birthDate.day}` : "not found"}</dd>
                {cv.postalCode && (
                  <>
                    <dt>Postal code</dt>
                    <dd>{cv.postalCode}</dd>
                  </>
                )}
              </dl>
            </fieldset>

            <fieldset className={keep.education ? "" : "off"} disabled={!cv.education.length}>
              <legend>
                <label>
                  <input type="checkbox" checked={keep.education} onChange={() => toggle("education")} /> Education (
                  {cv.education.length})
                </label>
              </legend>
              <ul className="cv-list">
                {cv.education.map((e) => (
                  <li key={e.id}>
                    <span className="cv-when">{span(e.start, e.end, e.outcome === "expected" && !e.end)}</span>
                    <span>
                      {e.school}
                      {e.department && ` · ${e.department}`}
                      {e.country && ` (${findCountry(e.country)?.nameEn ?? e.country})`}
                    </span>
                  </li>
                ))}
              </ul>
              {cv.education.length > 0 && replaces("education")}
            </fieldset>

            <fieldset className={keep.work ? "" : "off"} disabled={!cv.work.length}>
              <legend>
                <label>
                  <input type="checkbox" checked={keep.work} onChange={() => toggle("work")} /> Work history ({cv.work.length})
                </label>
              </legend>
              <ul className="cv-list">
                {cv.work.map((w) => (
                  <li key={w.id}>
                    <span className="cv-when">{span(w.start, w.end, w.current)}</span>
                    <span>
                      {w.company}
                      {w.detail && ` · ${w.detail}`}
                      {w.employmentType !== "fulltime" && ` (${w.employmentType === "parttime" ? "part-time" : "contract"})`}
                    </span>
                  </li>
                ))}
              </ul>
              {cv.work.length > 0 && replaces("work")}
            </fieldset>

            <fieldset className={keep.licenses ? "" : "off"} disabled={!cv.licenses.length}>
              <legend>
                <label>
                  <input type="checkbox" checked={keep.licenses} onChange={() => toggle("licenses")} /> Licences and
                  qualifications ({cv.licenses.length})
                </label>
              </legend>
              <ul className="cv-list">
                {cv.licenses.map((l) => (
                  <li key={l.id}>
                    <span className="cv-when">{ym(l.date)}</span>
                    <span lang="ja">{l.name}</span>
                  </li>
                ))}
              </ul>
              {cv.licenses.length > 0 && replaces("licenses")}
            </fieldset>
          </div>

          <div className="cv-notes">
            <h3>Check after filling</h3>
            <ul>
              {cv.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
              <li>Write the address, and the motivation / self-PR box, in Japanese yourself. A CV doesn't have them in the form a rirekisho needs.</li>
            </ul>
          </div>

          <div className="row">
            <button
              type="button"
              className="primary"
              onClick={() => {
                onApply(applyCv(doc, cv, keep, kana));
                setText("");
                close();
              }}
              disabled={!Object.values(keep).some(Boolean)}
            >
              Fill my rirekisho
            </button>
            <button type="button" onClick={() => setCv(null)}>
              Back to the text
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
