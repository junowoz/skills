// Each checker must find what it promises, stay quiet on good code, and never call "nothing read" a pass.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const skills = fileURLToPath(new URL("../skills/", import.meta.url));
const CHECKERS = {
  access: "design/design-make-accessible/scripts/check-access.mjs",
  contrast: "design/design-set-type-and-color/scripts/check-contrast.mjs",
  copy: "writing/writing-write-interface-copy/scripts/check-copy.mjs",
  instructions: "agents/agents-write-instructions/scripts/check-instructions.mjs",
  motion: "motion/motion-animate-ui/scripts/check-motion.mjs",
  tone: "writing/writing-remove-ai-tone/scripts/scan.mjs",
  ui: "design/design-polish-screen/scripts/ui-check.mjs",
};

function run(checker, args) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(skills, CHECKERS[checker]), ...args], { encoding: "utf8" });
  return { status, out: stdout + stderr };
}

const emptyFolder = () => mkdtempSync(join(tmpdir(), "checker-"));
function check(checker, name, content, args = []) {
  const file = join(emptyFolder(), name);
  writeFileSync(file, content);
  return run(checker, [file, ...args]);
}

for (const checker of ["access", "copy", "motion", "tone", "ui"]) {
  test(`${checker}: an empty folder or a wrong path is not a pass`, () => {
    assert.equal(run(checker, [emptyFolder()]).status, 2);
    assert.equal(run(checker, [join(emptyFolder(), "missing")]).status, 2);
  });
}

test("access: finds a tag that follows a comparison in code", () => {
  const { out } = check("access", "a.tsx", "const a = i<max && <div onClick={go}>Open</div>;");
  assert.match(out, /click-on-div/);
});
test("access: finds fields and icon buttons with no name, and a page with no language", () => {
  const { out } = check("access", "a.html", '<html><input placeholder="Email"><button><svg><path/></svg></button></html>');
  for (const rule of ["field-without-name", "button-without-name", "page-without-language"]) assert.match(out, new RegExp(rule));
});
test("access: is quiet on named controls, comments and a thin outline", () => {
  const { status, out } = check("access", "a.html", `<html lang="en"><style>a{outline: 0.125rem solid}</style><!-- <img src="a"> -->
    <label>Email <input></label><button aria-label="Close"><svg></svg></button><button>Save</button></html>`);
  assert.equal(status, 0, out);
  assert.match(out, /0 error\(s\), 0 warning/);
});

test("access: a row or a press that a keyboard can already do is not an error", () => {
  const { status, out } = check("access", "a.tsx", [
    "// An <img> in a comment is not an image",
    '<tr onClick={open}><td><a href="/x">Name</a></td></tr>;',
    "<tr tabIndex={0} onClick={open} onKeyDown={key}><td>Name</td></tr>;",
    "<span {...toggle} onClick={open}>More</span>;",
    "<td onClick={(e) => e.stopPropagation()}>x</td>;",
  ].join("\n"));
  assert.equal(status, 0, out);
  assert.match(out, /0 error\(s\), 0 warning/);
});
test("access: warns when it cannot see the control, and still refuses a row with none", () => {
  assert.match(check("access", "a.tsx", "<tr onClick={open}><td><NameCell row={r} /></td></tr>").out, /mouse-only-shortcut/);
  assert.match(check("access", "a.tsx", "<tr onClick={open}><td>Name</td></tr>").out, /click-on-div/);
});

test("copy: reads a sentence that holds a value, and attributes in braces", () => {
  const { out } = check("copy", "a.tsx", '<p>Something went wrong {code}</p>;\n<b title={"Are you sure?"}>x</b>;\n<p>{name} was successfully saved</p>');
  for (const rule of ["vague-error", "are-you-sure", "successfully"]) assert.match(out, new RegExp(rule));
});
test("copy: a button with a value is not a vague button", () => {
  assert.match(check("copy", "a.tsx", "<button>Submit {invoice}</button>").out, /0 error\(s\), 0 suggestion/);
});

test("motion: reads seconds from the Motion library and Tailwind classes", () => {
  const code = 'import { motion, useReducedMotion } from "motion/react";\n<motion.div transition={{ duration: 0.6 }} />;\n<i className="duration-700" />';
  const { out } = check("motion", "a.tsx", code);
  assert.match(out, /600 ms/);
  assert.match(out, /700 ms/);
});
test("motion: a border color is not a layout property, and options may come first", () => {
  const folder = emptyFolder();
  writeFileSync(join(folder, "a.css"), "a{transition: border-left-color 120ms}\n@media (prefers-reduced-motion: reduce){a{transition:none}}");
  const { status, out } = run("motion", ["--max-ms", "300", folder]);
  assert.equal(status, 0);
  assert.match(out, /0 error\(s\), 0 warning/);
});

test("contrast: reads hsl and names, and matches the known values", () => {
  assert.match(run("contrast", ["black", "white"]).out, /PASS 21\.00/);
  assert.match(run("contrast", ["hsl(0 0% 46.3%)", "#fff"]).out, /PASS 4\.5/);
  assert.equal(run("contrast", ["#999", "#fff"]).status, 1);
  assert.equal(run("contrast", ["tomato", "#fff"]).status, 2);
});

test("instructions: 150 lines are allowed, a role phrase is flagged", () => {
  const lines = Array.from({ length: 150 }, (_, i) => `Use the token named ${i} for this value.`);
  assert.equal(check("instructions", "a.md", lines.join("\n") + "\n").status, 0);
  assert.match(check("instructions", "a.md", "You are a world-class engineer.\n").out, /role phrase/);
});

test("tone: a file named directly is read, even in a test folder", () => {
  assert.match(check("tone", "notes.test.md", "Let's dive into the seamless setup.\n").out, /teacher-voice/);
});
