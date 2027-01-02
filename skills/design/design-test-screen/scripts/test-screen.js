#!/usr/bin/env node
/*
 * Test a screen: load pages the way people really get them (many widths, a touch
 * device, a throttled 3G connection) and keep the evidence.
 *
 *   node test-screen.js scan <url> [<url> ...] [--out dir] [--widths 320,375,...]
 *                      [--net 3g|slow-3g|none] [--cpu 4] [--cookie name=value]... [--state file.json]
 *                      [--wait 800] [--settle 45000] [--allow-status 500] [--sweep] [--json]
 *   node test-screen.js shot <url> --id 03 --name plans-overflow --phase before|after
 *                      [--width 375] [--height 812] [--touch] [--net 3g] [--full]
 *                      [--selector css] [--eval "js run before the capture"] [--out dir]
 *   node test-screen.js report [--out dir] [--title "..."]
 *
 * scan   one pass per width (touch below 1024 px), then the 3G pass at phone width:
 *        a filmstrip (1 s, 3 s, settled), timings and weight. Prints one table.
 * shot   one numbered screenshot of a fix, before or after. Same flags both times.
 * report builds summary.md and pairs.html from fixes.json and the pairs on disk.
 *
 * --cookie can be repeated, and counts for the whole site. A page that sends the browser to its login
 * is an error, not a result.
 *
 * Needs Playwright (set NODE_PATH=<project>/node_modules if require fails).
 * Exit code: 0 clean, 1 issues found, 2 usage or load error.
 */
const fs = require("fs");
const path = require("path");
const { addCookies, checkLanding } = require("./sign-in.js");

const NETWORKS = {
  // Chrome DevTools presets. Throughput in bytes per second, latency in ms.
  "3g": { downloadThroughput: 180000, uploadThroughput: 84375, latency: 562.5 },
  "slow-3g": { downloadThroughput: 50000, uploadThroughput: 50000, latency: 2000 },
};
const PHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

function loadChromium() {
  for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
    try {
      return require(name).chromium;
    } catch {}
  }
  console.error("Playwright not found. Set NODE_PATH to a node_modules that has it.");
  process.exit(2);
}

const argv = process.argv.slice(2);
const command = argv.shift();
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};
const cookies = argv.flatMap((arg, i) => (arg === "--cookie" ? [argv[i + 1]] : []));
const state = argv.includes("--state") ? argv[argv.indexOf("--state") + 1] : null; // a saved Playwright session
const VALUE_FLAGS = ["out", "widths", "net", "cpu", "cookie", "state", "wait", "id", "name", "phase", "width", "height", "selector", "eval", "title", "settle", "allow-status"];
const positional = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && VALUE_FLAGS.includes(argv[i - 1].slice(2))));
const out = path.resolve(opt("out", "screen-test"));
const toUrl = (t) => (/^https?:|^file:/.test(t) ? t : "file://" + path.resolve(t));
const slug = (u) =>
  u
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "home";

async function newContext(browser, { width, height, touch, url }) {
  const context = await browser.newContext({
    ...(state && { storageState: state }),
    viewport: { width, height: height || (width < 768 ? 812 : 900) },
    deviceScaleFactor: 1,
    hasTouch: !!touch,
    isMobile: !!touch,
    userAgent: touch ? PHONE_UA : undefined,
    bypassCSP: true,
  });
  await addCookies(context, cookies, url).catch((error) => stop(error.message));
  return context;
}

function stop(message) {
  console.error(message);
  process.exit(2);
}

// Nobody asked for a test of the login: stop, and leave no pictures of it that pass for the app.
const noted = new Set();
async function checkPage(page, url) {
  const { error, note } = await checkLanding(page, url, cookies.length > 0 || Boolean(state));
  if (error) stop(error);
  if (note && !noted.has(note)) console.error(note);
  noted.add(note);
}

async function throttle(page, net, cpu) {
  const client = await page.context().newCDPSession(page);
  if (net && NETWORKS[net]) {
    await client.send("Network.enable");
    await client.send("Network.emulateNetworkConditions", { offline: false, ...NETWORKS[net] });
  }
  if (cpu && cpu > 1) await client.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  return client;
}

// Runs in the page. Everything it reports can be re-measured by hand.
function measure({ touch, width }) {
  // A phone shrinks the page to fit wide content, so innerWidth grows with the overflow: trust the configured width.
  const vw = Math.min(window.innerWidth, width);
  const doc = document.documentElement;
  const issues = [];
  const label = (el) => {
    const text = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ");
    const cls = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : cls}${text ? ` «${text.slice(0, 32)}»` : ""}`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0;
  };
  // Something a person can see and touch: not a screen-reader-only box (1 px, clipped) and not parked off the page
  // (a skip link waits above the top edge until it takes the focus).
  const onScreen = (el) => {
    if (!visible(el)) return false;
    for (let p = el; p && p !== doc; p = p.parentElement) {
      const r = p.getBoundingClientRect();
      const s = getComputedStyle(p);
      if (r.width <= 2 && r.height <= 2 && /(hidden|clip)/.test(s.overflow)) return false;
      if (/^inset\((50|100)%/.test(s.clipPath) || s.clip === "rect(0px, 0px, 0px, 0px)") return false;
    }
    // A fixed box keeps its place when the page scrolls: only the viewport counts for it.
    let fixed = false;
    for (let p = el; p && p !== doc; p = p.parentElement) if (getComputedStyle(p).position === "fixed") fixed = true;
    const r = el.getBoundingClientRect();
    return fixed ? r.bottom > 0 && r.right > 0 : r.bottom + window.scrollY > 0 && r.right + window.scrollX > 0;
  };
  const clippedByAncestor = (el) => {
    for (let p = el.parentElement; p && p !== doc; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && p.getBoundingClientRect().right <= vw + 1) return true;
    }
    return false;
  };

  if (doc.scrollWidth > vw + 1) {
    issues.push({ check: "overflow-x", what: "document", expected: `<= ${vw}`, measured: doc.scrollWidth });
    const culprits = [];
    for (const el of document.body.querySelectorAll("*")) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if ((r.right > vw + 1 || r.left < -1) && !clippedByAncestor(el)) culprits.push({ el, right: Math.round(r.right), left: Math.round(r.left) });
    }
    // Keep the innermost offenders: a wide child makes every ancestor wide too.
    const inner = culprits.filter((c) => !culprits.some((o) => o !== c && c.el.contains(o.el)));
    for (const c of inner.slice(0, 5)) {
      issues.push({ check: "overflow-x", what: label(c.el), expected: `inside 0..${vw}`, measured: `${c.left}..${c.right}` });
    }
  }

  const interactive = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=switch], [role=checkbox], [role=radio], [tabindex]:not([tabindex="-1"])')].filter(onScreen);
  if (touch) {
    // Controls that a :hover rule reveals. Rules inside "@media (hover: hover)" do not run on touch, but the control is still hidden.
    const found = new Set();
    const readRules = (rules) => {
      for (const rule of rules) {
        if (rule.selectorText?.includes(":hover") && ["display", "visibility", "opacity", "pointerEvents"].some((p) => rule.style[p])) {
          let hidden = [];
          try {
            hidden = document.querySelectorAll(rule.selectorText.replace(/:hover/g, ""));
          } catch {}
          for (const el of hidden) {
            const seen = (x) => { for (let p = x; p && p !== doc; p = p.parentElement) if (getComputedStyle(p).display === "none" || getComputedStyle(p).visibility === "hidden" || Number(getComputedStyle(p).opacity) === 0) return false; return true; };
            const control = el.matches("a[href], button, [role=button]") ? el : el.querySelector("a[href], button, [role=button]");
            if (control && !seen(control)) found.add(control);
          }
        }
        if (rule.cssRules) readRules(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        readRules(sheet.cssRules);
      } catch {} // a stylesheet from another origin cannot be read
    }
    const hoverOnly = [...found];
    const describe = (el) => (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 32);
    if (hoverOnly.length) issues.push({ check: "hover-only", what: `${hoverOnly[0].tagName.toLowerCase()} «${describe(hoverOnly[0])}»${hoverOnly.length > 1 ? ` and ${hoverOnly.length - 1} more` : ""}`, expected: "visible, or opened by a tap", measured: "hidden until :hover" });

    const small = [];
    // A small control may carry a larger hit area in an absolutely positioned ::before or ::after: count it.
    const hitArea = (el) => {
      const r = el.getBoundingClientRect();
      let w = r.width;
      let h = r.height;
      for (const pseudo of ["::before", "::after"]) {
        const s = getComputedStyle(el, pseudo);
        if (s.content === "none" || s.position !== "absolute" || s.pointerEvents === "none") continue;
        w = Math.max(w, parseFloat(s.width) || 0);
        h = Math.max(h, parseFloat(s.height) || 0);
      }
      return { w, h };
    };
    for (const el of interactive) {
      const inline = getComputedStyle(el).display === "inline" && el.tagName === "A";
      if (inline) continue; // a link inside a sentence is text, WCAG 2.5.8 exempts it
      const { w, h } = hitArea(el);
      if (w < 43.5 || h < 43.5) small.push({ el, w: Math.round(w), h: Math.round(h) });
    }
    for (const s of small.slice(0, 12)) issues.push({ check: "tap-target", what: label(s.el), expected: ">= 44 x 44", measured: `${s.w} x ${s.h}` });
    if (small.length > 12) issues.push({ check: "tap-target", what: `${small.length - 12} more`, expected: ">= 44 x 44", measured: "" });

    for (const el of document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]), select, textarea")) {
      if (!visible(el)) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 16) issues.push({ check: "input-zoom", what: label(el), expected: "font-size >= 16", measured: size });
    }
  }

  // Text cut with no way to read it: one-line boxes that hide overflow without an ellipsis.
  for (const el of document.querySelectorAll("h1, h2, h3, h4, p, a, button, span, label, li, td, th, dd, dt")) {
    if (!onScreen(el) || el.children.length > 0 || !el.textContent.trim()) continue;
    const s = getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 1 && /(hidden|clip)/.test(s.overflowX) && s.textOverflow !== "ellipsis") {
      issues.push({ check: "text-cut", what: label(el), expected: `<= ${el.clientWidth}`, measured: el.scrollWidth });
    }
  }

  const pen = document.createElement("canvas").getContext("2d");
  for (const el of document.querySelectorAll("input[placeholder]")) {
    if (!onScreen(el) || el.value) continue;
    const s = getComputedStyle(el);
    pen.font = s.font;
    const room = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    const needs = Math.ceil(pen.measureText(el.placeholder).width);
    if (needs > room + 1) issues.push({ check: "text-cut", what: `placeholder «${el.placeholder.slice(0, 32)}»`, expected: `<= ${Math.floor(room)}`, measured: needs });
  }

  // Values that are a fault of the code, not data. A whole word only, so a person called Null is reported once and dismissed.
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const el = texts.currentNode.parentElement;
    if (/^(SCRIPT|STYLE|CODE|PRE|TEXTAREA|NOSCRIPT)$/.test(el.tagName) || !visible(el)) continue;
    const raw = /(?<![\w.])(?:null|undefined|NaN|Invalid Date|\[object Object\])(?!\w)|\d\.\d{7,}/.exec(texts.currentNode.data);
    if (raw) issues.push({ check: "raw-value", what: label(el), expected: "a real value, or words for a missing one", measured: raw[0] });
  }

  for (const img of document.images) {
    if (!visible(img) || !img.complete) continue;
    if (img.naturalWidth === 0) issues.push({ check: "image-broken", what: label(img) + " " + (img.currentSrc || img.src).slice(-40), expected: "loads", measured: "0 px" });
  }

  // Fixed or sticky bars that eat the screen of a phone.
  if (vw < 768) {
    let covered = 0;
    for (const el of document.body.querySelectorAll("*")) {
      const s = getComputedStyle(el);
      if ((s.position === "fixed" || s.position === "sticky") && visible(el)) {
        const r = el.getBoundingClientRect();
        if (r.width >= vw * 0.9 && r.height < window.innerHeight * 0.9) covered += r.height;
      }
    }
    const ratio = covered / window.innerHeight;
    if (ratio > 0.35) issues.push({ check: "fixed-bars", what: "fixed + sticky bars", expected: "<= 35 % of the height", measured: Math.round(ratio * 100) + " %" });
  }

  return {
    issues,
    media: { hoverNone: matchMedia("(hover: none)").matches, coarse: matchMedia("(pointer: coarse)").matches },
    viewport: { width: vw, height: window.innerHeight, scrollWidth: doc.scrollWidth, scrollHeight: doc.scrollHeight },
  };
}

// Runs in the page, scrolled to the end: does a fixed bar cover the last content? Returns the worst case.
function measureEnd() {
  const inBar = (el) => {
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return p;
    return null;
  };
  const all = [...document.body.querySelectorAll("*")];
  const bars = all.filter((el) => {
    const r = el.getBoundingClientRect();
    return getComputedStyle(el).position === "fixed" && getComputedStyle(el).visibility !== "hidden" && r.height > 0 && r.width >= innerWidth * 0.9 && r.height < innerHeight * 0.5 && r.bottom >= innerHeight - 1;
  });
  let worst = null;
  for (const bar of bars) {
    const top = bar.getBoundingClientRect().top;
    for (const el of all) {
      if (inBar(el) || el.contains(bar)) continue;
      const s = getComputedStyle(el);
      const ink = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || /^(IMG|BUTTON|INPUT|SELECT)$/.test(el.tagName) || parseFloat(s.borderBottomWidth) > 0;
      const r = el.getBoundingClientRect();
      if (!ink || r.height === 0 || s.visibility === "hidden") continue;
      const over = Math.round(r.bottom - top);
      if (over > 1 && (!worst || over > worst.over)) worst = { over, text: (el.innerText || el.tagName).trim().replace(/\s+/g, " ").slice(0, 32) };
    }
  }
  return worst;
}

const VITALS_INIT = `
  window.__ft = { cls: 0, lcp: 0, shifts: [] };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) { window.__ft.cls += e.value; window.__ft.shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4) }); }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__ft.lcp = Math.round(e.startTime); }).observe({ type: "largest-contentful-paint", buffered: true });
  } catch {}
`;

async function settle(page, wait) {
  await page.waitForLoadState("networkidle", { timeout: Number(opt("settle", "45000")) }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await page.waitForTimeout(wait);
}

async function scan() {
  if (!positional.length) usage();
  const widths = opt("widths", "320,375,414,768,1024,1280,1440,1920").split(",").map(Number);
  const net = opt("net", "3g");
  const cpu = Number(opt("cpu", "4"));
  const wait = Number(opt("wait", "800"));
  const allowed = opt("allow-status", "").split(",").map(Number); // failures caused on purpose, to see the error state
  fs.mkdirSync(out, { recursive: true });
  const browser = await loadChromium().launch();
  const all = [];

  for (const target of positional) {
    const url = toUrl(target);
    const name = slug(url);
    const result = { url, name, widths: [], sweep: [], field: null };

    for (const width of widths) {
      const touch = width < 1024;
      const context = await newContext(browser, { width, touch, url });
      const page = await context.newPage();
      const errors = [];
      const failed = [];
      // "Failed to load resource" repeats a row of request-failed, which has the address.
      page.on("console", (m) => m.type() === "error" && !/^Failed to load resource/.test(m.text()) && errors.push(m.text().slice(0, 160)));
      page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
      // A request the page cancelled itself (a prefetch dropped on navigation, an aborted fetch) did not fail.
      page.on("requestfailed", (r) => {
        const reason = r.failure()?.errorText || "failed";
        if (reason !== "net::ERR_ABORTED") failed.push(`${reason} ${r.url().slice(0, 100)}`);
      });
      page.on("response", (r) => r.status() >= 400 && !allowed.includes(r.status()) && failed.push(`${r.status()} ${r.url().slice(0, 100)}`));
      try {
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
        await settle(page, wait);
        await checkPage(page, url);
        const m = await page.evaluate(measure, { touch, width });
        for (const e of [...new Set(errors)].slice(0, 5)) m.issues.push({ check: "console-error", what: e, expected: "none", measured: "" });
        for (const f of [...new Set(failed)].slice(0, 5)) m.issues.push({ check: "request-failed", what: f, expected: "2xx/3xx", measured: "" });
        const file = path.join(out, `${name}-${width}${touch ? "-touch" : ""}.png`);
        if (touch) {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await page.waitForTimeout(100);
          const end = await page.evaluate(measureEnd);
          if (end) m.issues.push({ check: "covered-end", what: `«${end.text}» under the bottom bar`, expected: "0 px covered at the end of the page", measured: `${end.over} px` });
          await page.evaluate(() => window.scrollTo(0, 0));
        }
        await page.screenshot({ path: file, fullPage: true });
        result.widths.push({ width, touch, ...m, screenshot: file });
      } catch (e) {
        result.widths.push({ width, touch, issues: [{ check: "load", what: String(e).slice(0, 160), expected: "page loads", measured: "" }] });
      }
      await context.close();
    }

    if (flag("sweep")) {
      // Between the named widths: resize without reloading and look only for horizontal overflow.
      const context = await newContext(browser, { width: 320, url });
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
      await settle(page, wait);
      for (let w = 320; w <= 1920; w += 20) {
        await page.setViewportSize({ width: w, height: w < 768 ? 812 : 900 });
        await page.waitForTimeout(60);
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        if (sw > w + 1) result.sweep.push({ width: w, scrollWidth: sw });
      }
      await context.close();
    }

    if (net !== "none") {
      const context = await newContext(browser, { width: 375, touch: true, url });
      const page = await context.newPage();
      await page.addInitScript(VITALS_INIT);
      await throttle(page, net, cpu);
      let bytes = 0;
      let requests = 0;
      page.on("response", async (r) => {
        requests += 1;
        const len = Number(r.headers()["content-length"] || 0);
        bytes += len || (await r.body().then((b) => b.length).catch(() => 0));
      });
      const started = Date.now();
      const film = [];
      let loadMs = 0;
      const nav = page
        .goto(url, { waitUntil: "load", timeout: 120000 })
        .catch((e) => e)
        .then(() => (loadMs = Date.now() - started));
      for (const at of [1000, 3000]) {
        await page.waitForTimeout(Math.max(0, at - (Date.now() - started)));
        const file = path.join(out, `${name}-${net}-${at / 1000}s.png`);
        await page.screenshot({ path: file }).catch(() => {});
        film.push(file);
      }
      await nav;
      await settle(page, wait);
      const settledFile = path.join(out, `${name}-${net}-settled.png`);
      await page.screenshot({ path: settledFile });
      film.push(settledFile);
      const vitals = await page.evaluate(() => window.__ft || {}).catch(() => ({}));
      const issues = [];
      if (vitals.cls > 0.1) issues.push({ check: "layout-shift", what: `CLS, largest at ${[...(vitals.shifts || [])].sort((a, b) => b.v - a.v)[0]?.t} ms`, expected: "<= 0.1", measured: +vitals.cls.toFixed(3) });
      if (vitals.lcp > 4000) issues.push({ check: "slow-paint", what: `LCP on ${net}`, expected: "<= 4000 ms", measured: vitals.lcp });
      result.field = { net, cpu, loadMs, lcp: vitals.lcp, cls: +(vitals.cls || 0).toFixed(3), requests, kilobytes: Math.round(bytes / 1024), film, issues };
      await context.close();
    }
    all.push(result);
  }
  await browser.close();
  fs.writeFileSync(path.join(out, "scan.json"), JSON.stringify(all, null, 2));

  let total = 0;
  if (flag("json")) console.log(JSON.stringify(all, null, 2));
  for (const r of all) {
    if (!flag("json")) console.log(`\n## ${r.url}\n\n| Condition | Check | Element | Expected | Measured |\n| --- | --- | --- | --- | --- |`);
    const rows = [];
    // The same finding at several widths is one defect: one row, with the widths it shows at.
    const byFinding = new Map();
    for (const w of r.widths) {
      for (const i of w.issues) {
        const key = [i.check, i.what, i.expected, i.measured].join("\u0000");
        if (!byFinding.has(key)) byFinding.set(key, { issue: i, widths: [], touch: false });
        const row = byFinding.get(key);
        row.widths.push(w.width);
        row.touch = row.touch || w.touch;
      }
    }
    for (const { issue: i, widths: at, touch } of byFinding.values()) {
      const where = at.length === r.widths.length ? "all widths" : at.join(", ") + (touch && at.every((x) => x < 1024) ? " touch" : "");
      rows.push([where, i.check, i.what, i.expected, i.measured]);
    }
    // Consecutive sweep widths that overflow are one defect: print them as a range.
    for (let i = 0; i < r.sweep.length; i++) {
      let j = i;
      while (j + 1 < r.sweep.length && r.sweep[j + 1].width - r.sweep[j].width === 20) j++;
      const widest = Math.max(...r.sweep.slice(i, j + 1).map((s) => s.scrollWidth));
      rows.push([`${r.sweep[i].width} to ${r.sweep[j].width} (sweep)`, "overflow-x", "document", "no sideways scroll", `up to ${widest}`]);
      i = j;
    }
    if (r.field) for (const i of r.field.issues) rows.push([`375 touch ${r.field.net}`, i.check, i.what, i.expected, i.measured]);
    total += rows.length;
    if (flag("json")) continue;
    for (const row of rows) console.log(`| ${row.map((c) => String(c).replace(/\|/g, "/")).join(" | ")} |`);
    if (!rows.length) console.log("| all | clean | | | |");
    if (r.field) console.log(`\n${r.field.net} at 375 px touch, CPU x${r.field.cpu}: load ${r.field.loadMs} ms, LCP ${r.field.lcp ? r.field.lcp + " ms" : "not reported"}, CLS ${r.field.cls}, ${r.field.requests} requests, ${r.field.kilobytes} KB. Filmstrip: ${r.field.film.map((f) => path.basename(f)).join(", ")}`);
    const media = r.widths.find((w) => w.touch && w.media)?.media;
    if (media && !(media.hoverNone && media.coarse)) console.log("Warning: the touch pass did not report (hover: none) and (pointer: coarse); hover rules were not exercised.");
  }
  if (!flag("json")) console.log(`\n${total} issue(s). Screenshots and scan.json in ${out}`);
  process.exit(total ? 1 : 0);
}

async function shot() {
  const target = positional[0];
  const id = opt("id", null);
  const phase = opt("phase", null);
  if (!target || !id || !["before", "after"].includes(phase)) usage();
  const name = opt("name", "fix").replace(/[^a-z0-9-]+/gi, "-");
  const width = Number(opt("width", "375"));
  const touch = flag("touch") || width < 1024;
  const net = opt("net", "none");
  const url = toUrl(target);
  const dir = path.join(out, "fixes");
  fs.mkdirSync(dir, { recursive: true });
  const browser = await loadChromium().launch();
  const context = await newContext(browser, { width, height: Number(opt("height", "0")) || undefined, touch, url });
  const page = await context.newPage();
  if (net !== "none") await throttle(page, net, Number(opt("cpu", "4")));
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
  await settle(page, Number(opt("wait", "800")));
  await checkPage(page, url);
  const script = opt("eval", null);
  if (script) {
    await page.evaluate(script);
    await page.waitForTimeout(400);
  }
  const file = path.join(dir, `${String(id).padStart(2, "0")}-${name}-${phase}.png`);
  const selector = opt("selector", null);
  if (selector) await page.locator(selector).first().screenshot({ path: file });
  else await page.screenshot({ path: file, fullPage: flag("full") });
  await browser.close();
  console.log(file);
}

function report() {
  const dir = path.join(out, "fixes");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".png")) : [];
  const notesFile = path.join(out, "fixes.json");
  const notes = fs.existsSync(notesFile) ? JSON.parse(fs.readFileSync(notesFile, "utf8")) : [];
  const ids = [...new Set(files.map((f) => f.slice(0, 2)))].sort();
  const title = opt("title", "Screen test");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const rows = [];
  const cards = [];
  const missing = [];
  for (const id of ids) {
    const before = files.find((f) => f.startsWith(id) && f.endsWith("-before.png"));
    const after = files.find((f) => f.startsWith(id) && f.endsWith("-after.png"));
    const note = notes.find((n) => String(n.id).padStart(2, "0") === id) || {};
    if (!before || !after) missing.push(`${id}: ${before ? "after" : "before"} screenshot missing`);
    if (!note.problem) missing.push(`${id}: no entry in fixes.json`);
    rows.push(`| ${id} | ${note.screen || ""} | ${note.condition || ""} | ${note.problem || ""} | ${note.fix || ""} | ${(note.files || []).join(", ")} | ${before ? `[before](fixes/${before})` : "missing"} · ${after ? `[after](fixes/${after})` : "missing"} |`);
    const data = (f) => (f ? `data:image/png;base64,${fs.readFileSync(path.join(dir, f)).toString("base64")}` : "");
    cards.push(`<section><h2>${id}. ${esc(note.screen)} <small>${esc(note.condition)}</small></h2><p><b>Problem:</b> ${esc(note.problem)}</p><p><b>Fix:</b> ${esc(note.fix)}</p>
<div class="pair"><figure>${before ? `<img src="${data(before)}" alt="before">` : "<p>missing</p>"}<figcaption>Before</figcaption></figure><figure>${after ? `<img src="${data(after)}" alt="after">` : "<p>missing</p>"}<figcaption>After</figcaption></figure></div></section>`);
  }
  const scanFile = path.join(out, "scan.json");
  const slow = (fs.existsSync(scanFile) ? JSON.parse(fs.readFileSync(scanFile, "utf8")) : []).filter((r) => r.field);
  const speed = slow.length ? `\n## Slow connection, last scan\n\n| Page | Network | Load | LCP | CLS | Weight |\n| --- | --- | --- | --- | --- | --- |\n${slow.map((r) => `| ${r.url} | ${r.field.net}, CPU x${r.field.cpu} | ${r.field.loadMs} ms | ${r.field.lcp ? r.field.lcp + " ms" : "not reported"} | ${r.field.cls} | ${r.field.kilobytes} KB |`).join("\n")}\n` : "";
  const md = `# ${title}\n\n${ids.length} fix(es).\n\n| # | Screen | Condition | Problem | Fix | Files | Screenshots |\n| --- | --- | --- | --- | --- | --- | --- |\n${rows.join("\n")}\n${speed}`;
  fs.writeFileSync(path.join(out, "summary.md"), md);
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:0;padding:24px 16px;background:#f4f5f7;color:#16181d}main{max-width:1100px;margin:auto}section{background:#fff;border-radius:12px;padding:16px;margin:0 0 16px}h1{font-size:22px}h2{font-size:16px;margin:0 0 8px}small{font-weight:400;color:#5b6170}p{margin:4px 0}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}figure{margin:0}img{max-width:100%;max-height:720px;border:1px solid #d9dce3;border-radius:8px;display:block}figcaption{font-size:13px;color:#5b6170;margin-top:4px}@media(max-width:640px){.pair{grid-template-columns:1fr}}@media(prefers-color-scheme:dark){body{background:#111318;color:#eceef2}section{background:#1b1e25}img{border-color:#2c313c}small,figcaption{color:#9aa1b0}}</style>
<main><h1>${esc(title)}</h1>${cards.join("\n")}</main>`;
  fs.writeFileSync(path.join(out, "pairs.html"), html);
  console.log(`${path.join(out, "summary.md")}\n${path.join(out, "pairs.html")}`);
  if (missing.length) {
    console.error("Incomplete:\n" + missing.join("\n"));
    process.exit(1);
  }
}

function usage() {
  console.error("usage: test-screen.js scan <url...> | shot <url> --id NN --name slug --phase before|after | report   (see the header of this file)");
  process.exit(2);
}

const commands = { scan, shot, report };
if (!commands[command]) usage();
Promise.resolve(commands[command]()).catch((e) => {
  console.error(String(e));
  process.exit(2);
});
