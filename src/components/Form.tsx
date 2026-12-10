/**
 * Input form. English labels with the Japanese term in brackets, so users learn
 * what each box on the printed form means. Rule-based parts (school status,
 * job status, licence verb) are dropdowns; the Japanese wording is generated
 * in src/lib/history.ts.
 *
 * The form is "controlled": it never keeps its own copy of the data. Every edit
 * calls onChange with a new Rirekisho object, and App.tsx stores it.
 */
import { useState, type ChangeEvent, type DragEvent, type ReactNode } from "react";
import { COUNTRIES, DEGREE_FIELDS, findCountry, typicalMonths, type DegreeLevel } from "../lib/countries";
import { toHiragana } from "../lib/katakana";
import { NAME_LANGUAGES, nameToKatakana, type NameLanguage } from "../lib/names";
import { newId } from "../lib/storage";
import { PhotoCropper } from "./PhotoCropper";
import type {
  EducationEntry,
  LicenseEntry,
  Rirekisho,
  WorkEntry,
  YearMonth,
  YMD,
} from "../lib/types";

interface Props {
  value: Rirekisho;
  onChange: (next: Rirekisho) => void;
  /** A photo waiting to be cropped. The editor owns it, so the paper's photo box can start a crop too. */
  photoFile: File | null;
  onPhotoFile: (file: File | null) => void;
  /** Open the file picker. */
  onPickPhoto: () => void;
}

/** First image file from a drop, or null. */
export function droppedImage(e: DragEvent<HTMLElement>): File | null {
  const file = e.dataTransfer.files?.[0];
  return file && file.type.startsWith("image/") ? file : null;
}

function PhotoSection({ photo, file, onFile, onPick, onRemove, onCropped }: {
  photo: string;
  file: File | null;
  onFile: (f: File | null) => void;
  onPick: () => void;
  onRemove: () => void;
  onCropped: (dataUrl: string) => void;
}) {
  const [over, setOver] = useState(false);
  return (
    <section id="photo-section">
      <h2>Photo <span className="ja" lang="ja">写真</span></h2>
      {file ? (
        <PhotoCropper file={file} onDone={onCropped} onCancel={() => onFile(null)} />
      ) : (
        <div className="photo-pick">
          <button
            type="button"
            className={`photo-drop${over ? " over" : ""}`}
            onClick={onPick}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              const f = droppedImage(e);
              if (f) onFile(f);
            }}
            aria-label={photo ? "Change photo" : "Add a photo"}
          >
            {photo ? <img src={photo} alt="" /> : <span>Add photo</span>}
          </button>
          <div className="photo-pick-text">
            <p className="field-hint">
              3 x 4 cm portrait, plain background, taken within the last 3 months. Click the box, drop an image on it,
              or click the photo space on the document.
            </p>
            <div className="row">
              <button type="button" onClick={onPick}>
                {photo ? "Change photo" : "Upload photo"}
              </button>
              {photo && (
                <button type="button" className="link" onClick={onRemove}>
                  Remove photo
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- small reusable inputs ---------- */

function Field(props: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{props.label}</span>
      {props.children}
      {props.hint && <span className="field-hint">{props.hint}</span>}
    </label>
  );
}

/** <input type="date"> works in all current browsers and gives a YYYY-MM-DD string. */
function DateInput(props: { value: YMD | null; onChange: (v: YMD | null) => void }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const text = props.value ? `${props.value.year}-${pad(props.value.month)}-${pad(props.value.day)}` : "";
  return (
    <input
      type="date"
      value={text}
      onChange={(e) => {
        const [y, m, d] = e.target.value.split("-").map(Number);
        props.onChange(e.target.value ? { year: y, month: m, day: d } : null);
      }}
    />
  );
}

/**
 * Year + month pickers. Separate inputs because <input type="month"> is missing in some browsers.
 * When the user types a year first, the month starts at `defaultMonth` (the country's typical
 * school-year month), which they can change.
 */
function MonthInput(props: {
  value: YearMonth | null;
  onChange: (v: YearMonth | null) => void;
  label: string;
  defaultMonth?: number;
}) {
  const v = props.value;
  return (
    <span className="month-input" aria-label={props.label}>
      <input
        type="number"
        placeholder="Year"
        min={1950}
        max={2100}
        value={v?.year ?? ""}
        onChange={(e) => {
          const year = Number(e.target.value);
          props.onChange(e.target.value ? { year, month: v?.month ?? props.defaultMonth ?? 4 } : null);
        }}
      />
      <select
        value={v?.month ?? ""}
        disabled={!v}
        onChange={(e) => v && props.onChange({ ...v, month: Number(e.target.value) })}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}月
          </option>
        ))}
      </select>
    </span>
  );
}

/* ---------- list helpers ---------- */

function updateAt<T>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item));
}
const removeAt = <T,>(list: T[], index: number): T[] => list.filter((_, i) => i !== index);

/* ---------- the form ---------- */

export function Form({ value: r, onChange, photoFile, onPhotoFile, onPickPhoto }: Props) {
  const [latinName, setLatinName] = useState("");
  const [nameLang, setNameLang] = useState<NameLanguage>("en");

  const set = <K extends keyof Rirekisho>(key: K, v: Rirekisho[K]) => onChange({ ...r, [key]: v });
  const text = (key: keyof Rirekisho) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...r, [key]: e.target.value });

  const setEdu = (i: number, patch: Partial<EducationEntry>) => set("education", updateAt(r.education, i, patch));
  const setWork = (i: number, patch: Partial<WorkEntry>) => set("work", updateAt(r.work, i, patch));
  const setLic = (i: number, patch: Partial<LicenseEntry>) => set("licenses", updateAt(r.licenses, i, patch));

  /** Fill name (katakana) and furigana (hiragana) from the name as spelled in its own language. */
  function suggestKatakana() {
    const kana = nameToKatakana(latinName, nameLang);
    if (kana) onChange({ ...r, name: kana, furigana: toHiragana(kana) });
  }

  return (
    <div className="form">
      <section>
        <h2>Document <span className="ja" lang="ja">作成日</span></h2>
        <Field label="Date style (日付の表記)" hint="Use one style throughout. Many companies accept either.">
          <select value={r.dateStyle} onChange={(e) => set("dateStyle", e.target.value as Rirekisho["dateStyle"])}>
            <option value="western">Western (西暦) e.g. 2026</option>
            <option value="wareki">Japanese era (和暦) e.g. 令和8</option>
          </select>
        </Field>
        <Field label="Date of the document (◯年◯月◯日現在)" hint="Usually the day you send or hand it in.">
          <DateInput value={r.asOf} onChange={(v) => v && set("asOf", v)} />
        </Field>
      </section>

      <PhotoSection
        photo={r.photo}
        file={photoFile}
        onFile={onPhotoFile}
        onPick={onPickPhoto}
        onRemove={() => set("photo", "")}
        onCropped={(url) => {
          set("photo", url);
          onPhotoFile(null);
        }}
      />

      <section>
        <h2>Personal details <span className="ja" lang="ja">個人情報</span></h2>
        <div className="helper">
          <p className="helper-title">Name helper: get your name in katakana</p>
          <div className="row">
            <Field label="Spelling of">
              <select value={nameLang} onChange={(e) => setNameLang(e.target.value as NameLanguage)}>
                {NAME_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Your name in the alphabet">
              <input value={latinName} onChange={(e) => setLatinName(e.target.value)} placeholder="e.g. Nguyễn Văn An" />
            </Field>
          </div>
          <div className="helper-foot">
            <button type="button" onClick={suggestKatakana} disabled={!latinName.trim()}>
              Suggest katakana
            </button>
            <span className="field-hint">
              A suggestion: check it against your residence card. Names written in kanji (Chinese, Taiwanese, many
              Korean names) use the kanji instead.
            </span>
          </div>
        </div>
        <Field label="Name (氏名)" hint="Katakana (e.g. グエン　ヴァン　アン), kanji, or the alphabet, as on your residence card.">
          <input value={r.name} onChange={text("name")} />
        </Field>
        <Field label="Name reading (ふりがな)" hint="Hiragana or katakana only.">
          <input value={r.furigana} onChange={text("furigana")} />
        </Field>
        <Field label="Date of birth (生年月日)">
          <DateInput value={r.birthDate} onChange={(v) => set("birthDate", v)} />
        </Field>
        <Field label="Gender (性別), optional" hint="Optional on the 2021 government template. Leave empty to omit.">
          <input value={r.gender} onChange={text("gender")} placeholder="e.g. 男 / 女 / leave empty" />
        </Field>
        <Field label="Postal code (〒)">
          <input value={r.postalCode} onChange={text("postalCode")} placeholder="464-8601" />
        </Field>
        <Field label="Address (現住所)" hint="In Japanese, as on your residence card.">
          <input value={r.address} onChange={text("address")} />
        </Field>
        <Field label="Address reading (ふりがな), optional">
          <input value={r.addressFurigana} onChange={text("addressFurigana")} />
        </Field>
        <Field label="Phone (電話)">
          <input value={r.phone} onChange={text("phone")} placeholder="090-1234-5678" />
        </Field>
        <Field label="Email (E-mail)">
          <input type="email" value={r.email} onChange={text("email")} />
        </Field>
      </section>

      <section>
        <h2>Education <span className="ja" lang="ja">学歴</span></h2>
        <p className="help">Usually from high school onwards. Japanese or English school names are both fine.</p>
        {r.education.map((e, i) => (
          <div className="entry" key={e.id}>
            <Field label="School (学校名)">
              <input value={e.school} onChange={(ev) => setEdu(i, { school: ev.target.value })} />
            </Field>
            <Field label="Faculty / department (学部・学科), optional">
              <input value={e.department} onChange={(ev) => setEdu(i, { department: ev.target.value })} />
            </Field>
            <Field
              label="Country (国)"
              hint={
                e.country && e.country !== "JP"
                  ? `Printed in brackets after the school name so Japanese readers know where it is.${
                      findCountry(e.country)?.highSchoolTerms
                        ? ` High school here: ${findCountry(e.country)?.highSchoolTerms}.`
                        : ""
                    }`
                  : "Foreign schools get the country added in brackets. Not listed? Add the country after the school name."
              }
            >
              <select value={e.country} onChange={(ev) => setEdu(i, { country: ev.target.value })}>
                <option value="">Not set</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.nameEn} ({c.nameJa})
                  </option>
                ))}
              </select>
            </Field>
            <div className="row">
              <Field label="Type">
                <select value={e.level} onChange={(ev) => setEdu(i, { level: ev.target.value as EducationEntry["level"] })}>
                  <option value="highschool">High school</option>
                  <option value="vocational">Vocational school</option>
                  <option value="university">University (bachelor)</option>
                  <option value="graduate">Graduate school (master/PhD)</option>
                </select>
              </Field>
              <Field label="Outcome">
                <select
                  value={e.outcome}
                  onChange={(ev) => setEdu(i, { outcome: ev.target.value as EducationEntry["outcome"] })}
                >
                  <option value="graduated">Graduated</option>
                  <option value="expected">Expected to graduate</option>
                  <option value="withdrew">Withdrew</option>
                </select>
              </Field>
            </div>
            <div className="row">
              <Field label="Start (入学)">
                <MonthInput
                  label="Start"
                  value={e.start}
                  defaultMonth={typicalMonths(e.country, e.level !== "highschool")?.start}
                  onChange={(v) => setEdu(i, { start: v })}
                />
              </Field>
              <Field label="End (卒業)">
                <MonthInput
                  label="End"
                  value={e.end}
                  defaultMonth={typicalMonths(e.country, e.level !== "highschool")?.end}
                  onChange={(v) => setEdu(i, { end: v })}
                />
              </Field>
            </div>
            {e.country && typicalMonths(e.country, e.level !== "highschool") && (
              <p className="field-hint">
                Months start at the typical school year for this country. Change them if yours were different.
              </p>
            )}
            {e.level !== "highschool" && e.outcome !== "withdrew" && (
              <div className="row">
                <Field label="Degree (学位), optional">
                  <select value={e.degree} onChange={(ev) => setEdu(i, { degree: ev.target.value as DegreeLevel })}>
                    <option value="">Don't show</option>
                    <option value="bachelor">Bachelor (学士)</option>
                    <option value="master">Master (修士)</option>
                    <option value="doctor">Doctorate (博士)</option>
                  </select>
                </Field>
                {e.degree && (
                  <Field label="Field (専攻分野)">
                    <select value={e.degreeField} onChange={(ev) => setEdu(i, { degreeField: ev.target.value })}>
                      <option value="">Choose a field</option>
                      {DEGREE_FIELDS.map((f) => (
                        <option key={f.ja} value={f.ja}>
                          {f.en} ({f.ja})
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
              </div>
            )}
            <button type="button" className="link danger" onClick={() => set("education", removeAt(r.education, i))}>
              Remove school
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add"
          onClick={() =>
            set("education", [
              ...r.education,
              {
                id: newId(),
                level: "university",
                school: "",
                department: "",
                start: null,
                end: null,
                outcome: "graduated",
                country: "",
                degree: "",
                degreeField: "",
              },
            ])
          }
        >
          Add school
        </button>
      </section>

      <section>
        <h2>Work history <span className="ja" lang="ja">職歴</span></h2>
        <p className="help">Leave empty if you have none; the form will say なし. Part-time jobs are optional.</p>
        {r.work.map((w, i) => (
          <div className="entry" key={w.id}>
            <Field label="Company (会社名)" hint="Include 株式会社 etc. if the company is Japanese.">
              <input value={w.company} onChange={(ev) => setWork(i, { company: ev.target.value })} />
            </Field>
            <Field label="What you did, in Japanese (業務内容), optional" hint="One short line, e.g. 経理部にて決算業務に従事">
              <input value={w.detail} onChange={(ev) => setWork(i, { detail: ev.target.value })} />
            </Field>
            <div className="row">
              <Field label="Employment type">
                <select
                  value={w.employmentType}
                  onChange={(ev) => setWork(i, { employmentType: ev.target.value as WorkEntry["employmentType"] })}
                >
                  <option value="fulltime">Full-time (正社員)</option>
                  <option value="contract">Contract (契約社員)</option>
                  <option value="parttime">Part-time (アルバイト)</option>
                </select>
              </Field>
              <Field label="Current job?">
                <input
                  type="checkbox"
                  checked={w.current}
                  onChange={(ev) => setWork(i, { current: ev.target.checked, end: ev.target.checked ? null : w.end })}
                />
              </Field>
            </div>
            <div className="row">
              <Field label="Start (入社)">
                <MonthInput label="Start" value={w.start} onChange={(v) => setWork(i, { start: v })} />
              </Field>
              {!w.current && (
                <Field label="End (退社)">
                  <MonthInput label="End" value={w.end} onChange={(v) => setWork(i, { end: v })} />
                </Field>
              )}
            </div>
            {!w.current && (
              <Field label="Reason for leaving">
                <select
                  value={w.leaveReason}
                  onChange={(ev) => setWork(i, { leaveReason: ev.target.value as WorkEntry["leaveReason"] })}
                >
                  <option value="personal">Own decision (一身上の都合により退社)</option>
                  <option value="contractEnd">Contract ended (契約期間満了により退社)</option>
                  <option value="company">Company's decision (会社都合により退社)</option>
                </select>
              </Field>
            )}
            <button type="button" className="link danger" onClick={() => set("work", removeAt(r.work, i))}>
              Remove job
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add"
          onClick={() =>
            set("work", [
              ...r.work,
              {
                id: newId(),
                company: "",
                employmentType: "fulltime",
                detail: "",
                start: null,
                end: null,
                current: false,
                leaveReason: "personal",
              },
            ])
          }
        >
          Add job
        </button>
      </section>

      <section>
        <h2>Licences and qualifications <span className="ja" lang="ja">免許・資格</span></h2>
        <p className="help">e.g. 日本語能力試験　N2 (exam, 合格), 普通自動車第一種運転免許 (licence, 取得), TOEIC 900点 (取得).</p>
        {r.licenses.map((l, i) => (
          <div className="entry row" key={l.id}>
            <Field label="Name (名称)">
              <input value={l.name} onChange={(ev) => setLic(i, { name: ev.target.value })} />
            </Field>
            <Field label="Date">
              <MonthInput label="Date" value={l.date} onChange={(v) => setLic(i, { date: v })} />
            </Field>
            <Field label="Type">
              <select value={l.verb} onChange={(ev) => setLic(i, { verb: ev.target.value as LicenseEntry["verb"] })}>
                <option value="pass">Passed exam (合格)</option>
                <option value="acquire">Obtained (取得)</option>
              </select>
            </Field>
            <button type="button" className="link danger" onClick={() => set("licenses", removeAt(r.licenses, i))}>
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add"
          onClick={() => set("licenses", [...r.licenses, { id: newId(), name: "", date: null, verb: "pass" }])}
        >
          Add licence
        </button>
      </section>

      <section>
        <h2>Motivation and self-PR <span className="ja" lang="ja">志望の動機</span></h2>
        <Field label="In Japanese" hint="Why this company, your strengths, relevant skills. About 200-400 characters.">
          <textarea rows={6} value={r.motivation} onChange={text("motivation")} />
        </Field>
        <Field label="Your requests (本人希望記入欄)" hint="Leave the standard phrase unless you have a real condition, e.g. work location.">
          <textarea rows={2} value={r.wishes} onChange={text("wishes")} />
        </Field>
      </section>

      <section>
        <h2>Printing on a phone or at a convenience store</h2>
        <ol className="help steps">
          <li>Tap <strong>Print / Save as PDF</strong>. On iPhone choose Print, then share the preview to Files; on Android choose "Save as PDF".</li>
          <li>Paper A4, margins "None", scale 100%. The rirekisho is two A4 pages.</li>
          <li>
            To print at a convenience store, upload the PDF in the store's print app (7-Eleven uses netprint; Lawson,
            FamilyMart and Ministop use the network print service) and print the reservation number at the machine.
          </li>
          <li>Many companies now accept the PDF by email or upload; check the job posting first.</li>
        </ol>
      </section>
    </div>
  );
}
