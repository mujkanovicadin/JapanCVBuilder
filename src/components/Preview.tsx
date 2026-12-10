/**
 * The printable rirekisho: two A4 pages following the layout of the 2021
 * Ministry of Health, Labour and Welfare (厚生労働省) template.
 *  Page 1: date, name, birth date, photo, address, contacts, history rows 1-20.
 *  Page 2: history rows 21-26, licences, motivation, personal requests.
 * Row counts come from history.ts so validation and layout always agree.
 * Printing hides everything except these pages (see styles.css @media print).
 */
import { useState, type DragEvent, type KeyboardEvent } from "react";
import { ageOn, formatFullDate } from "../lib/dates";
import {
  historyLines,
  licenseLines,
  LICENSE_ROWS,
  PAGE1_HISTORY_ROWS,
  PAGE2_HISTORY_ROWS,
  rowSizeClass,
} from "../lib/history";
import type { Line, Rirekisho } from "../lib/types";

/** Cut lines to the table size and pad with empty rows so the grid is always full. */
function fill(lines: Line[], rows: number): Line[] {
  const out = lines.slice(0, rows);
  while (out.length < rows) out.push({ year: "", month: "", text: "", align: "left" });
  return out;
}

function Rows({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <tr key={i} className="hist-row">
          <td className="c-year">{l.year}</td>
          <td className="c-month">{l.month}</td>
          <td className={`c-text align-${l.align} ${rowSizeClass(l.text)}`}>{l.text}</td>
        </tr>
      ))}
    </>
  );
}

function HistoryHead({ title }: { title: string }) {
  return (
    <tr className="hist-head">
      <th className="c-year">年</th>
      <th className="c-month">月</th>
      <th>{title}</th>
    </tr>
  );
}

/** In the editor the photo box takes a click or a dropped image; elsewhere it is plain paper. */
export interface PhotoActions {
  pick: () => void;
  drop: (file: File) => void;
}

export function Preview({ value: r, photo }: { value: Rirekisho; photo?: PhotoActions }) {
  const [over, setOver] = useState(false);
  const editable = photo
    ? {
        role: "button",
        tabIndex: 0,
        title: r.photo ? "Change photo" : "Add a photo",
        "aria-label": r.photo ? "Change photo" : "Add a photo",
        onClick: photo.pick,
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            photo.pick();
          }
        },
        onDragOver: (e: DragEvent) => {
          e.preventDefault();
          setOver(true);
        },
        onDragLeave: () => setOver(false),
        onDrop: (e: DragEvent) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith("image/")) photo.drop(f);
        },
      }
    : {};
  const history = historyLines(r);
  const page1 = fill(history, PAGE1_HISTORY_ROWS);
  const page2 = fill(history.slice(PAGE1_HISTORY_ROWS), PAGE2_HISTORY_ROWS);
  const licenses = fill(licenseLines(r.licenses, r.dateStyle), LICENSE_ROWS);

  const birth = r.birthDate
    ? `${formatFullDate(r.birthDate, r.dateStyle)}生　（満 ${ageOn(r.birthDate, r.asOf)} 歳）`
    : "　　年　　月　　日生　（満　　歳）";

  return (
    <div className="pages">
      <article className="page">
        <header className="page-title">
          <h1>履 歴 書</h1>
          <span className="as-of">{formatFullDate(r.asOf, r.dateStyle)}現在</span>
        </header>

        <div className="top">
          <table className="grid personal">
            <tbody>
              <tr className="furi">
                <th>ふりがな</th>
                <td colSpan={2}>{r.furigana}</td>
              </tr>
              <tr className="name">
                <th>氏　名</th>
                <td colSpan={2}>{r.name}</td>
              </tr>
              <tr>
                <th>生年月日</th>
                <td>{birth}</td>
                <td className="gender">
                  <span className="mini">※性別</span>
                  {r.gender}
                </td>
              </tr>
            </tbody>
          </table>
          <div className={`photo${photo ? " editable" : ""}${over ? " over" : ""}`} {...editable}>
            {r.photo ? (
              <img src={r.photo} alt="Applicant" />
            ) : (
              <span>
                写真をはる位置
                <br />
                縦 36〜40mm
                <br />
                横 24〜30mm
              </span>
            )}
          </div>
        </div>

        <table className="grid contact">
          <tbody>
            <tr className="furi">
              <th>ふりがな</th>
              <td>{r.addressFurigana}</td>
              <th className="narrow">電話</th>
            </tr>
            <tr className="address">
              <th>現住所</th>
              <td>
                〒{r.postalCode}
                <br />
                {r.address}
              </td>
              <td className="narrow">{r.phone}</td>
            </tr>
            <tr>
              <th>E-mail</th>
              <td colSpan={2}>{r.email}</td>
            </tr>
          </tbody>
        </table>

        <table className="grid history">
          <thead>
            <HistoryHead title="学歴・職歴（各別にまとめて書く）" />
          </thead>
          <tbody>
            <Rows lines={page1} />
          </tbody>
        </table>
        <p className="note">※「性別」欄：記載は任意です。未記載とすることも可能です。</p>
      </article>

      <article className="page">
        <table className="grid history">
          <thead>
            <HistoryHead title="学歴・職歴（各別にまとめて書く）" />
          </thead>
          <tbody>
            <Rows lines={page2} />
          </tbody>
        </table>

        <table className="grid history">
          <thead>
            <HistoryHead title="免許・資格" />
          </thead>
          <tbody>
            <Rows lines={licenses} />
          </tbody>
        </table>

        <div className="box motivation">
          <div className="box-title">志望の動機、特技、好きな学科、アピールポイントなど</div>
          <div className="box-body">{r.motivation}</div>
        </div>

        <div className="box wishes">
          <div className="box-title">本人希望記入欄（特に給料・職種・勤務時間・勤務地・その他についての希望などがあれば記入）</div>
          <div className="box-body">{r.wishes}</div>
        </div>
      </article>
    </div>
  );
}
