#!/usr/bin/env node
// Writes what is copied from the skills and the changelog: the lists in README.md and the plugin catalog.
// Usage: node scripts/build.mjs          writes
//        node scripts/build.mjs --check  only says what is out of date
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AREAS, readChangelog, readSkills, root } from "./lib.mjs";

const skills = readSkills();
const log = readChangelog(readFileSync(join(root, "CHANGELOG.md"), "utf8"));
const areas = Object.keys(AREAS).filter((area) => skills.some((skill) => skill.area === area));

const row = ({ area, name, summary }) => {
  const last = log.find((entry) => entry.skills?.includes(name));
  return `| [\`${name}\`](skills/${area}/${name}/SKILL.md) | ${summary} | ${last ? `[${last.date}](CHANGELOG.md#${last.anchor})` : ""} |`;
};
const blocks = {
  skills: areas.map((area) => `### ${AREAS[area]}\n\n| Skill | What it does | Changed |\n|---|---|---|\n${skills.filter((skill) => skill.area === area).map(row).join("\n")}`).join("\n\n"),
  latest: log.slice(0, 3).map((entry) => `- ${entry.date}: [${entry.title}](CHANGELOG.md#${entry.anchor})`).join("\n"),
};

const readmeFile = join(root, "README.md");
let readme = readFileSync(readmeFile, "utf8");
for (const [name, body] of Object.entries(blocks)) {
  const pattern = new RegExp(`(<!-- ${name}:start[^>]*-->\\n)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!pattern.test(readme)) throw new Error(`README.md has no place for "${name}"`);
  readme = readme.replace(pattern, (_, start, end) => `${start}${body}\n${end}`);
}

// One plugin for each area, so that nobody loads video skills to fix a form.
const marketplace = {
  name: "junowoz",
  owner: { name: "junowoz" },
  description: "Skills for coding agents, one plugin for each kind of work",
  plugins: areas.map((area) => ({
    name: `junowoz-${area}`,
    description: `${AREAS[area]}: ${skills.filter((skill) => skill.area === area).map((skill) => skill.name.slice(area.length + 1).replaceAll("-", " ")).join(", ")}`,
    source: `./skills/${area}`,
    skills: ["./"],
    license: "MIT",
  })),
};

const outputs = [
  [readmeFile, readme],
  [join(root, ".claude-plugin", "marketplace.json"), `${JSON.stringify(marketplace, null, 2)}\n`],
];
const stale = outputs.filter(([file, content]) => !existsSync(file) || readFileSync(file, "utf8") !== content);
if (process.argv.includes("--check")) {
  for (const [file] of stale) console.error(`${file.slice(root.length + 1)} is out of date: run node scripts/build.mjs`);
  process.exit(stale.length ? 1 : 0);
}
for (const [file, content] of stale) writeFileSync(file, content);
console.log(stale.length ? `Wrote ${stale.map(([file]) => file.slice(root.length + 1)).join(", ")}.` : "Nothing to write.");
