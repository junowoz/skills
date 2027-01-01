#!/usr/bin/env node
// Checks that every skill can be installed, is complete and holds nothing private.
// Usage: node scripts/check-skills.mjs
// Private words (clients, companies) stay out of this public file: put them, separated by commas,
// in the PRIVATE_TERMS environment variable, or one per line in .private-terms (ignored by git).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { basename, extname, join, relative } from "node:path";
import { AREAS, readChangelog, readSkills, root } from "./lib.mjs";

const TEXT = new Set([".md", ".mjs", ".js", ".ts", ".tsx", ".py", ".json", ".yaml", ".yml", ".sh", ".html", ".css", ".txt", ".toml"]);
const problems = [];
const report = (path, message) => problems.push(`${relative(root, path)}: ${message}`);

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

const skills = readSkills();
const folders = skills.map((skill) => skill.folder);
const names = new Set(skills.map((skill) => skill.name));
const areas = [...new Set(skills.map((skill) => skill.area))];
for (const area of areas) if (!AREAS[area]) report(join(root, "skills", area), "is a new area: add it to AREAS in scripts/lib.mjs");

for (const { name, area, folder, file, text, title, description, summary } of skills) {
  if (text === null) {
    report(folder, "has no SKILL.md");
    continue;
  }
  if (title !== name) report(file, "name must be the folder name");
  if (!name.startsWith(`${area}-`)) report(file, `name must start with its area, "${area}-"`);
  // Without quotes, a ": " in the text breaks the YAML and installers skip the skill in silence.
  if (!description) report(file, "description must be on one line, in double quotes, with no double quotes inside");
  else if (description.length > 1024) report(file, `description has ${description.length} characters, the limit is 1024`);
  if (!summary) report(file, "has no summary in its metadata, the line that the README shows");
  if (text.split("\n").length > 500) report(file, "over 500 lines: move detail to references/");
  if (!existsSync(join(folder, "examples"))) report(folder, "has no examples/");

  for (const path of walk(folder)) {
    if (extname(path) !== ".md" || path.includes("/evals/")) continue;
    const body = readFileSync(path, "utf8");
    for (const [, target] of body.matchAll(/(?:`|\]\()((?:references|examples|scripts|kit)\/[\w./-]+\.\w+)/g)) {
      // A path may belong to another skill that the same line names.
      const line = body.split("\n").find((l) => l.includes(target));
      const owners = [folder, ...folders.filter((f) => line.includes(basename(f)))];
      if (!owners.some((owner) => existsSync(join(owner, target)))) report(path, `points to ${target}, which does not exist`);
    }
    for (const [, mention] of body.matchAll(new RegExp(`\`((?:${areas.join("|")})-[a-z]+-[a-z-]+)\``, "g"))) {
      if (!names.has(mention)) report(path, `names the skill ${mention}, which does not exist`);
    }
  }
}

const logFile = join(root, "CHANGELOG.md");
const log = readChangelog(readFileSync(logFile, "utf8"));
for (const [i, entry] of log.entries()) {
  if (!entry.date) report(logFile, `"${entry.heading}" must look like "2027-01-31: What changed"`);
  if (!entry.skills) report(logFile, `"${entry.heading}" has no line "Skills: ..."`);
  if (i && entry.date > log[i - 1].date) report(logFile, `"${entry.heading}" is newer than the entry above it`);
}
// An old entry may name a skill that is gone. The newest one may not.
for (const name of log[0]?.skills ?? []) if (!names.has(name)) report(logFile, `the newest entry names ${name}, which does not exist`);

// A skill that changed since main needs a mention in what was added to the changelog.
const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1e8 });
const base = git("merge-base", "HEAD", "origin/main").stdout.trim();
const notes = [];
if (!base) notes.push("The changelog was not compared with main: there is no origin/main here.");
else {
  const before = readChangelog(git("show", `${base}:CHANGELOG.md`).stdout ?? "");
  const told = new Set(
    log.filter((entry) => !before.some((old) => old.heading === entry.heading && `${old.skills}` === `${entry.skills}`)).flatMap((entry) => entry.skills ?? []),
  );
  const changed = `${git("diff", "--name-only", base, "--", "skills").stdout}${git("ls-files", "--others", "--exclude-standard", "--", "skills").stdout}`.split("\n");
  const silent = new Set();
  for (const path of changed.filter((p) => p && !p.includes("/evals/"))) {
    const [, , name] = path.split("/");
    if (!names.has(name) || told.has(name)) continue;
    // The summary is only the line of the README.
    const plain = (text) => text.replace(/^  summary: .*\n/m, "");
    if (path.endsWith("/SKILL.md") && plain(git("show", `${base}:${path}`).stdout) === plain(readFileSync(join(root, path), "utf8"))) continue;
    silent.add(name);
  }
  for (const name of silent) report(logFile, `does not say what changed in ${name}`);
}

const listFile = join(root, ".private-terms");
const privateTerms = [
  ...(process.env.PRIVATE_TERMS ?? "").split(","),
  ...(existsSync(listFile) ? readFileSync(listFile, "utf8").split("\n") : []),
].map((term) => term.trim().toLowerCase()).filter(Boolean);
const SAFE_MAIL = /@([\w-]+\.)*(example(\.(com|org|net))?|acme\.com|users\.noreply\.github\.com|anthropic\.com)$/i;
const SECRETS = [
  [/\b(sk|rk)_live_\w{8,}|\bghp_\w{20,}|\bAKIA[0-9A-Z]{16}\b|-----BEGIN [A-Z ]*PRIVATE KEY/, "looks like a secret"],
  [/\b(curl|wget)\b[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b/, "pipes a download into a shell"],
  // Invisible characters can carry orders that only the agent reads. The joiner inside an emoji is fine.
  [/[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\u{E0000}-\u{E007F}]/u, "has a hidden character"],
  [/\bjunowoz\/(?!skills\b)[\w-]+/, "names another repository of the owner"],
  [/(\/Users\/|C:\\Users\\)(?!you\b|name\b|me\b)\w+/, "has a personal path"],
];
for (const path of walk(root)) {
  if (!TEXT.has(extname(path)) || basename(path) === ".private-terms") continue;
  const body = readFileSync(path, "utf8");
  for (const [mail] of body.matchAll(/\b[\w.+-]+@[\w-]+\.[a-z]{2,}\b/gi)) {
    if (!SAFE_MAIL.test(mail)) report(path, `has the email ${mail}; use one at example.com`);
  }
  for (const [pattern, message] of SECRETS) if (pattern.test(body)) report(path, message);
  // The term itself is not printed: the log of a public repository is public.
  for (const [i, term] of privateTerms.entries()) if (body.toLowerCase().includes(term)) report(path, `has private term number ${i + 1}`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s) in ${names.size} skills.`);
  process.exit(1);
}
console.log(`${names.size} skills checked, no problems.${privateTerms.length ? "" : " No list of private terms was given."}`);
for (const note of notes) console.log(note);
