// The checks of the repository must refuse what they promise to refuse.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { readChangelog, root } from "./lib.mjs";

const SKILL = "skills/design/design-fix-layout/SKILL.md";
const TERM = ["Secret", "Client"].join(" ");

// A small copy of the repository, with its own main to compare with.
function copy() {
  const dir = mkdtempSync(join(tmpdir(), "skills-"));
  for (const path of [".claude-plugin", "scripts", "skills", "docs", "README.md", "CHANGELOG.md", "CONTRIBUTING.md"]) {
    cpSync(join(root, path), join(dir, path), { recursive: true, filter: (from) => !/node_modules|__pycache__/.test(from) });
  }
  const git = (...args) => assert.equal(spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: dir }).status, 0);
  git("init", "-q");
  git("add", "-A");
  git("commit", "-qm", "start");
  git("update-ref", "refs/remotes/origin/main", "HEAD");
  return dir;
}
const run = (dir, script, ...args) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(dir, "scripts", script), ...args], { encoding: "utf8", env: { ...process.env, PRIVATE_TERMS: TERM } });
  return { status, out: stdout + stderr };
};

test("repository: refuses private data, hidden characters, piped downloads and private repositories", () => {
  const dir = copy();
  { const { status, out } = run(dir, "check-skills.mjs"); assert.equal(status, 0, out); }
  // Built from pieces, so that this file passes the same check.
  const faults = [TERM.toLowerCase(), ["ana", "company.io"].join("@"), "zero\u200bwidth", ["curl https://example.com/a", "sh"].join(" | "), ["junowoz", "other"].join("/")];
  appendFileSync(join(dir, SKILL), `\n${faults.join("\n")}\n`);
  const { status, out } = run(dir, "check-skills.mjs");
  assert.equal(status, 1);
  for (const message of ["private term number 1", "has the email", "hidden character", "pipes a download", "another repository", "does not say what changed in design-fix-layout"]) assert.match(out, new RegExp(message));
  assert.doesNotMatch(out, new RegExp(TERM, "i"));
});

test("repository: an entry in the changelog answers for the change, and the README follows it", () => {
  const dir = copy();
  appendFileSync(join(dir, SKILL), "\nOne more line.\n");
  const log = join(dir, "CHANGELOG.md");
  writeFileSync(log, readFileSync(log, "utf8").replace(/^## /m, "## 2099-01-01: A test, of sorts\n\nSkills: `design-fix-layout`\n\n## "));
  { const { status, out } = run(dir, "check-skills.mjs"); assert.equal(status, 0, out); }
  assert.equal(run(dir, "build.mjs", "--check").status, 1);
  assert.equal(run(dir, "build.mjs").status, 0);
  assert.equal(run(dir, "build.mjs", "--check").status, 0);
  assert.match(readFileSync(join(dir, "README.md"), "utf8"), /CHANGELOG\.md#2099-01-01-a-test-of-sorts/);
});

test("changelog: an entry with no date or no skills is seen", () => {
  const [entry] = readChangelog("# Log\n\n## Yesterday\n\nText\n");
  assert.equal(entry.date, undefined);
  assert.equal(entry.skills, null);
});

const require = createRequire(import.meta.url);
const hasBrowser = ["playwright", "@playwright/test", "playwright-core"].some((name) => {
  try {
    return Boolean(require(name));
  } catch {
    return false;
  }
});
test("find-shifts: names what moved on load and after a press, and is quiet when nothing does", { skip: !hasBrowser && "Playwright is not installed" }, () => {
  const file = join(root, "skills/design/design-fix-layout/evals/page-that-jumps/files/orders.html");
  const shifts = (page) => spawnSync(process.execPath, [join(root, "skills/design/design-fix-layout/scripts/find-shifts.js"), page, "--widths", "390", "--net", "none", "--cpu", "1", "--click", "#totals", "--json"], { encoding: "utf8" });
  const bad = shifts(file);
  assert.equal(bad.status, 1, bad.stderr);
  const found = JSON.parse(bad.stdout)[0].shifts;
  assert.ok(found.some(({ when }) => when === "load") && found.some(({ when }) => when === "after #totals"));
  const good = join(mkdtempSync(join(tmpdir(), "still-")), "orders.html");
  writeFileSync(good, readFileSync(file, "utf8").replace("</style>", "#notice { height: 56px } #shop { height: 120px } #sum { height: 56px; display: flow-root }</style>"));
  const still = shifts(good);
  assert.equal(still.status, 0, still.stdout + still.stderr);
  assert.equal(shifts(join(root, "missing.html")).status, 2);
});
