#!/usr/bin/env node
/*
 * Lists what moves by itself on a page: which element, from where to where, and when.
 * Loads the page with an empty cache, a slow connection and a slow CPU, at each width.
 *
 *   node find-shifts.js <url-or-file> [--widths 390,1280] [--net fast-3g|slow-3g|none] [--cpu 4]
 *                       [--click "css"]... [--settle 2000] [--cookie name=value]... [--state file.json] [--video folder] [--json]
 *
 * --click presses each element in order after the page has settled, and lists what moves later
 * than the press can explain. Point it at demo data: the press is real.
 * --cookie can be repeated. A page that sends the browser to its login is an error, not a result.
 * --video saves one recording for each width, for a before and an after.
 * Needs Playwright, like run-audit.js: NODE_PATH=$PWD/node_modules node .../find-shifts.js <url>
 * Exit code: 0 nothing moved, 1 something moved, 2 usage or load error.
 */
const path = require("path");
const { addCookies, checkLanding } = require("./sign-in.js");

const NETWORKS = {
  "fast-3g": { latency: 562, downloadThroughput: (1.6e6 / 8) * 0.9, uploadThroughput: (750e3 / 8) * 0.9 },
  "slow-3g": { latency: 2000, downloadThroughput: (500e3 / 8) * 0.8, uploadThroughput: (500e3 / 8) * 0.8 },
  none: null,
};

const fail = (message) => {
  console.error(message);
  process.exit(2);
};

function loadChromium() {
  for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
    try {
      return require(name).chromium;
    } catch {}
  }
  fail("Playwright not found. Install it (npm i -D playwright) or set NODE_PATH to a node_modules that has it.");
}

const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith("--")) fail('usage: find-shifts.js <url-or-file> [--widths 390,1280] [--net fast-3g|slow-3g|none] [--cpu 4] [--click "css"] [--settle ms] [--cookie name=value]... [--state file.json] [--video folder] [--json]');
const all = (name) => args.flatMap((arg, i) => (arg === `--${name}` ? [args[i + 1]] : []));
const opt = (name, fallback) => all(name)[0] ?? fallback;
const url = /^https?:|^file:/.test(args[0]) ? args[0] : `file://${path.resolve(args[0])}`;
const widths = opt("widths", "390,1280").split(",").map(Number);
const net = opt("net", "fast-3g");
const cpu = Number(opt("cpu", "4"));
const settle = Number(opt("settle", "2000"));
const cookies = all("cookie");
const state = opt("state"); // a saved Playwright session
const video = opt("video");
if (!(net in NETWORKS)) fail(`--net must be one of ${Object.keys(NETWORKS).join(", ")}`);
if (widths.some((width) => !(width > 0))) fail("--widths must be numbers, such as 390,1280");

// Runs in the page before its own scripts.
function watch() {
  const name = (node) => {
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!el) return "(removed element)";
    const classes = [...el.classList].slice(0, 2).map((c) => `.${c}`).join("");
    const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 24);
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : classes}${text ? ` "${text}"` : ""}`;
  };
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      // The browser marks what happens within half a second of a press as an answer to it.
      if (entry.hadRecentInput) continue;
      window.__shifts.push({
        at: Math.round(entry.startTime),
        score: entry.value,
        moved: entry.sources.map(({ node, previousRect: a, currentRect: b }) => ({
          what: name(node),
          x: Math.round(b.x - a.x),
          y: Math.round(b.y - a.y),
          width: Math.round(b.width - a.width),
          height: Math.round(b.height - a.height),
        })),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
}

const notes = new Set();
async function measure(browser, width) {
  const context = await browser.newContext({
    ...(state && { storageState: state }),
    viewport: { width, height: width < 768 ? 844 : 900 },
    ...(video && { recordVideo: { dir: path.join(video, String(width)) } }),
  });
  try {
    await addCookies(context, cookies, url);
    const page = await context.newPage();
    await page.addInitScript(watch);
    const client = await context.newCDPSession(page);
    if (NETWORKS[net]) {
      await client.send("Network.enable");
      await client.send("Network.emulateNetworkConditions", { offline: false, ...NETWORKS[net] });
    }
    if (cpu > 1) await client.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    const response = await page.goto(url, { waitUntil: "load", timeout: 90000 });
    if (response && response.status() >= 400) throw new Error(`${url} answered ${response.status()}`);
    await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(settle);
    const { error, note } = await checkLanding(page, url, cookies.length > 0 || Boolean(state));
    if (error) throw new Error(error);
    if (note) notes.add(note);
    const take = (when) => page.evaluate((w) => window.__shifts.splice(0).map((s) => ({ when: w, ...s })), when);
    const shifts = await take("load");
    for (const selector of all("click")) {
      await page.locator(selector).first().click({ timeout: 10000 });
      await page.waitForTimeout(settle);
      shifts.push(...(await take(`after ${selector}`)));
    }
    return { width, shifts };
  } finally {
    await context.close();
  }
}

const change = ({ x, y, width, height }) =>
  [x && `${Math.abs(x)} px ${x > 0 ? "right" : "left"}`, y && `${Math.abs(y)} px ${y > 0 ? "down" : "up"}`, width && `width ${width > 0 ? "+" : ""}${width}`, height && `height ${height > 0 ? "+" : ""}${height}`]
    .filter(Boolean)
    .join(", ");

(async () => {
  const browser = await loadChromium().launch();
  const results = [];
  try {
    for (const width of widths) results.push(await measure(browser, width));
  } catch (error) {
    await browser.close();
    fail(error.message);
  }
  await browser.close();
  for (const note of notes) console.error(note);
  if (args.includes("--json")) console.log(JSON.stringify(results, null, 2));
  else
    for (const { width, shifts } of results) {
      console.log(`\n${width} px, network ${net}, CPU slowed ${cpu} times: ${shifts.length ? `${shifts.length} jump(s), total score ${shifts.reduce((sum, s) => sum + s.score, 0).toFixed(3)}` : "nothing moved"}`);
      for (const { when, at, score, moved } of shifts) {
        console.log(`  ${when}, ${at} ms, score ${score.toFixed(3)}`);
        for (const item of moved) console.log(`    ${item.what}: ${change(item)}`);
      }
    }
  process.exit(results.some(({ shifts }) => shifts.length) ? 1 : 0);
})();
