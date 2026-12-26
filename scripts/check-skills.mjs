#!/usr/bin/env node
// Checks that every skill can be installed, is complete and holds nothing private.
// Usage: node scripts/check-skills.mjs
// Private words (clients, companies) stay out of this public file: put them, separated by commas,
// in the PRIVATE_TERMS environment variable, or one per line in .private-terms (ignored by git).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillsDir = join(root, "skills");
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

const folders = readdirSync(skillsDir)
  .map((area) => join(skillsDir, area))
  .filter((path) => statSync(path).isDirectory())
  .flatMap((area) => readdirSync(area).map((name) => join(area, name)))
  .filter((path) => statSync(path).isDirectory());
const names = new Set(folders.map((path) => basename(path)));
const areas = [...new Set(folders.map((path) => basename(dirname(path))))];

for (const folder of folders) {
  const name = basename(folder);
  const area = basename(dirname(folder));
  const file = join(folder, "SKILL.md");
  if (!existsSync(file)) {
    report(folder, "has no SKILL.md");
    continue;
  }
  const text = readFileSync(file, "utf8");
  const head = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "";
  if (/^name: (.+)$/m.exec(head)?.[1] !== name) report(file, "name must be the folder name");
  if (!name.startsWith(`${area}-`)) report(file, `name must start with its area, "${area}-"`);
  // Without quotes, a ": " in the text breaks the YAML and installers skip the skill in silence.
  const description = /^description: "([^"]*)"$/m.exec(head)?.[1];
  if (!description) report(file, "description must be on one line, in double quotes, with no double quotes inside");
  else if (description.length > 1024) report(file, `description has ${description.length} characters, the limit is 1024`);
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

const readme = readFileSync(join(root, "README.md"), "utf8");
for (const name of names) if (!readme.includes(`\`${name}\``)) report(join(root, "README.md"), `does not list ${name}`);

const listFile = join(root, ".private-terms");
const privateTerms = [
  ...(process.env.PRIVATE_TERMS ?? "").split(","),
  ...(existsSync(listFile) ? readFileSync(listFile, "utf8").split("\n") : []),
].map((term) => term.trim().toLowerCase()).filter(Boolean);
const SAFE_MAIL = /@([\w-]+\.)*(example(\.(com|org|net))?|acme\.com|users\.noreply\.github\.com|anthropic\.com)$/i;
const SECRETS = [
  [/\b(sk|rk)_live_\w{8,}|\bghp_\w{20,}|\bAKIA[0-9A-Z]{16}\b|-----BEGIN [A-Z ]*PRIVATE KEY/, "looks like a secret"],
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
