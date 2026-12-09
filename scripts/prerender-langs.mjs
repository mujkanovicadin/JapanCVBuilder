/**
 * After `vite build`: write dist/<lang>/index.html for each translated landing
 * page, so crawlers and link previews get that language's <html lang>, title,
 * description and canonical URL before any JavaScript runs. Every page,
 * including the English root, also gets hreflang links to all the others.
 *
 * The copy comes from src/i18n/landing.ts (read through Vite's SSR loader, so
 * the TypeScript is not duplicated here).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const SITE = "https://japan-cv-builder.vercel.app";
const dist = new URL("../dist/", import.meta.url);

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { LANGS, LANDING, langPath } = await vite.ssrLoadModule("/src/i18n/landing.ts");
await vite.close();

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const url = (l) => SITE + langPath(l);

const alternates = [
  ...LANGS.map((l) => `<link rel="alternate" hreflang="${LANDING[l].htmlLang}" href="${url(l)}" />`),
  `<link rel="alternate" hreflang="x-default" href="${url("en")}" />`,
].join("\n    ");

const base = readFileSync(new URL("index.html", dist), "utf8");

/** Replace exactly one match, or fail the build: a silent miss would ship English tags. */
function swap(html, re, value, what) {
  const hits = html.match(new RegExp(re.source, re.flags + "g"));
  if (!hits || hits.length !== 1) throw new Error(`prerender-langs: expected one ${what}, found ${hits?.length ?? 0}`);
  return html.replace(re, value);
}

for (const l of LANGS) {
  const t = LANDING[l];
  let html = swap(base, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url(l)}" />\n    ${alternates}`, "canonical");
  if (l !== "en") {
    html = swap(html, /<html lang="[^"]*">/, `<html lang="${t.htmlLang}">`, "html lang");
    html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(t.title)}</title>`, "title");
    html = swap(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(t.description)}$2`, "description");
    html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, `$1${esc(t.title)}$2`, "og:title");
    html = swap(html, /(<meta property="og:description" content=")[^"]*(")/, `$1${esc(t.description)}$2`, "og:description");
    html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, `$1${url(l)}$2`, "og:url");
    // The structured data describes the English page (its FAQ is English text), so it stays there.
    html = swap(html, /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "", "JSON-LD");
    mkdirSync(new URL(`${l}/`, dist), { recursive: true });
    writeFileSync(new URL(`${l}/index.html`, dist), html);
  } else {
    writeFileSync(new URL("index.html", dist), html);
  }
}
console.log(`prerender-langs: wrote ${LANGS.length - 1} language pages and hreflang links`);
