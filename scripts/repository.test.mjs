// The checks of the repository must refuse what they promise to refuse.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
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

const FIX_LAYOUT = join(root, "skills/design/design-fix-layout/scripts");
const TEST_SCREEN = join(root, "skills/design/design-test-screen/scripts");
const needsBrowser = { skip: !hasBrowser && "Playwright is not installed" };
// Not spawnSync: the server of the test lives in this process and has to answer.
const node = (...args) =>
  new Promise((done) => {
    const child = spawn(process.execPath, args);
    let out = "";
    child.stdout.on("data", (data) => (out += data));
    child.stderr.on("data", (data) => (out += data));
    child.on("close", (status) => done({ status, out }));
  });
const webPage = (body) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><body style="margin:0">${body}</body></html>`;

// An app with its pages under /app and its session under /api, as most have. Each part wants its own cookie.
async function withApp(use) {
  const server = createServer((req, res) => {
    const cookies = (req.headers.cookie ?? "").split("; ");
    const signedIn = cookies.includes("session=a=b") && cookies.includes("__Host-team=one");
    if (req.url === "/api/session") return res.writeHead(signedIn ? 200 : 401).end();
    res.setHeader("content-type", "text/html");
    if (req.url === "/app/login") return res.end(webPage("<h1>Sign in</h1><input type=password aria-label=Password style='font-size:16px;height:44px'>"));
    if (req.url === "/app/inline") return res.end(webPage("<h1>Sign in</h1><input type=password aria-label=Password style='font-size:16px;height:44px'>"));
    if (req.url === "/app/old") return res.writeHead(302, { location: "/app/orders" }).end();
    res.end(webPage("<h1>Orders</h1><script>fetch('/api/session').then((r) => r.ok || location.replace('/app/login'))</script>"));
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  try {
    await use(`http://localhost:${server.address().port}`);
  } finally {
    server.close();
  }
}
const signedRuns = (url) => {
  const out = mkdtempSync(join(tmpdir(), "screen-"));
  return {
    "run-audit": [join(FIX_LAYOUT, "run-audit.js"), url, "--widths", "390", "--wait", "300"],
    "find-shifts": [join(FIX_LAYOUT, "find-shifts.js"), url, "--widths", "390", "--net", "none", "--cpu", "1", "--settle", "300"],
    scan: [join(TEST_SCREEN, "test-screen.js"), "scan", url, "--widths", "390", "--net", "none", "--wait", "300", "--out", out],
    shot: [join(TEST_SCREEN, "test-screen.js"), "shot", url, "--id", "1", "--phase", "before", "--wait", "300", "--out", out],
  };
};
const COOKIES = ["--cookie", "session=a=b", "--cookie", "__Host-team=one"];

test("--cookie signs in the whole site, and a login page is never measured as the app", needsBrowser, () =>
  withApp(async (site) => {
    for (const [name, args] of Object.entries(signedRuns(`${site}/app/orders`))) {
      const signed = await node(...args, ...COOKIES);
      assert.equal(signed.status, 0, `${name}: ${signed.out}`);
      const refused = await node(...args, "--cookie", "session=expired");
      assert.equal(refused.status, 2, `${name}: ${refused.out}`);
      assert.match(refused.out, /\/app\/login/, name);
      assert.doesNotMatch(refused.out, /session=expired/, name);
    }
    const [, audit] = Object.entries(signedRuns(`${site}/app/login`))[0];
    assert.equal((await node(...audit)).status, 0, "a login page that was asked for is measured");
    const [, moved] = Object.entries(signedRuns(`${site}/app/old`))[0];
    const landed = await node(...moved, ...COOKIES);
    assert.equal(landed.status, 0, landed.out);
    assert.match(landed.out, /\/app\/old.*\/app\/orders/);
    const [, inline] = Object.entries(signedRuns(`${site}/app/inline`))[0];
    assert.match((await node(...inline, ...COOKIES)).out, /password field/);
    const [, broken] = Object.entries(signedRuns(`${site}/app/orders`))[0];
    assert.equal((await node(...broken, "--cookie", "no-value")).status, 2);
  }));

test("the two skills sign in with the same code", () => {
  assert.equal(readFileSync(join(FIX_LAYOUT, "sign-in.js"), "utf8"), readFileSync(join(TEST_SCREEN, "sign-in.js"), "utf8"));
});

test("audit: reads an app held in a fixed shell, and still leaves overlays out", needsBrowser, async () => {
  const bar = (name) => `<div style="display:flex"><button style="height:32px">${name} one</button><button style="height:48px">${name} two</button></div>`;
  const fixed = "position:fixed;inset:0";
  const audit = async (body) => {
    const file = join(mkdtempSync(join(tmpdir(), "shell-")), "page.html");
    writeFileSync(file, webPage(body));
    const { out } = await node(join(FIX_LAYOUT, "run-audit.js"), file, "--widths", "1280", "--wait", "0");
    return out;
  };
  const toast = `<div style="position:fixed;bottom:0;right:0">${bar("Toast")}</div>`;
  const withMain = await audit(`<div style="${fixed}"><main>${bar("App")}${toast}</main></div>`);
  assert.match(withMain, /App one/);
  assert.doesNotMatch(withMain, /Toast one/);
  assert.match(withMain, /2 controls .*not measured/);
  assert.match(await audit(`<div style="${fixed}">${bar("App")}</div>${toast}`), /App one/);
  const covered = await audit(`<main>${bar("App")}</main><div style="${fixed}">${bar("Cover")}</div>`);
  assert.match(covered, /App one/);
  assert.doesNotMatch(covered, /Cover one/);
});

test("audit: names a choice whose words are cut", needsBrowser, async () => {
  const file = join(mkdtempSync(join(tmpdir(), "cut-")), "page.html");
  writeFileSync(file, webPage('<main><select style="width:60px;font-size:16px;height:44px"><option>This month</option></select> <select style="font-size:16px;height:44px"><option>Last month</option></select></main>'));
  const { out } = await node(join(FIX_LAYOUT, "run-audit.js"), file, "--widths", "390", "--wait", "0");
  assert.match(out, /"This month" does not fit/);
  assert.doesNotMatch(out, /"Last month" does not fit/);
});
