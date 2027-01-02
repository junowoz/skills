#!/usr/bin/env node
// Finds common accessibility mistakes in source files. A pass is not proof: do the task by keyboard too.
// Usage: node check-access.mjs <folder|file> [--json]     Exit 1 on an error, 2 when nothing was checked.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith("--"));
if (!target) {
  console.error("Usage: node check-access.mjs <folder|file> [--json]");
  process.exit(2);
}
if (!existsSync(target)) {
  console.error(`Not found: ${target}`);
  process.exit(2);
}

const MARKUP = new Set([".html", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const STYLE = new Set([".css", ".scss", ".less"]);
const SKIP = new Set(["node_modules", "dist", "build", "coverage"]);

function* files(path) {
  if (!statSync(path).isDirectory()) return yield path;
  for (const name of readdirSync(path)) {
    if (SKIP.has(name) || name.startsWith(".")) continue;
    yield* files(join(path, name));
  }
}

// Reads one opening tag. Quotes and braces may hold ">", as in onClick={() => a > b}.
function* openingTags(source) {
  // Not after a word or a bracket: "i<n" and "useState<string>" are code, not tags.
  const start = /(?<![\w)\]])<([A-Za-z][\w.-]*)/g;
  for (let match; (match = start.exec(source)); ) {
    let depth = 0;
    let quote = "";
    let end = start.lastIndex;
    for (; end < source.length; end++) {
      const char = source[end];
      if (quote) {
        if (char === quote) quote = "";
      } else if (char === '"' || char === "'" || char === "`") quote = char;
      else if (char === "{") depth++;
      else if (char === "}") depth--;
      else if ((char === ">" || char === "<") && depth <= 0) break;
    }
    yield { name: match[1], attrs: source.slice(start.lastIndex, end), index: match.index, end: end + 1 };
    start.lastIndex = end;
  }
}

const has = (attrs, name) => new RegExp(`(^|\\s|:|@)${name}(\\s|=|$)`, "i").test(attrs);
const named = (attrs) => has(attrs, "aria-label") || has(attrs, "aria-labelledby") || has(attrs, "title") || attrs.includes("{...");
const CLICK = /(\bonClick\b|@click|on:click|\bonclick\b)/;

const insideLabel = (source, index) => {
  const before = source.slice(0, index).toLowerCase();
  return before.lastIndexOf("<label") > before.lastIndexOf("</label");
};
const isEmptyButton = (source, from) => {
  const close = source.indexOf("</button", from);
  const inner = close < 0 ? "text" : source.slice(from, close);
  if (/\balt=["'][^"']/.test(inner) || inner.includes("aria-label")) return false;
  return !/[\p{L}\p{N}{]/u.test(inner.replace(/<svg[\s\S]*?<\/svg>/gi, "").replace(/<[^>]*>/g, ""));
};

// A press that only keeps the event from the row around it does nothing a keyboard needs.
const stopsOnly = (attrs) => /onClick=\{\(?\s*(\w+)\s*\)?\s*=>\s*\1\.stopPropagation\(\)\s*\}/.test(attrs);
// Attributes that a spread brings, or that already make the element work by keyboard.
const keyboardReady = (attrs) => attrs.includes("{...") || (has(attrs, "tabindex") && /onkeydown|onkeyup|@keydown|on:keydown/i.test(attrs));

// A clickable row is a shortcut when a cell in it holds the real control. A component or a
// render call in a cell may hold one, which this file cannot show: that is a warning.
function row(t, source) {
  if (t.name !== "tr") return "none";
  const close = source.indexOf("</tr", t.end);
  const inner = close < 0 ? "" : source.slice(t.end, close);
  if (/<(a|button|input|select|textarea|Link)\b|<\w*(Button|Link)\b/.test(inner)) return "control";
  return /<[A-Z]|\{\s*\w+\(/.test(inner) ? "unknown" : "none";
}
const clickable = (t) => /^(div|span|li|p|td|tr|i|img|svg|section|article)$/.test(t.name) && CLICK.test(t.attrs)
  && !has(t.attrs, "role") && !stopsOnly(t.attrs) && !keyboardReady(t.attrs);
const hidden = (attrs) => /aria-hidden(=["'{]*true|\s|$)/.test(attrs);

const TAG_RULES = [
  ["error", "click-on-div", (t, source) => clickable(t) && !hidden(t.attrs) && row(t, source) === "none",
    "Not reachable by keyboard. Use <button>, or <a href> if it navigates (2.1.1)."],
  ["warn", "mouse-only-shortcut", (t, source) => clickable(t) && (hidden(t.attrs) ? row(t, source) !== "control" : row(t, source) === "unknown"),
    "Only the pointer reaches this press. Check that a link or a button does the same (2.1.1)."],
  ["warn", "role-without-keys", (t) => /^(div|span|li)$/.test(t.name) && /role=["'](button|link|tab|menuitem)["']/.test(t.attrs) && !/key(down|up)/i.test(t.attrs),
    "The role promises keys that are not here. Use the native element (2.1.1)."],
  ["error", "positive-tabindex", (t) => /tabindex=(["']|\{)\s*["']?[1-9]/i.test(t.attrs),
    "Breaks the tab order. Use 0 or -1 (2.4.3)."],
  ["error", "image-without-alt", (t) => /^(img|Image)$/.test(t.name) && !has(t.attrs, "alt") && !t.attrs.includes("{..."),
    'Add alt, or alt="" if nothing is lost without it (1.1.1).'],
  ["error", "zoom-blocked", (t) => t.name === "meta" && /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\D|$)/.test(t.attrs),
    "People need to zoom. Remove it (1.4.4)."],
  ["warn", "link-without-href", (t) => t.name === "a" && !has(t.attrs, "href") && !t.attrs.includes("{..."),
    "A link with no href gets no focus. Use <button> for an action (2.1.1)."],
  ["warn", "submit-disabled-until-valid", (t) => /disabled=\{?["']?\s*!\s*(is)?valid/i.test(t.attrs),
    "Keep it enabled and show the errors on press."],
  ["error", "page-without-language", (t) => t.name === "html" && !has(t.attrs, "lang") && !t.attrs.includes("{..."),
    'A screen reader needs the language to pronounce the text. Add lang (3.1.1).'],
  ["warn", "field-without-name", (t, source) => /^(input|select|textarea)$/.test(t.name) && !named(t.attrs) && !has(t.attrs, "id")
      && !/type=["'](hidden|submit|button|reset|image)["']/i.test(t.attrs) && !insideLabel(source, t.index),
    "No label. A placeholder goes away when people type (1.3.1, 4.1.2)."],
  ["warn", "button-without-name", (t, source) => t.name === "button" && !named(t.attrs) && !t.attrs.endsWith("/") && isEmptyButton(source, t.end),
    "Only an icon inside. Add aria-label with the action (4.1.2)."],
  ["warn", "paste-blocked", (t) => /onpaste=.*preventDefault/i.test(t.attrs),
    "Password managers need paste (3.3.8)."],
];

const findings = [];
let checked = 0;
for (const file of files(target)) {
  const ext = extname(file);
  if (!MARKUP.has(ext) && !STYLE.has(ext)) continue;
  checked++;
  // Comments are blanked, not removed, so the line numbers stay. A tag named in one is not a tag.
  const blank = (c) => c.replace(/[^\n]/g, " ");
  const source = readFileSync(file, "utf8")
    .replace(/<!--[\s\S]*?-->|\{?\/\*[\s\S]*?\*\/\}?/g, blank)
    .replace(/^[ \t]*\/\/.*$/gm, blank);
  const lineOf = (index) => source.slice(0, index).split("\n").length;
  const add = (level, rule, index, message) => findings.push({ level, rule, file, line: lineOf(index), message });

  if (MARKUP.has(ext)) {
    for (const tag of openingTags(source)) {
      for (const [level, rule, test, message] of TAG_RULES) if (test(tag, source)) add(level, rule, tag.index, message);
    }
  }
  const outline = /outline(-width)?:\s*(none\b|0(?![.\d]))|\boutline-(none|hidden)\b/.exec(source);
  if (outline && !/focus-visible/.test(source)) {
    add("error", "focus-ring-removed", outline.index, "No :focus-visible style in this file. Give the focus back (2.4.7).");
  }
}

if (args.includes("--json")) console.log(JSON.stringify(findings, null, 2));
else {
  for (const f of findings) console.log(`${f.level.toUpperCase().padEnd(5)} ${f.file}:${f.line} [${f.rule}] ${f.message}`);
  const errors = findings.filter((f) => f.level === "error").length;
  console.log(`\n${errors} error(s), ${findings.length - errors} warning(s) in ${checked} file(s). Now do the task with the keyboard.`);
}
// "0 errors" in 0 files would read as a pass.
if (!checked) {
  console.error(`No markup or style file was found in ${target}.`);
  process.exit(2);
}
process.exit(findings.some((f) => f.level === "error") ? 1 : 0);
