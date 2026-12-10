// Generates the cartoon "ID photos" for the landing page's sample people.
// Style: DiceBear "Lorelei" by Lisa Wischofsky, CC0 1.0 (no attribution needed).
// Run: node scripts/avatars.mjs [--sheet out.html]
import { createAvatar } from "@dicebear/core";
import { lorelei } from "@dicebear/collection";
import { mkdirSync, writeFileSync } from "node:fs";

const happy = ["happy01", "happy02", "happy05", "happy07", "happy09", "happy13"];
// Pale blue like a real ID-photo backdrop.
const common = { backgroundColor: ["dce7f7"], mouth: happy, beardProbability: 0, glassesProbability: 0, scale: 92, translateY: 6 };

export const PEOPLE = {
  vn: { seed: "vn-7", skinColor: ["f6d7b8"], hairColor: ["1f1a17"] },
  br: { seed: "br-3", skinColor: ["c98e62"], hairColor: ["2b1d14"] },
  np: { seed: "np-3", skinColor: ["b07a52"], hairColor: ["16120f"] },
  us: { seed: "us-7", skinColor: ["f3d2bd"], hairColor: ["a8642e"] },
};

const sheet = process.argv.indexOf("--sheet");
if (sheet > -1) {
  // Contact sheet of candidates to choose seeds from.
  let html = "<body style='margin:0;display:grid;grid-template-columns:repeat(8,120px);gap:6px;padding:6px;font:11px sans-serif'>";
  for (const [id, p] of Object.entries(PEOPLE)) {
    for (let i = 1; i <= 8; i++) {
      const svg = createAvatar(lorelei, { ...common, ...p, seed: `${id}-${i}` }).toString();
      html += `<div>${svg.replace("<svg ", "<svg width='120' height='120' ")}${id}-${i}</div>`;
    }
  }
  writeFileSync(process.argv[sheet + 1], html + "</body>");
} else {
  mkdirSync("public/avatars", { recursive: true });
  for (const [id, p] of Object.entries(PEOPLE)) {
    writeFileSync(`public/avatars/${id}.svg`, createAvatar(lorelei, { ...common, ...p }).toString());
  }
  console.log("wrote", Object.keys(PEOPLE).length, "avatars");
}
