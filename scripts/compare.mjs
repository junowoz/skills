#!/usr/bin/env node
// Runs one request twice, without and with a skill, and puts both results on one page.
//   node scripts/compare.mjs run     <skill> <case>   prepare, run Claude Code twice, build the page
//   node scripts/compare.mjs prepare <skill> <case>   only make the two folders (to use another agent)
//   node scripts/compare.mjs page    <skill> <case>   only build the page from what is in the folders
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [command, skill, name] = process.argv.slice(2);
const SIDES = ["without", "with"];

function fail(message) {
  console.error(message);
  process.exit(2);
}
if (!["run", "prepare", "page"].includes(command) || !skill || !name) fail("Usage: compare.mjs run|prepare|page <skill> <case>");

const area = readdirSync(join(root, "skills")).find((a) => existsSync(join(root, "skills", a, skill)));
if (!area) fail(`There is no skill called ${skill}.`);
const skillDir = join(root, "skills", area, skill);
const caseDir = join(skillDir, "evals", name);
if (!existsSync(join(caseDir, "prompt.md"))) fail(`There is no case ${name}. Cases: ${readdirSync(join(skillDir, "evals")).join(", ")}`);
const out = join(root, "runs", skill, name);
const request = readFileSync(join(caseDir, "prompt.md"), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "").trim();

function prepare() {
  rmSync(out, { recursive: true, force: true });
  for (const side of SIDES) {
    const dir = join(out, side);
    mkdirSync(dir, { recursive: true });
    if (existsSync(join(caseDir, "files"))) cpSync(join(caseDir, "files"), dir, { recursive: true });
  }
  // The test cases stay out: they hold the expected answer.
  cpSync(skillDir, join(out, "with", ".claude", "skills", skill), {
    recursive: true,
    filter: (path) => !relative(skillDir, path).startsWith("evals"),
  });
  writeFileSync(join(out, "request.txt"), request);
}

function runAgent(side) {
  // The same request on both sides. Naming the skill on one side would test the hint, not the skill.
  // Only project settings are loaded, so skills installed for the user do not reach the "without" side.
  const args = ["-p", request, "--setting-sources", "project", "--permission-mode", "acceptEdits", "--allowedTools", "Read,Glob,Grep,Skill,Write,Edit,Bash"];
  return new Promise((resolve, reject) => {
    const child = spawn("claude", args, { cwd: join(out, side), stdio: ["ignore", "pipe", "inherit"] });
    let answer = "";
    child.stdout.on("data", (chunk) => (answer += chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      writeFileSync(join(out, side, "answer.md"), answer);
      code === 0 ? resolve() : reject(new Error(`The run "${side}" ended with code ${code}: ${answer.slice(0, 200)}`));
    });
  });
}

const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function buildPage() {
  const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith(".") && statSync(join(dir, f)).isFile()) : []);
  const files = [...new Set(SIDES.flatMap((side) => list(join(out, side))))].sort();
  const cell = (side, file) => {
    const path = join(out, side, file);
    if (!existsSync(path)) return "<p>Not produced.</p>";
    if (extname(file) === ".html") return `<iframe src="${side}/${escape(file)}" title="${side}: ${escape(file)}"></iframe>`;
    if (/\.(png|jpe?g|webp|gif)$/.test(file)) return `<img src="${side}/${escape(file)}" alt="${side}: ${escape(file)}">`;
    return `<pre>${escape(readFileSync(path, "utf8"))}</pre>`;
  };
  const graderDir = join(caseDir, "graders");
  const checks = existsSync(graderDir)
    ? readdirSync(graderDir).sort().map((f) => readFileSync(join(graderDir, f), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "").trim())
    : [];
  const rows = files.map((f) => `<h2>${escape(f)}</h2><div class="pair">${SIDES.map((s) => `<section><h3>${s}</h3>${cell(s, f)}</section>`).join("")}</div>`);
  writeFileSync(join(out, "index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${escape(skill)}: ${escape(name)}</title>
<style>body{font:16px/1.5 system-ui;margin:24px;color:#1a1a1a;background:#fff}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px}
section{min-width:0}iframe{width:100%;height:700px;border:1px solid #767676}pre{white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #767676;padding:12px}img{max-width:100%}td,th{text-align:start;padding:6px 12px 6px 0;vertical-align:top}</style>
<h1>${escape(skill)}: ${escape(name)}</h1><p>${escape(request)}</p>
<h2>What to check</h2><table><tr><th>Check</th><th>Without</th><th>With</th></tr>${checks.map((c) => `<tr><td>${escape(c)}</td><td><input type="checkbox" aria-label="without passes"></td><td><input type="checkbox" aria-label="with passes"></td></tr>`).join("")}</table>
${rows.join("\n")}</html>\n`);
  console.log(join(out, "index.html"));
}

try {
  if (command !== "page") prepare();
  if (command === "run") await Promise.all(SIDES.map(runAgent));
  if (command === "prepare") console.log(`Give the text of ${join(out, "request.txt")} to a fresh agent in each folder:\n${SIDES.map((s) => join(out, s)).join("\n")}\nThen run the "page" command.`);
  else buildPage();
} catch (error) {
  fail(error.message);
}
