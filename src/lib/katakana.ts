/**
 * Katakana suggestions for Bosnian, Croatian and Serbian names.
 *
 * These languages are written phonetically (one letter = one sound), so a
 * rule table gives reliable katakana, unlike English names. Cyrillic is first
 * converted to Latin. Conventions used:
 *  - consonant + vowel -> one syllable (ko -> コ, vi -> ヴィ, je -> イェ)
 *  - a consonant without a vowel gets the u-row form (Zagreb -> ザグレブ, n -> ン)
 *  - final -ić / -ič after a vowel becomes ッチ (Petrović -> ペトロヴィッチ)
 * The result is a suggestion; the user can edit it (official documents such as
 * the residence card spelling take priority).
 */

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", ђ: "đ", е: "e", ж: "ž", з: "z", и: "i", ј: "j", к: "k",
  л: "l", љ: "lj", м: "m", н: "n", њ: "nj", о: "o", п: "p", р: "r", с: "s", т: "t", ћ: "ć", у: "u",
  ф: "f", х: "h", ц: "c", ч: "č", џ: "dž", ш: "š",
};

/** Kana per consonant for the vowels a, i, u, e, o, plus the form used with no vowel. */
type Row = [a: string, i: string, u: string, e: string, o: string, alone: string];

const ROWS: Record<string, Row> = {
  "": ["ア", "イ", "ウ", "エ", "オ", ""],
  k: ["カ", "キ", "ク", "ケ", "コ", "ク"],
  g: ["ガ", "ギ", "グ", "ゲ", "ゴ", "グ"],
  s: ["サ", "シ", "ス", "セ", "ソ", "ス"],
  z: ["ザ", "ジ", "ズ", "ゼ", "ゾ", "ズ"],
  t: ["タ", "ティ", "トゥ", "テ", "ト", "ト"],
  d: ["ダ", "ディ", "ドゥ", "デ", "ド", "ド"],
  n: ["ナ", "ニ", "ヌ", "ネ", "ノ", "ン"],
  h: ["ハ", "ヒ", "フ", "ヘ", "ホ", "フ"],
  b: ["バ", "ビ", "ブ", "ベ", "ボ", "ブ"],
  p: ["パ", "ピ", "プ", "ペ", "ポ", "プ"],
  m: ["マ", "ミ", "ム", "メ", "モ", "ム"],
  r: ["ラ", "リ", "ル", "レ", "ロ", "ル"],
  l: ["ラ", "リ", "ル", "レ", "ロ", "ル"],
  v: ["ヴァ", "ヴィ", "ヴ", "ヴェ", "ヴォ", "ヴ"],
  f: ["ファ", "フィ", "フ", "フェ", "フォ", "フ"],
  j: ["ヤ", "イ", "ユ", "イェ", "ヨ", "イ"],
  c: ["ツァ", "ツィ", "ツ", "ツェ", "ツォ", "ツ"],
  č: ["チャ", "チ", "チュ", "チェ", "チョ", "チ"],
  ć: ["チャ", "チ", "チュ", "チェ", "チョ", "チ"],
  š: ["シャ", "シ", "シュ", "シェ", "ショ", "シュ"],
  ž: ["ジャ", "ジ", "ジュ", "ジェ", "ジョ", "ジュ"],
  dž: ["ジャ", "ジ", "ジュ", "ジェ", "ジョ", "ジ"],
  đ: ["ジャ", "ジ", "ジュ", "ジェ", "ジョ", "ジ"],
  lj: ["リャ", "リ", "リュ", "リェ", "リョ", "リ"],
  nj: ["ニャ", "ニ", "ニュ", "ニェ", "ニョ", "ニ"],
  // Letters from foreign spellings that sometimes appear in names.
  w: ["ワ", "ウィ", "ウ", "ウェ", "ウォ", "ウ"],
  y: ["ヤ", "イ", "ユ", "イェ", "ヨ", "イ"],
  q: ["カ", "キ", "ク", "ケ", "コ", "ク"],
  x: ["クサ", "クシ", "クス", "クセ", "クソ", "クス"],
};

const VOWEL_INDEX: Record<string, number> = { a: 0, i: 1, u: 2, e: 3, o: 4 };
/** Longest first so dž, lj, nj win over d, l, n. */
const CONSONANTS = Object.keys(ROWS).filter(Boolean).sort((a, b) => b.length - a.length);

function toLatin(word: string): string {
  return [...word.toLowerCase()].map((ch) => CYRILLIC[ch] ?? ch).join("");
}

/** Transliterate one word. Unknown characters are dropped. */
function wordToKatakana(word: string): string {
  const s = toLatin(word);
  let out = "";
  let i = 0;
  while (i < s.length) {
    const consonant = CONSONANTS.find((c) => s.startsWith(c, i)) ?? "";
    const after = i + consonant.length;
    const vowel = s[after];
    const row = ROWS[consonant];
    if (vowel !== undefined && vowel in VOWEL_INDEX) {
      out += row[VOWEL_INDEX[vowel]];
      i = after + 1;
    } else if (consonant) {
      const atEnd = after >= s.length;
      const prevIsVowel = i > 0 && s[i - 1] in VOWEL_INDEX;
      out += (consonant === "ć" || consonant === "č") && atEnd && prevIsVowel ? "ッチ" : row[5];
      i = after;
    } else {
      i += 1; // not a letter we know (hyphen, apostrophe, digit)
    }
  }
  return out;
}

/** "Adin Mujkanović" -> "アディン　ムイカノヴィッチ" (words joined by a full-width space). */
export function bcsToKatakana(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(wordToKatakana)
    .filter(Boolean)
    .join("　");
}

/** Katakana -> hiragana for the ふりがな line (ヴ becomes ゔ). Other characters are kept. */
export function toHiragana(text: string): string {
  return [...text]
    .map((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : ch;
    })
    .join("");
}
