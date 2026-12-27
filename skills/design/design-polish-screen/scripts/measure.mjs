#!/usr/bin/env node
// measure: numbers for the checks a static scan cannot make. No dependencies, no network.
//   node measure.mjs contrast <fg> <bg>      WCAG contrast ratio of two colours (#rgb, #rrggbb)
//   node measure.mjs snippet targets         page-side code: lists interactive elements under 44 and 24 px
//   node measure.mjs snippet overflow        page-side code: reports sideways overflow at the current width
//   node measure.mjs snippet type            page-side code: counts font sizes, weights and families in use
// Give a snippet to page.evaluate (Playwright), or paste it into the browser console, at each test width.
import { pathToFileURL } from 'node:url';

export function parseHex(h) {
  let s = String(h).trim().replace(/^#/, '');
  if (s.length === 3 || s.length === 4) s = s.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)) throw new Error(`Not a hex colour: ${h}`);
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}

export function luminance([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrast(fg, bg) {
  const a = luminance(parseHex(fg)), b = luminance(parseHex(bg));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export const SNIPPETS = {
  targets: `(() => {
  const sel = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=menuitem],[role=tab],[role=checkbox],[role=switch],[onclick],[tabindex]:not([tabindex="-1"])';
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) continue; // absent, or only for screen readers
    const w = Math.round(r.width), h = Math.round(r.height);
    if (w < 44 || h < 44) out.push({ level: (w < 24 || h < 24) ? 'below 24 (fail)' : 'below 44', w, h, name: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30), el });
  }
  console.table(out.map(({ el, ...o }) => o));
  return out.length + ' targets under 44 px; ' + out.filter((o) => o.level.includes('fail')).length + ' under 24 px';
})()`,
  overflow: `(() => {
  const vw = document.documentElement.clientWidth;
  const page = document.documentElement.scrollWidth > vw;
  const onlyForReaders = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) { const r = p.getBoundingClientRect(); if (r.width <= 2 && r.height <= 2) return true; } return false; };
  const wide = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width && !onlyForReaders(el) && (r.right > vw + 1 || r.left < -1);
  }).slice(0, 15).map((el) => ({ tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 40), right: Math.round(el.getBoundingClientRect().right) }));
  console.table(wide);
  return { width: vw, pageScrollsSideways: page, elementsPastEdge: wide.length };
})()`,
  type: `(() => {
  const size = {}, weight = {}, family = {};
  for (const el of document.querySelectorAll('body *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(el);
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName) || !el.getClientRects().length || s.visibility === 'hidden') continue;
    size[s.fontSize] = (size[s.fontSize] || 0) + 1;
    weight[s.fontWeight] = (weight[s.fontWeight] || 0) + 1;
    const f = s.fontFamily.split(',')[0].trim();
    family[f] = (family[f] || 0) + 1;
  }
  return { size, weight, family };
})()`,
};

function main(argv) {
  const [cmd, a, b] = argv.slice(2);
  if (cmd === 'contrast') {
    if (!a || !b) { console.error('Usage: measure.mjs contrast <fg> <bg>'); return 2; }
    try {
      const r = contrast(a, b);
      const fmt = r.toFixed(2);
      console.log(`${fmt}:1  text 4.5 ${r >= 4.5 ? 'pass' : 'FAIL'}  large text and UI 3 ${r >= 3 ? 'pass' : 'FAIL'}`);
      return r >= 4.5 ? 0 : 1;
    } catch (e) { console.error(e.message); return 2; }
  }
  if (cmd === 'snippet' && SNIPPETS[a]) { console.log(SNIPPETS[a]); return 0; }
  console.error('Usage: measure.mjs contrast <fg> <bg> | snippet targets|overflow|type');
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv);
