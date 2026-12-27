#!/usr/bin/env node
// Lint instruction files for agents (AGENTS.md, CLAUDE.md, GEMINI.md). No dependencies, no network.
// Usage: node check-instructions.mjs FILE [FILE...]
// Exit 0: nothing flagged. Exit 1: findings. Exit 2: usage or read error.
// Self-test: printf 'Never push.\nNever push. Pushes cannot be undone.\n' > /tmp/t.md
//   node check-instructions.mjs /tmp/t.md   -> line 1 only (ban, no reason), exit 1.
import { readFileSync } from 'node:fs';

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Usage: node check-instructions.mjs FILE [FILE...]');
  process.exit(2);
}

const MAX_LINES = 150;
const SOFT = /\b(think hard|think harder|be careful|very important|sacrifice grammar|take a deep breath|you are (a|an) (expert|world[- ]class|senior|experienced)|act as (a|an) (expert|senior))\b/i;
const CAPS = /\b(ALWAYS|NEVER|MUST|IMPORTANT|CRITICAL|DO NOT)\b/;
const MAP = /^\s*(?:[│├└─|`+\-*]\s*)*[\w.-]+\/\s+[-–:#]\s+\S/; // "src/  - code"
const REASON = /\b(because|so that|so |since|reason|otherwise|to avoid|which|instead|stops?|applies to)\b/i;
const SECOND_SENTENCE = /[.!?]\s+[A-Za-z]/; // a later sentence is treated as a possible reason
const BAN = /\b(never|do not|don't|must not)\b/i;

const seen = new Map(); // normalized line -> "file:line"
let findings = 0;
const report = (f, n, msg) => { findings++; console.log(`${f}:${n}: ${msg}`); };

for (const f of files) {
  let text;
  try { text = readFileSync(f, 'utf8'); } catch (e) { console.error(`cannot read ${f}: ${e.message}`); process.exit(2); }
  const lines = text.replace(/\n$/, '').split('\n');
  if (lines.length > MAX_LINES) report(f, 1, `${lines.length} lines (over ${MAX_LINES}); move procedures to skills`);
  let inCode = false;
  lines.forEach((line, i) => {
    const n = i + 1;
    if (/^\s*```/.test(line)) { inCode = !inCode; return; }
    if (inCode || !line.trim() || /^\s*#/.test(line)) return;
    const hasReason = REASON.test(line) || SECOND_SENTENCE.test(line.trim().replace(/[.!?]\s*$/, ''));
    if (SOFT.test(line)) report(f, n, 'nudge or role phrase; it changes nothing. Say what to do, or set effort');
    if (CAPS.test(line)) report(f, n, 'capital-letter emphasis; give a reason instead');
    if (MAP.test(line)) report(f, n, 'looks like a folder map; it goes stale');
    if (/^\s*\d+\.\s/.test(line)) report(f, n, 'numbered step; move procedures to a skill');
    if (BAN.test(line) && !hasReason && line.length < 200) {
      const hard = /\b(push|commit|deploy|publish|merge|delete)\b/i.test(line);
      report(f, n, hard ? 'ban without a reason; consider a deny rule or hook' : 'ban without a reason');
    }
    const key = line.trim().toLowerCase().replace(/\s+/g, ' ');
    if (key.length > 30) {
      if (seen.has(key)) report(f, n, `duplicate of ${seen.get(key)}`);
      else seen.set(key, `${f}:${n}`);
    }
  });
}
console.log(findings === 0 ? 'No findings.' : `${findings} finding(s). Review each; some are false alarms.`);
process.exit(findings === 0 ? 0 : 1);
