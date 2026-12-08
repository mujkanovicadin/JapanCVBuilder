/**
 * Katakana suggestions for names written in the Latin alphabet, for any nationality.
 *
 * How it works, in two steps:
 *  1. A language profile rewrites the spelling into a small phonetic alphabet
 *     (lowercase consonants and vowels, plus one-letter markers below). Each
 *     language knows its own spelling: Spanish "j" sounds like h, Indonesian "c"
 *     like ch, Vietnamese final "c" like ック, and so on.
 *  2. One shared engine turns that phonetic string into katakana.
 * Common names whose spelling is irregular (English, Vietnamese) come from a
 * small lookup table first. Bosnian/Croatian/Serbian use their own tested
 * rules in katakana.ts.
 *
 * People whose names are written in kanji (Chinese, Taiwanese, many Korean
 * names) normally use the kanji on a rirekisho, so they don't need this.
 * The result is always a suggestion; the residence card spelling wins.
 *
 * Phonetic markers (uppercase, so they never clash with input letters):
 *   A I U E O  long vowels (add ー)      C  ch sound (チャ row)
 *   S  sh sound (シャ row)               J  j / zh sound (ジャ row)
 *   T  ts sound (ツァ row)               X  ny sound (ニャ row)
 *   L  ly sound (リャ row)               N  ン   Q  ッ
 */
import { bcsToKatakana } from "./katakana";

export type NameLanguage = "en" | "vi" | "es" | "pt" | "id" | "bcs" | "other";

export const NAME_LANGUAGES: { code: NameLanguage; label: string }[] = [
  { code: "en", label: "English" },
  { code: "vi", label: "Vietnamese" },
  { code: "es", label: "Spanish" },
  { code: "pt", label: "Portuguese" },
  { code: "id", label: "Indonesian, Malay, Tagalog, Nepali, Hindi (romanized)" },
  { code: "bcs", label: "Bosnian, Croatian, Serbian" },
  { code: "other", label: "Other (read the letters as written)" },
];

/* ---------- engine: phonetic string -> katakana ---------- */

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
  h: ["ハ", "ヒ", "フ", "ヘ", "ホ", ""],
  b: ["バ", "ビ", "ブ", "ベ", "ボ", "ブ"],
  p: ["パ", "ピ", "プ", "ペ", "ポ", "プ"],
  m: ["マ", "ミ", "ム", "メ", "モ", "ム"],
  r: ["ラ", "リ", "ル", "レ", "ロ", "ル"],
  l: ["ラ", "リ", "ル", "レ", "ロ", "ル"],
  v: ["ヴァ", "ヴィ", "ヴ", "ヴェ", "ヴォ", "ヴ"],
  f: ["ファ", "フィ", "フ", "フェ", "フォ", "フ"],
  w: ["ワ", "ウィ", "ウ", "ウェ", "ウォ", "ウ"],
  y: ["ヤ", "イ", "ユ", "イェ", "ヨ", "イ"],
  C: ["チャ", "チ", "チュ", "チェ", "チョ", "チ"],
  S: ["シャ", "シ", "シュ", "シェ", "ショ", "シュ"],
  J: ["ジャ", "ジ", "ジュ", "ジェ", "ジョ", "ジ"],
  T: ["ツァ", "ツィ", "ツ", "ツェ", "ツォ", "ツ"],
  X: ["ニャ", "ニ", "ニュ", "ニェ", "ニョ", "ニ"],
  L: ["リャ", "リ", "リュ", "リェ", "リョ", "リ"],
};

const VOWELS = "aiueo";
const LONG_VOWELS = "AIUEO";
const vowelIndex = (ch: string) => {
  const short = VOWELS.indexOf(ch);
  return short >= 0 ? short : LONG_VOWELS.indexOf(ch);
};
const isVowel = (ch: string | undefined) => ch !== undefined && vowelIndex(ch) >= 0;
const isLong = (ch: string) => LONG_VOWELS.includes(ch);

/** Turn a phonetic string (see the markers above) into katakana. Unknown characters are dropped. */
export function phoneticToKatakana(s: string): string {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const next = s[i + 1];
    if (ch === "N") {
      out += "ン";
    } else if (ch === "Q") {
      if (next !== undefined && next in ROWS && !isVowel(next)) out += "ッ";
    } else if (isVowel(ch)) {
      out += ROWS[""][vowelIndex(ch)] + (isLong(ch) ? "ー" : "");
    } else if (ch in ROWS) {
      if (isVowel(next)) {
        out += ROWS[ch][vowelIndex(next!)] + (isLong(next!) ? "ー" : "");
        i++;
      } else if (ch === "m" && next !== undefined && "bpm".includes(next)) {
        out += "ン";
      } else {
        out += ROWS[ch][5];
      }
    }
  }
  return out;
}

/* ---------- spelling profiles: word -> phonetic string ---------- */

type Rule = [RegExp, string];
const apply = (s: string, rules: Rule[]) => rules.reduce((acc, [re, to]) => acc.replace(re, to), s);
/** Remove accents (é -> e), keeping the letters a profile handled before. */
const stripAccents = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");

/** Doubled consonants: nn/mm become ン + consonant, other doubles a small ッ. */
const DOUBLES: Rule[] = [
  [/nn$/g, "N"],
  [/nn/g, "Nn"],
  [/mm/g, "Nm"],
  [/([bcdfgklprstvz])\1/g, "Q$1"],
];

const SPANISH: Rule[] = [
  [/ch/g, "C"],
  [/h/g, ""], // silent h, removed before j and g turn into h
  [/ll/g, "y"],
  [/ñ/g, "X"],
  [/rr/g, "r"],
  [/qu(?=[eiéí])/g, "k"],
  [/gü/g, "gw"],
  [/g(?=[eiéí])/g, "h"],
  [/gu(?=[eiéí])/g, "g"],
  [/j/g, "h"],
  [/c(?=[eiéí])/g, "s"],
  [/c/g, "k"],
  [/z/g, "s"],
  [/x/g, "ks"],
  [/v/g, "b"],
  [/y(?![aeiouáéíóú])/g, "i"],
];

const PORTUGUESE: Rule[] = [
  [/nh/g, "X"],
  [/lh/g, "L"],
  [/ch/g, "S"],
  [/ç/g, "s"],
  [/ão/g, "aN"],
  [/ãe/g, "aiN"],
  [/õe/g, "oiN"],
  [/h/g, ""],
  [/qu(?=[eiéí])/g, "k"],
  [/g(?=[eiéí])/g, "J"],
  [/gu(?=[eiéí])/g, "g"],
  [/j/g, "J"],
  [/c(?=[eiéí])/g, "s"],
  [/c/g, "k"],
  [/ss/g, "s"],
  [/rr/g, "r"],
  [/x/g, "S"],
  [/z$/g, "s"],
  [/m$/g, "N"],
  [/y/g, "i"],
];

/** Indonesian, Malay, Tagalog and romanized Nepali/Hindi: mostly read as written. */
const PHONETIC_ASIAN: Rule[] = [
  [/sy|sh/g, "S"],
  [/ch/g, "C"],
  [/c/g, "C"],
  [/ny/g, "X"],
  [/kh/g, "k"],
  [/th/g, "t"],
  [/dh/g, "d"],
  [/bh/g, "b"],
  [/gh/g, "g"],
  [/jh|j/g, "J"],
  [/ph/g, "p"],
  [/aa/g, "A"],
  [/ee|ii/g, "I"],
  [/oo|uu/g, "U"],
  [/ng(?=[aiueo])/g, "Ng"],
  [/ng/g, "N"],
  [/q/g, "k"],
  [/x/g, "ks"],
];

const OTHER: Rule[] = [
  [/sh|sch/g, "S"],
  [/ch/g, "C"],
  [/th/g, "t"],
  [/ph/g, "f"],
  [/kh/g, "k"],
  [/ng$/g, "N"],
  [/c/g, "k"],
  [/j/g, "J"],
  [/q/g, "k"],
  [/x/g, "ks"],
];

const ENGLISH: Rule[] = [
  [/tion/g, "Son"],
  [/sion/g, "Jon"],
  [/ph/g, "f"],
  [/sh/g, "S"],
  [/tch|ch/g, "C"],
  [/th/g, "s"],
  [/wh/g, "w"],
  [/ck/g, "k"],
  [/qu/g, "kw"],
  [/dge/g, "J"],
  [/j/g, "J"],
  [/x/g, "ks"],
  [/c(?=[eiy])/g, "s"],
  [/c/g, "k"],
  [/g(?=[eiy])/g, "J"],
  [/ai|ay|ey/g, "ei"],
  [/a([^aeiou])e$/g, "ei$1"], // Kate -> keit
  [/i([^aeiou])e$/g, "ai$1"], // Mike -> maik
  [/o([^aeiou])e$/g, "O$1"], // Rose -> rOz
  [/([^aeiou])e$/g, "$1"], // silent final e
  [/ee|ea/g, "I"],
  [/oo/g, "U"],
  [/ow|ou/g, "au"],
  [/(er|or|ar)$/g, "A"],
  [/ar(?=[^aeiou])/g, "A"],
  [/([^aeiou])y$/g, "$1I"],
  [/y(?![aeiou])/g, "i"],
  [/nn$/g, "N"],
  [/nn/g, "Nn"],
  [/([bdfgklmprstvz])\1/g, "$1"],
];

const VIETNAMESE: Rule[] = [
  [/d/g, "z"], // Vietnamese d sounds like z; đ is the hard d
  [/đ/g, "d"],
  [/^gi/g, "z"],
  [/^tr|^ch/g, "C"],
  [/ch$/g, "Qk"],
  [/^ngh|^ng/g, "g"],
  [/^nh/g, "X"],
  [/anh$/g, "aiN"],
  [/inh$/g, "iN"],
  [/nh$/g, "N"],
  [/ng$/g, "N"],
  [/th/g, "t"],
  [/kh/g, "k"],
  [/ph/g, "f"],
  [/qu/g, "ku"],
  [/x/g, "s"],
  [/c$/g, "Qk"],
  [/t$/g, "Qt"],
  [/p$/g, "Qp"],
  [/c/g, "k"],
  [/y/g, "i"],
];

/** Vietnamese letters with built-in marks that differ from their base letter. */
const VI_LETTERS: Rule[] = [
  [/ư/g, "u"],
  [/ơ/g, "o"],
];

/** Common names whose usual katakana a rule can't guess. Keys are lowercase without accents. */
const ENGLISH_NAMES: Record<string, string> = {
  john: "ジョン", michael: "マイケル", david: "デイビッド", james: "ジェームズ", robert: "ロバート",
  mary: "メアリー", sarah: "サラ", emily: "エミリー", daniel: "ダニエル", thomas: "トーマス",
  christopher: "クリストファー", matthew: "マシュー", andrew: "アンドリュー", jessica: "ジェシカ",
  jennifer: "ジェニファー", william: "ウィリアム", elizabeth: "エリザベス", emma: "エマ", olivia: "オリビア",
  sophia: "ソフィア", anna: "アンナ", laura: "ローラ", kevin: "ケビン", brian: "ブライアン", ryan: "ライアン",
  jack: "ジャック", paul: "ポール", peter: "ピーター", george: "ジョージ", joseph: "ジョセフ", mark: "マーク",
  steven: "スティーブン", kate: "ケイト", lucy: "ルーシー", alex: "アレックス", alexander: "アレクサンダー",
  chris: "クリス", tom: "トム", ben: "ベン", sam: "サム", hannah: "ハンナ", rachel: "レイチェル",
  grace: "グレース", charlotte: "シャーロット", amelia: "アメリア", oliver: "オリバー", harry: "ハリー",
  smith: "スミス", johnson: "ジョンソン", williams: "ウィリアムズ", brown: "ブラウン", jones: "ジョーンズ",
  miller: "ミラー", davis: "デイビス", wilson: "ウィルソン", taylor: "テイラー", anderson: "アンダーソン",
  moore: "ムーア", martin: "マーティン", lee: "リー", white: "ホワイト", harris: "ハリス", clark: "クラーク",
  lewis: "ルイス", walker: "ウォーカー", hall: "ホール", young: "ヤング", king: "キング", wright: "ライト",
  scott: "スコット", green: "グリーン", baker: "ベイカー", adams: "アダムズ", nelson: "ネルソン", hill: "ヒル",
  campbell: "キャンベル", mitchell: "ミッチェル", roberts: "ロバーツ", turner: "ターナー",
  phillips: "フィリップス", evans: "エヴァンズ", edwards: "エドワーズ", collins: "コリンズ",
  stewart: "スチュワート", morris: "モリス", murphy: "マーフィー", cook: "クック", rogers: "ロジャース",
  kelly: "ケリー", jackson: "ジャクソン", thompson: "トンプソン", garcia: "ガルシア",
};

const VIETNAMESE_NAMES: Record<string, string> = {
  nguyen: "グエン", tran: "チャン", le: "レ", pham: "ファム", hoang: "ホアン", huynh: "フイン", phan: "ファン",
  vu: "ヴー", vo: "ヴォー", dang: "ダン", bui: "ブイ", do: "ドー", ho: "ホー", ngo: "ゴー", duong: "ズオン",
  ly: "リー", anh: "アイン", linh: "リン", minh: "ミン", hung: "フン", dung: "ズン", hoa: "ホア", lan: "ラン",
  mai: "マイ", huong: "フオン", thao: "タオ", trang: "チャン", ha: "ハー", tuan: "トゥアン", nam: "ナム",
  long: "ロン", hai: "ハイ", phuong: "フオン", quang: "クアン", thanh: "タイン", thuy: "トゥイ", hieu: "ヒエウ",
  hanh: "ハイン", huy: "フイ", khanh: "カイン", ngoc: "ゴック", van: "ヴァン", thi: "ティ", duc: "ドゥック",
  bao: "バオ", phuc: "フック", kien: "キエン", duy: "ズイ", vy: "ヴィー", nhung: "ニュン", yen: "イエン",
  trung: "チュン", toan: "トアン", son: "ソン", tam: "タム", tu: "トゥ", thang: "タン", hien: "ヒエン",
  giang: "ザン", chau: "チャウ", uyen: "ウエン", loan: "ロアン", quynh: "クイン", thu: "トゥ", hang: "ハン",
  dat: "ダット", cuong: "クオン", tien: "ティエン",
};

/** Table key: lowercase, no accents, đ as d. */
const tableKey = (word: string) => stripAccents(word.toLowerCase().replace(/đ/g, "d"));

function wordToPhonetic(word: string, lang: Exclude<NameLanguage, "bcs">): string {
  const w = word.toLowerCase();
  switch (lang) {
    case "es":
      return stripAccents(apply(w, SPANISH));
    case "pt":
      return apply(stripAccents(apply(w, PORTUGUESE)), DOUBLES);
    case "id":
      return apply(apply(stripAccents(w), PHONETIC_ASIAN), DOUBLES);
    case "vi":
      return apply(stripAccents(apply(w, VI_LETTERS)), VIETNAMESE);
    case "en":
      return apply(stripAccents(w), ENGLISH);
    case "other":
      return apply(apply(stripAccents(w), OTHER), DOUBLES);
  }
}

function wordToKatakana(word: string, lang: Exclude<NameLanguage, "bcs">): string {
  const table = lang === "en" ? ENGLISH_NAMES : lang === "vi" ? VIETNAMESE_NAMES : undefined;
  const known = table?.[tableKey(word)];
  if (known) return known;
  return word
    .split("-")
    .map((part) => phoneticToKatakana(wordToPhonetic(part, lang)))
    .filter(Boolean)
    .join("＝"); // double-barrelled names: ジャン＝ポール
}

/**
 * "Nguyễn Văn An", "vi" -> "グエン　ヴァン　アン". Words are joined with a full-width
 * space, as on the residence card.
 */
export function nameToKatakana(name: string, lang: NameLanguage): string {
  if (lang === "bcs") return bcsToKatakana(name);
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => wordToKatakana(w, lang))
    .filter(Boolean)
    .join("　");
}
