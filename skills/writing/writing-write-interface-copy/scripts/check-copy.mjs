#!/usr/bin/env node
// Finds weak interface text in components and locale files (English rules). It suggests; a person decides.
// Usage: node check-copy.mjs <folder|file> [--json]     Exit 1 when there is an error.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith("--"));
if (!target) {
  console.error("Usage: node check-copy.mjs <folder|file> [--json]");
  process.exit(2);
}

const MARKUP = new Set([".html", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const SKIP = new Set(["node_modules", "dist", "build", "coverage"]);

function* files(path) {
  if (!statSync(path).isDirectory()) return yield path;
  for (const name of readdirSync(path)) {
    if (SKIP.has(name) || name.startsWith(".")) continue;
    yield* files(join(path, name));
  }
}

const RULES = [
  ["error", "are-you-sure", /\bare you sure\b/i, "Name the action and the thing: \"Delete this project?\""],
  ["error", "vague-error", /something went wrong|an error (has )?occurred|^invalid (input|value|data)\W*$|\boops\b/i, "Say what did not happen and what to do now."],
  ["error", "vague-link", /^\s*(click here|here)\W*$/i, "Say where it goes."],
  ["warn", "vague-button", /^\s*(ok|okay|yes|no|submit)[.!]?\s*$/i, "Say what happens: a verb and the thing."],
  ["warn", "learn-more", /^\s*learn more\W*$/i, "Add about what: \"Learn more about exports\"."],
  ["warn", "successfully", /\bsuccessfully\b|^success!*$/i, "Say what changed: \"Invoice sent\"."],
  ["warn", "fake-plural", /\w\(s\)/, "Use a plural rule."],
  ["warn", "blame", /\byou (forgot|failed|must)\b/i, "Say what to do, without blame."],
];

// Text between tags, and the attributes that people read or hear.
function* markupStrings(source) {
  for (const m of source.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) yield { text: m[1], index: m.index + 1 };
  for (const m of source.matchAll(/\b(?:aria-label|placeholder|title|label|alt)=(["'])(.*?)\1/g)) yield { text: m[2], index: m.index };
  for (const m of source.matchAll(/\b(?:toast|alert|confirm|setError)[\w.]*\(\s*(["'`])(.*?)\1/g)) yield { text: m[2], index: m.index };
}

function* localeStrings(source) {
  for (const m of source.matchAll(/:\s*"((?:[^"\\]|\\.)*)"/g)) yield { text: m[1], index: m.index };
}

const findings = [];
for (const file of files(target)) {
  const ext = extname(file);
  const isLocale = ext === ".json" && /(locales?|messages|i18n|lang)[\\/]|[\\/]en([-_]\w+)?\.json$/i.test(file);
  if (!MARKUP.has(ext) && !isLocale) continue;
  const source = readFileSync(file, "utf8");
  for (const { text, index } of isLocale ? localeStrings(source) : markupStrings(source)) {
    const clean = text.replace(/\s+/g, " ").trim();
    for (const [level, rule, pattern, message] of RULES) {
      if (pattern.test(clean)) findings.push({ level, rule, file, line: source.slice(0, index).split("\n").length, text: clean.slice(0, 80), message });
    }
  }
}

if (args.includes("--json")) console.log(JSON.stringify(findings, null, 2));
else {
  for (const f of findings) console.log(`${f.level.toUpperCase().padEnd(5)} ${f.file}:${f.line} [${f.rule}] "${f.text}" ${f.message}`);
  const errors = findings.filter((f) => f.level === "error").length;
  console.log(`\n${errors} error(s), ${findings.length - errors} suggestion(s).`);
}
process.exit(findings.some((f) => f.level === "error") ? 1 : 0);
