#!/usr/bin/env node
// writing-remove-ai-tone scan: prints file:line hits for the highest-confidence text tells.
// Read-only. No dependencies. Exit 0, or 1 with --strict when anything is found, or 2 when nothing was read.
//
// Usage: node scan.mjs [--strict] [--json] [--tests] <file or folder> [...]
// Test, fixture and seed files are skipped unless --tests is passed: fake names belong there.
// Silence one line by adding the comment "ai-tone-ignore" to it.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const TEXT_EXT = new Set([
  ".md", ".mdx", ".txt", ".html", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".json", ".yml", ".yaml", ".strings", ".po", ".astro", ".vue", ".svelte",
]);
const SKIP_DIR = new Set([
  "node_modules", ".git", "dist", "build", ".next", ".expo", ".turbo", "coverage",
  ".wrangler", "vendor", "Pods", ".output",
]);
const MAX_BYTES = 1_000_000;
const TEST_FILE = /(\.(test|spec|stories)\.[a-z]+$)|(^|[\\/])(__tests__|__mocks__|fixtures?|seeds?|e2e|tests?)([\\/]|$)/i;
const CODE_COMMENT = /^\s*(\/\/|\/\*|\*)/;

// Each rule: id, regex (global, case-insensitive unless noted), fix hint.
// Keep this list short and precise. A noisy rule teaches people to ignore the tool.
const RULES = [
  {
    id: "chatbot-residue",
    re: /\b(as an ai( language model)?|i hope this helps|great question|as of my (last|latest) (knowledge )?(update|training)|i'?d be happy to help|feel free to reach out)\b/gi, // ai-tone-ignore
    fix: "delete it; it talks to the requester, not the reader",
  },
  {
    id: "negative-parallel",
    re: /\b(it'?s|this is|that'?s|it is) not (just|only|merely|about) [^.;:!?\n]{2,60}[,;—–-]\s*(it'?s|but|it is|this is)\b|\bnot (just|only|merely) (a|an|the|about) [^.;!?\n]{2,50}\bbut (also )?/gi, // ai-tone-ignore
    fix: "state the second half as a plain claim",
  },
  {
    id: "staged-runup",
    re: /\bhere'?s (the (kicker|thing|catch|twist|secret)|why (this|it) matters|what (you need to know|makes))\b/gi, // ai-tone-ignore
    fix: "delete the run-up and keep the point",
  },
  {
    id: "signposted-ending",
    re: /(^|[.!?]\s+|[>*#]\s*)(in conclusion|to sum (it )?up|in summary|all in all)\b/gi, // ai-tone-ignore
    fix: "end on the last fact; put a summary first only if the reader needs one",
  },
  {
    id: "hedge-filler",
    re: /\bit(?:'s| is) (worth (noting|mentioning|highlighting)|important to (note|remember|understand))\b/gi, // ai-tone-ignore
    fix: "drop the lead-in and state the point",
  },
  {
    id: "teacher-voice",
    re: /\blet'?s (dive|delve|unpack|break (this|it) down|explore)\b|\bimagine a world\b|\bdive (deep )?into\b/gi, // ai-tone-ignore
    fix: "cut it; explain once, directly",
  },
  {
    id: "ai-vocabulary",
    re: /\b(delv(e|es|ed|ing)|tapestry|a testament to|pivotal (role|moment)|game[- ]chang(er|ing)|supercharg(e|es|ed|ing)|cutting[- ]edge|best[- ]in[- ]class|world[- ]class|revolutioni[sz](e|es|ed|ing)|next[- ]level|unlock (your|new|the (full )?(power|potential))|elevate (your|the)|seamless(ly)?|effortless(ly)?|ever[- ]evolving|blazing(ly)?[- ]fast|empower(s|ed|ing)?|stunning(ly)?|in today'?s (fast[- ]paced|digital) world)\b/gi, // ai-tone-ignore
    fix: "use the plain word or the concrete capability",
  },
  {
    id: "vague-attribution",
    re: /\b(experts|studies|research|many (users|people|teams)|industry (observers|leaders)|critics) (say|show|shows|suggest|suggests|agree|believe|report)\b/gi, // ai-tone-ignore
    fix: "name the source and date, or remove the claim",
  },
  {
    id: "placeholder-data",
    re: /\b(lorem ipsum|john doe|jane doe|jane smith|john smith|acme (corp|inc|co)\b)/gi, // ai-tone-ignore
    fix: "use real content or leave the slot out; never ship fake data as real",
  },
];

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2B50}\u{2B55}]\u{FE0F}?/gu;
// Symbols that are usually typographic, not emoji: check marks, crosses, stars used in ratings, arrows.
const EMOJI_ALLOW = new Set(["✓", "✔", "✗", "✘", "★", "☆", "•", "→"]);

const BOLD_BULLET = /^\s*[-*+]\s+\*\*[^*]{1,40}(:\*\*|\*\*\s*[:—–-])/;
const BOLD_RUN_MIN = 4;
const DASH = /—/g;
const DASH_PER_300 = 2; // flag a prose file above this density
const DASH_MIN = 4;

function walk(path, out, tests) {
  let st;
  try { st = statSync(path); } catch { console.error(`skip: cannot read ${path}`); return; }
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) {
      if (SKIP_DIR.has(name) || name.startsWith(".")) continue;
      walk(join(path, name), out, tests);
    }
  } else if (st.isFile() && TEXT_EXT.has(extname(path).toLowerCase()) && st.size <= MAX_BYTES && (tests || !TEST_FILE.test(path))) {
    out.push(path);
  }
}

// Blank out inline code spans and URLs so identifiers and links do not match.
function maskLine(line) {
  return line
    .replace(/`[^`]*`/g, (m) => " ".repeat(m.length))
    .replace(/https?:\/\/\S+/g, (m) => " ".repeat(m.length));
}

function scanFile(file) {
  const hits = [];
  const isMd = /\.(md|mdx|txt)$/i.test(file);
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  let inFence = false;
  let boldRun = [];
  let words = 0;
  const dashLines = [];

  const flushBold = () => {
    if (boldRun.length >= BOLD_RUN_MIN) {
      hits.push({ file, line: boldRun[0], col: 1, rule: "bold-label-bullets",
        match: `${boldRun.length} bullets in a row start with a bold label`,
        fix: "plain bullets or a short table; bold only a term people scan for" });
    }
    boldRun = [];
  };

  lines.forEach((raw, i) => {
    const n = i + 1;
    if (/^\s*(```|~~~)/.test(raw)) { inFence = !inFence; flushBold(); return; }
    if (inFence || raw.includes("ai-tone-ignore")) return;
    const line = maskLine(raw);

    const comment = !isMd && CODE_COMMENT.test(raw);
    for (const rule of RULES) {
      // A doc comment may show an example name; that is not shipped data.
      if (comment && rule.id === "placeholder-data") continue;
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line))) {
        hits.push({ file, line: n, col: m.index + 1, rule: rule.id, match: m[0].trim(), fix: rule.fix });
      }
    }

    EMOJI.lastIndex = 0;
    let e;
    while ((e = EMOJI.exec(line))) {
      if (EMOJI_ALLOW.has(e[0][0])) continue;
      hits.push({ file, line: n, col: e.index + 1, rule: "emoji", match: e[0],
        fix: "remove unless the brand uses emoji on purpose" });
    }

    if (isMd) {
      if (BOLD_BULLET.test(raw)) boldRun.push(n); else if (raw.trim() !== "") flushBold();
      if (!/^\s*\|/.test(raw)) {
        words += (line.match(/\b\w+\b/g) || []).length;
        const d = line.match(DASH);
        if (d) for (let k = 0; k < d.length; k++) dashLines.push(n);
      }
    }
  });
  flushBold();

  if (isMd && dashLines.length >= DASH_MIN && words > 0) {
    const per300 = (dashLines.length * 300) / words;
    if (per300 > DASH_PER_300) {
      hits.push({ file, line: dashLines[0], col: 1, rule: "dash-density",
        match: `${dashLines.length} em dashes in ${words} words (${per300.toFixed(1)} per 300)`,
        fix: "use commas, colons or periods; keep a dash only where it carries meaning" });
    }
  }
  return hits;
}

const isFile = (path) => { try { return statSync(path).isFile(); } catch { return false; } };

function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help") || args.length === 0) {
    console.log("usage: node scan.mjs [--strict] [--json] [--tests] <file or folder> [...]");
    console.log("Prints file:line hits for high-confidence text tells. Edits nothing.");
    console.log("Exit 0, or 1 with --strict when there are hits.");
    process.exit(0);
  }
  const strict = args.includes("--strict");
  const json = args.includes("--json");
  const tests = args.includes("--tests");
  const files = [];
  for (const a of args.filter((x) => !x.startsWith("--"))) walk(a, files, tests || isFile(a));
  // "0 hits" in 0 files would read as a pass.
  if (!files.length) {
    console.error("No text file was read. Check the path, or add --tests when it is a test folder.");
    process.exit(2);
  }

  const hits = files.flatMap((f) => scanFile(f).sort((a, b) => a.line - b.line || a.col - b.col));
  if (json) {
    console.log(JSON.stringify(hits, null, 2));
  } else {
    for (const h of hits) console.log(`${h.file}:${h.line}:${h.col}  ${h.rule}  "${h.match}"  -> ${h.fix}`);
    const byRule = {};
    for (const h of hits) byRule[h.rule] = (byRule[h.rule] || 0) + 1;
    const counts = Object.entries(byRule).map(([k, v]) => `${k} ${v}`).join(", ");
    console.log(`\n${hits.length} hit(s) in ${new Set(hits.map((h) => h.file)).size} of ${files.length} file(s)${counts ? `: ${counts}` : ""}`);
    if (hits.length) console.log("Hits are leads, not verdicts. Read each one in context before changing it.");
  }
  process.exit(strict && hits.length ? 1 : 0);
}

main();
