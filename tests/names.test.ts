// Tests for the multi-language name helper (src/lib/names.ts).
// Expected values are the usual katakana spellings used in Japan.
import { nameToKatakana, phoneticToKatakana } from "../src/lib/names";

describe("phonetic engine", () => {
  it("handles long vowels, ン and ッ", () => {
    expect(phoneticToKatakana("mAkA")).toBe("マーカー");
    expect(phoneticToKatakana("muhaNmad")).toBe("ムハンマド");
    expect(phoneticToKatakana("baQk")).toBe("バック");
  });
});

describe("English", () => {
  it.each([
    ["John Smith", "ジョン　スミス"],
    ["Emily Johnson", "エミリー　ジョンソン"],
    ["Mike Parker", "マイク　パーカー"],
    ["Ken", "ケン"],
  ])("%s -> %s", (input, kana) => expect(nameToKatakana(input, "en")).toBe(kana));
});

describe("Vietnamese", () => {
  it.each([
    ["Nguyễn Văn An", "グエン　ヴァン　アン"],
    ["Trần Thị Mai", "チャン　ティ　マイ"],
    ["Phạm Đức Anh", "ファム　ドゥック　アイン"],
    ["Lê Ngọc Hân", "レ　ゴック　ハン"],
  ])("%s -> %s", (input, kana) => expect(nameToKatakana(input, "vi")).toBe(kana));
});

describe("Spanish", () => {
  it.each([
    ["José García", "ホセ　ガルシア"],
    ["Juan Hernández", "フアン　エルナンデス"],
    ["María Rodríguez", "マリア　ロドリゲス"],
    ["Carlos Sánchez", "カルロス　サンチェス"],
  ])("%s -> %s", (input, kana) => expect(nameToKatakana(input, "es")).toBe(kana));
});

describe("Portuguese", () => {
  it.each([
    ["João Silva", "ジョアン　シルヴァ"],
    ["Ana Oliveira", "アナ　オリヴェイラ"],
    ["Pedro Gonçalves", "ペドロ　ゴンサルヴェス"],
    ["Lucas Carvalho", "ルカス　カルヴァリョ"],
  ])("%s -> %s", (input, kana) => expect(nameToKatakana(input, "pt")).toBe(kana));
});

describe("Indonesian, Nepali and similar", () => {
  it.each([
    ["Budi Santoso", "ブディ　サントソ"],
    ["Siti Dewi", "シティ　デウィ"],
    ["Ram Gurung", "ラム　グルン"],
    ["Sita Sharma", "シタ　シャルマ"],
    ["Muhammad", "ムハンマド"],
  ])("%s -> %s", (input, kana) => expect(nameToKatakana(input, "id")).toBe(kana));
});

describe("other languages and Bosnian", () => {
  it("joins double-barrelled names with ＝", () => {
    // "Other" reads letters as written, so this is the literal reading, not the French one.
    expect(nameToKatakana("Jean-Paul", "other")).toBe("ジェアン＝パウル");
  });
  it("keeps the Bosnian rules", () => {
    expect(nameToKatakana("Ana Petrović", "bcs")).toBe("アナ　ペトロヴィッチ");
  });
  it("returns an empty string for empty input", () => {
    expect(nameToKatakana("   ", "en")).toBe("");
  });
});
