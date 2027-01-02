#!/usr/bin/env node
/*
 * Runs scripts/audit.js on a page at several widths with headless Chromium and
 * prints one table per width. Works on any URL (dev server, staging) or local
 * HTML file.
 *
 *   node run-audit.js <url-or-file> [--widths 1280,1024,390] [--root main]
 *                     [--wait 1500] [--cookie name=value]... [--state file.json] [--json]
 *
 * --cookie can be repeated, and counts for the whole site. A page that sends the browser to its login
 * is an error, not a result.
 *
 * Needs Playwright. If `require("playwright")` fails, run it from a project that
 * has it, with NODE_PATH pointing at that project's node_modules:
 *   NODE_PATH=$PWD/node_modules node scripts/run-audit.js http://localhost:3000
 * Exit code: 0 clean, 1 issues found, 2 usage or load error.
 */
const fs = require("fs");
const path = require("path");
const { addCookies, checkLanding } = require("./sign-in.js");

function loadChromium() {
  for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
    try {
      return require(name).chromium;
    } catch {}
  }
  console.error("Playwright not found. Install it (npm i -D playwright) or set NODE_PATH to a node_modules that has it.");
  process.exit(2);
}

const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith("--")) {
  console.error("usage: run-audit.js <url-or-file> [--widths 1280,1024,390] [--root selector] [--wait ms] [--cookie name=value]... [--state file.json] [--json]");
  process.exit(2);
}
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const target = args[0];
const url = /^https?:|^file:/.test(target) ? target : "file://" + path.resolve(target);
const widths = opt("widths", "1280,1024,390").split(",").map(Number);
const root = opt("root", null);
const wait = Number(opt("wait", "1500"));
const state = args.includes("--state") ? args[args.indexOf("--state") + 1] : null; // a saved Playwright session
const cookies = args.flatMap((arg, i) => (arg === "--cookie" ? [args[i + 1]] : []));
const asJson = args.includes("--json");
const audit = fs.readFileSync(path.join(__dirname, "audit.js"), "utf8");

(async () => {
  const chromium = loadChromium();
  const browser = await chromium.launch();
  const context = await browser.newContext(state ? { storageState: state } : {});
  const stop = (message) => {
    console.error(message);
    process.exit(2);
  };
  await addCookies(context, cookies, url).catch((error) => stop(error.message));
  const notes = new Set();
  const results = [];
  let total = 0;
  for (const width of widths) {
    const page = await context.newPage();
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    try {
      await page.goto(url, { waitUntil: "networkidle" });
    } catch (error) {
      console.error(`could not load ${url}: ${error.message}`);
      process.exit(2);
    }
    await page.waitForTimeout(wait);
    const { error, note } = await checkLanding(page, url, cookies.length > 0 || Boolean(state));
    if (error) stop(error);
    if (note) notes.add(note);
    await page.addScriptTag({ content: audit });
    const result = await page.evaluate((selector) => gridAudit(selector || undefined), root);
    if (result.error) {
      console.error(result.error);
      process.exit(2);
    }
    total += result.issues.length;
    results.push({ width, issues: result.issues, rows: result.rows, skipped: result.skipped });
    await page.close();
  }
  await browser.close();
  for (const note of notes) console.error(note);

  if (asJson) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      console.log(`\n${r.width} px: ${r.issues.length ? `${r.issues.length} issue(s)` : "clean"}`);
      if (r.issues.length) {
        console.log("| Rule | Elements | Measured |\n| --- | --- | --- |");
        for (const i of r.issues) console.log(`| ${i.rule} | ${i.elements.replace(/\|/g, "/")} | ${i.measured} |`);
      }
      if (r.skipped) console.log(`${r.skipped} controls in overlays (fixed bars, dialogs, toasts) were not measured. Use --root to measure one.`);
    }
    console.log(`\n${total ? "Not clean" : "Clean"} (${widths.join(", ")} px, ${url})`);
  }
  process.exit(total ? 1 : 0);
})();
