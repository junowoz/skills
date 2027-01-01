// What the scripts share: reading the skills and the changelog.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// The order is the order of the README. A new area needs a line here.
export const AREAS = {
  design: "Design",
  motion: "Motion",
  writing: "Writing",
  product: "Product",
  code: "Code",
  mobile: "Mobile",
  "app-store": "App Store",
  agents: "Agents",
  video: "Video",
};

const folders = (path) => readdirSync(path).filter((name) => statSync(join(path, name)).isDirectory());

export function readSkills(base = root) {
  const dir = join(base, "skills");
  return folders(dir).flatMap((area) =>
    folders(join(dir, area)).map((name) => {
      const folder = join(dir, area, name);
      const file = join(folder, "SKILL.md");
      const text = existsSync(file) ? readFileSync(file, "utf8") : null;
      const head = /^---\n([\s\S]*?)\n---\n/.exec(text ?? "")?.[1] ?? "";
      const quoted = (key) => new RegExp(`^\\s*${key}: "([^"]*)"$`, "m").exec(head)?.[1];
      return { area, name, folder, file, text, head, title: /^name: (.+)$/m.exec(head)?.[1], description: quoted("description"), summary: quoted("summary") };
    }),
  );
}

// An entry is "## YYYY-MM-DD: Title", then a line "Skills: `one`, `two`" or "Skills: none".
export function readChangelog(text) {
  return text.split(/^## /m).slice(1).map((part) => {
    const [heading, ...rest] = part.split("\n");
    const [, date, title] = /^(\d{4}-\d{2}-\d{2}): (.+)$/.exec(heading) ?? [];
    const line = /^Skills: (.+)$/m.exec(rest.join("\n"))?.[1];
    return {
      heading,
      date,
      title,
      skills: line === undefined ? null : [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1]),
      anchor: heading.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replace(/ /g, "-"),
    };
  });
}
