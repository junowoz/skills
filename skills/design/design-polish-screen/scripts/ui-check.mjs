#!/usr/bin/env node
// ui-check: a static checker for React, HTML and CSS. No dependencies, no network.
// Usage: node ui-check.mjs [paths...] [--config file.json] [--json] [--max-warnings N]
//        node ui-check.mjs --list-rules | --print-config
// Exit codes: 0 clean, 1 findings at or above "failOn", 2 usage or read error.
// Silence one line with a comment: ui-check-ignore [rule ids]  (same line or the line above).

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// ---------------------------------------------------------------- rules and defaults

export const RULES = {
  'spacing-off-scale': ['warn', 'Padding, margin or gap value that is not on the spacing scale.'],
  'font-size-off-scale': ['warn', 'Font size that is not on the type scale.'],
  'font-weight-off-scale': ['warn', 'Font weight that is not one of the allowed weights.'],
  'color-literal': ['warn', 'Hex (or rgb, hsl, oklch) colour outside a token file or token block.'],
  'radius-literal': ['warn', 'Literal border radius instead of a radius token.'],
  'shadow-literal': ['warn', 'Literal box shadow instead of a shadow token.'],
  'raw-control': ['off', 'Raw button, select or textarea where a shared component should be used.'],
  'missing-label': ['error', 'Control or image with no accessible name.'],
  'vague-copy': ['warn', 'Vague interface copy such as "Submit" or "Something went wrong".'],
  'manual-format': ['warn', 'Hand-made number, currency or date formatting (not plurals).'],
  'manual-plural': ['warn', 'Plural chosen by a ternary on the count. Use Intl.PluralRules or one message per count.'],
  'focus-outline-removed': ['error', 'Focus outline removed with no replacement ring in the same block or a sibling focus rule.'],
  'native-dialog': ['error', 'Browser alert, confirm or prompt. Use an in-app dialog or undo.'],
  'clickable-non-control': ['error', 'div or span with a click handler, no role and no key handler.'],
  'transition-all': ['error', '"transition: all" animates properties nobody chose.'],
  'reduced-motion': ['error', 'Animation with no prefers-reduced-motion handling.'],
  'fixed-width': ['error', 'Fixed width wider than a phone, or 100vw, which overflows.'],
};

export const DEFAULT_CONFIG = {
  extensions: ['.css', '.scss', '.less', '.html', '.htm', '.tsx', '.jsx', '.ts', '.js', '.mjs', '.vue', '.svelte'],
  ignore: [
    '**/node_modules/**', '**/dist/**', '**/build/**', '**/.next/**', '**/coverage/**', '**/.git/**',
    '**/*.test.*', '**/*.spec.*', '**/__tests__/**', '**/*.min.*', '**/*.d.ts',
  ],
  tokenFiles: ['**/tokens.*', '**/theme.*', '**/variables.*', '**/colors.*', '**/palette.*', '**/*.tokens.*'],
  tokenSelectors: [':root', 'html', '[data-theme', '.dark', '.light', '@theme', ':host'],
  spacing: [0, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128],
  fontSizes: [12, 14, 16, 24, 32, 40, 48],
  fontWeights: [400, 600],
  radiusLiteralsAllowed: [0, 999, 9999],
  maxFixedWidth: 320,
  rawControls: { tags: ['button', 'select', 'textarea'], allow: ['**/ui/**'] },
  vagueExact: [
    'Submit', 'OK', 'Okay', 'Click here', 'Here', 'Learn more',
    'No results', 'No data', 'No items', 'Nothing to show',
  ],
  vaguePhrases: [
    'are you sure', 'something went wrong', 'oops', 'an error occurred', 'an unexpected error',
    'please try again later', 'invalid input', 'unknown error',
  ],
  rules: {},
  failOn: 'error',
};

export function resolveConfig(user = {}) {
  const c = { ...DEFAULT_CONFIG, ...user };
  c.rawControls = { ...DEFAULT_CONFIG.rawControls, ...(user.rawControls || {}) };
  c.rules = { ...(user.rules || {}) };
  return c;
}

const severityOf = (cfg, id) => cfg.rules[id] ?? RULES[id][0];

// ---------------------------------------------------------------- small helpers

export function globToRegex(g) {
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') {
      if (g[i + 1] === '*') {
        i++;
        if (g[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*';
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else if ('.+^${}()|[]\\'.includes(c)) re += '\\' + c;
    else re += c;
  }
  return new RegExp('^' + re + '$');
}
const anyGlob = (globs, rel) => globs.some((g) => globToRegex(g).test(rel));

function walk(dir, root, out) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.name === 'node_modules' || ent.name === '.git') continue;
    if (ent.isDirectory()) walk(full, root, out);
    else if (ent.isFile()) out.push(full);
  }
}

function lineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  return (pos) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= pos) lo = mid; else hi = mid - 1;
    }
    return { line: lo + 1, col: pos - starts[lo] + 1 };
  };
}

const blank = (s) => s.replace(/[^\n]/g, ' ');

function maskCss(src, scssLike) {
  let out = '', i = 0;
  while (i < src.length) {
    if (src[i] === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end === -1 ? src.length : end + 2;
      out += blank(src.slice(i, stop)); i = stop; continue;
    }
    if (scssLike && src[i] === '/' && src[i + 1] === '/' && src[i - 1] !== ':') {
      const end = src.indexOf('\n', i);
      const stop = end === -1 ? src.length : end;
      out += blank(src.slice(i, stop)); i = stop; continue;
    }
    out += src[i++];
  }
  return out;
}

function maskJs(src) {
  let out = '', i = 0, state = null;
  const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (!state) {
      if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') { out += ' '; i++; } continue; }
      if (c === '/' && d === '*') {
        out += '  '; i += 2;
        while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { out += src[i] === '\n' ? '\n' : ' '; i++; }
        if (i < n) { out += '  '; i += 2; }
        continue;
      }
      if (c === '"' || c === "'" || c === '`') state = c;
      out += c; i++; continue;
    }
    if (c === '\\') { out += c + (d ?? ''); i += 2; continue; }
    if (c === state) state = null;
    else if (c === '\n' && state !== '`') state = null;
    out += c; i++;
  }
  return out;
}

function maskHtml(src) {
  return src.replace(/<!--[\s\S]*?-->/g, (m) => blank(m));
}

// ---------------------------------------------------------------- the scanner for one file

const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g;
const COLOR_FN = /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;

function parseNumberPx(tok) {
  const m = /^(-?\d*\.?\d+)(px|rem)?$/.exec(tok);
  if (!m || !m[2]) return null;
  return +m[1] * (m[2] === 'rem' ? 16 : 1);
}
const stripFns = (v) => {
  let prev;
  do { prev = v; v = v.replace(/(?:var|calc|clamp|min|max|env|minmax)\([^()]*\)/g, 'X'); } while (v !== prev);
  return v;
};

export function scanText(text, file, cfg, rel = file, project = null) {
  const findings = [];
  const ext = path.extname(file).toLowerCase();
  const isCssFile = ['.css', '.scss', '.less'].includes(ext);
  const isHtml = ['.html', '.htm'].includes(ext);
  const isJsx = ['.tsx', '.jsx'].includes(ext);
  const isMarkup = isHtml || isJsx || ['.vue', '.svelte'].includes(ext);
  const isTokenFile = anyGlob(cfg.tokenFiles, rel);
  const at = lineIndex(text);
  const lines = text.split('\n');

  const add = (rule, pos, message, extra = {}) => {
    const sev = severityOf(cfg, rule);
    if (sev === 'off') return;
    const { line, col } = pos.line ? pos : at(pos);
    findings.push({
      file: rel, line, col, rule, severity: sev, message,
      snippet: (lines[line - 1] || '').trim().slice(0, 120), ...extra,
    });
  };

  // ---- CSS declaration engine (also used for inline style and css-in-js)
  function analyzeCss(css, baseLine = 0, baseCol = 0) {
    const masked = maskCss(css, ext === '.scss' || ext === '.less');
    const li = lineIndex(masked);
    const posOf = (p) => { const r = li(p); return { line: r.line + baseLine, col: r.col + (r.line === 1 ? baseCol : 0) }; };
    const stack = [];
    const outlineOff = []; // frames that remove the outline
    const ringSels = new Set(); // base selectors that set a focus ring somewhere in this text
    let buf = '', bufStart = -1, paren = 0, quote = null;
    const tokenCtx = () => stack.some((f) => cfg.tokenSelectors.some((t) => f.sel.startsWith(t) || f.sel.includes(t)));
    const inMinWidth = () => stack.some((f) => /^@media[^{]*min-width/.test(f.sel));

    const handleDecl = (raw, start) => {
      const m = /^\s*(-?-?[\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(raw);
      if (!m) return;
      const prop = m[1].toLowerCase(); const value = m[2].replace(/\s*!important\s*$/i, '');
      const frame = stack[stack.length - 1];
      if (frame) frame.decls.push({ prop, value, start });
      checkDecl(prop, value, start);
    };

    const checkDecl = (prop, value, start) => {
      const pos = posOf(start);
      const exempt = isTokenFile || tokenCtx();
      const flat = stripFns(value);
      if (!prop.startsWith('--')) {
        if (/^(padding|margin)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$/.test(prop) || ['gap', 'row-gap', 'column-gap', 'grid-gap'].includes(prop)) {
          const bad = [];
          for (const t of flat.split(/\s+/)) {
            const px = parseNumberPx(t);
            if (px !== null && Math.abs(px) >= 1 && !cfg.spacing.includes(Math.abs(Math.round(px * 100) / 100))) bad.push(t);
          }
          if (bad.length && !exempt) add('spacing-off-scale', pos, `${prop}: ${bad.join(' ')} is off the spacing scale (${cfg.spacing.join(', ')}). Use a spacing token.`);
        }
        if (prop === 'font-size') {
          const px = parseNumberPx(flat.trim());
          if (px !== null && px !== 0 && !cfg.fontSizes.includes(Math.round(px * 100) / 100) && !exempt) add('font-size-off-scale', pos, `font-size ${flat.trim()} is off the type scale (${cfg.fontSizes.join(', ')}).`);
        }
        if (prop === 'font-weight') {
          const v = flat.trim().toLowerCase();
          const w = /^\d+$/.test(v) ? +v : v === 'bold' ? 700 : v === 'normal' ? 400 : null;
          if (w !== null && !cfg.fontWeights.includes(w) && !exempt) add('font-weight-off-scale', pos, `font-weight ${v} is not one of ${cfg.fontWeights.join(', ')}.`);
        }
        if (/radius$/.test(prop) && !exempt) {
          const bad = flat.split(/[\s/]+/).filter((t) => { const px = parseNumberPx(t); return px !== null && px > 0 && !cfg.radiusLiteralsAllowed.includes(px); });
          if (bad.length) add('radius-literal', pos, `${prop}: ${bad.join(' ')} is a literal. Use a radius token.`);
        }
        if (prop === 'box-shadow' && !exempt) {
          const v = value.trim().toLowerCase();
          const rest = value.replace(/var\([^()]*\)/g, '');
          if (!['none', 'inherit', 'initial', 'unset'].includes(v) && /\d/.test(rest)) add('shadow-literal', pos, 'box-shadow is a literal. Use a shadow token.');
        }
        if (/^transition(-property)?$/.test(prop) && /(^|[\s,])all(?=[\s,]|$)/.test(value)) add('transition-all', pos, '"transition: all" animates every property. Name the properties that change.');
      }
      if (!exempt && prop !== 'box-shadow' && !/^(--)?(.*shadow)/.test(prop)) {
        if (HEX.test(value) || (COLOR_FN.test(value) && !value.includes('var(') && /color|background|fill|stroke|border|outline/.test(prop))) {
          add('color-literal', pos, `Colour literal in ${prop}. Use a colour token.`);
        }
        HEX.lastIndex = 0;
      }
      HEX.lastIndex = 0;
    };

    const baseSel = (sel) => sel.replace(/:(?:focus-visible|focus-within|focus)\b/g, '').replace(/\s+/g, ' ').trim();
    const setsRing = (decls) => decls.some((d) =>
      (d.prop === 'box-shadow' && !/^(none|inherit|initial|unset)$/i.test(d.value.trim())) ||
      (d.prop === 'outline' && !/^(none|0|0px)$/i.test(d.value.trim())) ||
      (d.prop === 'outline-style' && !/^none$/i.test(d.value.trim())) || d.prop === 'outline-width' && !/^0(px)?$/.test(d.value.trim()));
    const closeBlock = (frame) => {
      const get = (p) => frame.decls.find((d) => d.prop === p);
      const off = frame.decls.find((d) => (d.prop === 'outline' && /^(none|0|0px)$/i.test(d.value.trim())) || (d.prop === 'outline-style' && /^none$/i.test(d.value.trim())));
      if (off && !setsRing(frame.decls)) outlineOff.push({ sel: frame.sel, start: off.start });
      if (/:focus/.test(frame.sel) && setsRing(frame.decls)) for (const part of frame.sel.split(',')) ringSels.add(baseSel(part));
      const hasMax = !!get('max-width');
      for (const d of frame.decls) {
        if (inMinWidth()) continue;
        if (d.prop === 'width' && /^100vw$/i.test(d.value.trim())) add('fixed-width', posOf(d.start), 'width: 100vw includes the scrollbar and scrolls sideways. Use 100%.');
        if (d.prop === 'min-width' && frame.decls.some((x) => x.prop === 'table-layout' || x.prop.startsWith('overflow'))) continue;
        if (d.prop === 'min-width' && /table|scroll|grid|board|canvas|column|(^|[\s,>])(th|td)\b/i.test(frame.sel)) continue;
        const px = ['width', 'min-width', 'flex-basis'].includes(d.prop) ? parseNumberPx(stripFns(d.value).trim()) : null;
        if (px !== null && px > cfg.maxFixedWidth) {
          if (d.prop === 'width' && hasMax) continue;
          add('fixed-width', posOf(d.start), `${d.prop}: ${d.value} is wider than ${cfg.maxFixedWidth}px and will overflow a phone. Use max-width: 100% or a fluid track.`);
        }
      }
    };

    for (let i = 0; i < masked.length; i++) {
      const c = masked[i];
      if (quote) { buf += c; if (c === quote && masked[i - 1] !== '\\') quote = null; continue; }
      if (c === '"' || c === "'") { quote = c; if (bufStart < 0) bufStart = i; buf += c; continue; }
      if (c === '(') paren++;
      if (c === ')') paren = Math.max(0, paren - 1);
      if (paren === 0 && c === '{') { stack.push({ sel: buf.trim(), decls: [] }); buf = ''; bufStart = -1; continue; }
      if (paren === 0 && c === '}') {
        if (buf.trim()) handleDecl(buf, bufStart);
        const f = stack.pop(); if (f) closeBlock(f);
        buf = ''; bufStart = -1; continue;
      }
      if (paren === 0 && c === ';') { if (buf.trim()) handleDecl(buf, bufStart); buf = ''; bufStart = -1; continue; }
      if (bufStart < 0 && !/\s/.test(c)) bufStart = i;
      buf += c;
    }
    if (buf.trim() && stack.length) handleDecl(buf, bufStart);
    for (const o of outlineOff) {
      const parts = o.sel.split(',').map(baseSel);
      if (parts.every((b) => ringSels.has(b) || ringSels.has('*'))) continue;
      // containers focused by script (tabindex -1) never show a ring on purpose
      if (/\[tabindex|dialog|modal|popover|drawer|sheet|overlay|(^|[\s.>])main\b|\bhtml\b|\bbody\b/i.test(o.sel)) continue;
      add('focus-outline-removed', posOf(o.start), `Outline removed on "${o.sel.replace(/\s+/g, ' ').slice(0, 50)}" and no focus ring replaces it. Set a ring in :focus-visible (box-shadow or outline).`);
    }
  }

  let work = text; // text after removing parts analysed elsewhere

  if (isCssFile) {
    analyzeCss(text);
    work = '';
  } else {
    work = isHtml ? maskHtml(text) : maskJs(text);
    // <style> blocks and inline style attributes in markup
    if (isMarkup) {
      work = work.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (m, css, off) => {
        const startPos = off + m.indexOf(css);
        const lc = at(startPos);
        analyzeCss(css, lc.line - 1, lc.col - 1);
        return blank(m);
      });
      const styleAttr = /\bstyle\s*=\s*"([^"{}]*)"/g;
      let m;
      const attrs = [];
      while ((m = styleAttr.exec(work))) {
        const lc = at(m.index + m[0].indexOf(m[1]));
        analyzeCss(`x{${m[1]}}`, lc.line - 1, lc.col - 1 - 2);
        attrs.push([m.index + m[0].indexOf(m[1]), m[1].length]);
      }
      for (const [o, len] of attrs) work = work.slice(0, o) + ' '.repeat(len) + work.slice(o + len);
    }
    // css-in-js tagged templates
    const tagged = /(?:styled(?:\.\w+|\([\w.]+\))(?:\.attrs\([^`]*?\))?|css|keyframes|createGlobalStyle)\s*`([^`]*)`/g;
    let t;
    while ((t = tagged.exec(work))) {
      const lc = at(t.index + t[0].indexOf('`') + 1);
      analyzeCss(t[1].replace(/\$\{[^}]*\}/g, 'X'), lc.line - 1, lc.col - 1);
    }
  }

  const scanJsLike = !isCssFile;
  if (scanJsLike) {
    // ---- hex colours anywhere in code or markup
    if (!isTokenFile) {
      HEX.lastIndex = 0;
      let h;
      while ((h = HEX.exec(work))) {
        const before = work.slice(Math.max(0, h.index - 14), h.index);
        if (/(href|to|from|url|Selector|ById|id|name|key)\s*[=(:]?\s*["'`(]?$/i.test(before) || /&$/.test(before)) continue;
        if (!/\d/.test(h[0]) && h[0].length !== 7) continue; // #add, #face: probably an anchor or id
        add('color-literal', h.index, `Colour literal ${h[0]}. Use a colour token.`);
      }
    }

    // ---- inline style objects: padding: 13, fontSize: '15px', borderRadius: 6 ...
    const prop = /\b(padding(?:Top|Right|Bottom|Left|Inline|Block)?|margin(?:Top|Right|Bottom|Left|Inline|Block)?|gap|rowGap|columnGap|fontSize|fontWeight|borderRadius|boxShadow|transition|width|minWidth|outline)\s*:\s*(?:(-?\d+(?:\.\d+)?)(?![\w.%])|(['"`])([^'"`\n]*)\3)/g;
    let p;
    while ((p = prop.exec(work))) {
      const kebab = p[1].replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
      let value = p[2] !== undefined ? (kebab === 'font-weight' ? p[2] : `${p[2]}px`) : p[4];
      const lineText = lines[at(p.index).line - 1] || '';
      if ((kebab === 'width') && /maxWidth/.test(lineText)) value = '0';
      // width in a plain data object (a canvas node, a chart) is not a style: require "style" nearby
      if ((kebab === 'width' || kebab === 'min-width') && !/style|css|sx\b/i.test(work.slice(Math.max(0, p.index - 200), p.index))) continue;
      if (kebab === 'outline' && !/^(none|0|0px)$/i.test(String(value))) continue;
      const wrapped = `x{${kebab}:${value}}`;
      const lc = at(p.index);
      analyzeCss(wrapped, lc.line - 1, lc.col - 1 - 2);
    }

    // ---- Tailwind class tokens
    const TW_SIZES = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72 };
    const TW_WEIGHT = { thin: 100, extralight: 200, light: 300, normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };
    const twSp = /(?<=^|[\s"'`:!(])(-?)(p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy])-(\d+(?:\.\d+)?|px|\[-?\d+(?:\.\d+)?px\])(?![\w[-])/g;
    let s;
    while ((s = twSp.exec(work))) {
      const raw = s[3];
      const px = raw === 'px' ? 1 : raw.startsWith('[') ? parseFloat(raw.slice(1)) : parseFloat(raw) * 4;
      if (px !== 0 && !cfg.spacing.includes(px)) add('spacing-off-scale', s.index, `${s[0]} is ${px}px, off the spacing scale.`);
    }
    const twText = /(?<=^|[\s"'`:!(])text-(xs|sm|base|lg|xl|[2-7]xl|\[\d+(?:\.\d+)?px\])(?![\w[-])/g;
    while ((s = twText.exec(work))) {
      const px = s[1].startsWith('[') ? parseFloat(s[1].slice(1)) : TW_SIZES[s[1]];
      if (!cfg.fontSizes.includes(px)) add('font-size-off-scale', s.index, `${s[0]} is ${px}px, off the type scale.`);
    }
    const twW = /(?<=^|[\s"'`:!(])font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?![\w[-])/g;
    while ((s = twW.exec(work))) {
      const w = TW_WEIGHT[s[1]];
      if (!cfg.fontWeights.includes(w)) add('font-weight-off-scale', s.index, `${s[0]} is weight ${w}, not one of ${cfg.fontWeights.join(', ')}.`);
    }
    const twRad = /(?<=^|[\s"'`:!(])rounded(?:-[a-z]{1,2})?-\[(\d+(?:\.\d+)?)px\]/g;
    while ((s = twRad.exec(work))) if (!cfg.radiusLiteralsAllowed.includes(+s[1]) && !isTokenFile) add('radius-literal', s.index, `${s[0]} is a literal radius. Use a radius token.`);
    const twShadow = /(?<=^|[\s"'`:!(])shadow-\[[^\]\s]+\]/g;
    while ((s = twShadow.exec(work))) if (!isTokenFile) add('shadow-literal', s.index, `${s[0]} is a literal shadow. Use a shadow token.`);
    const twAll = /(?<=^|[\s"'`:!(])transition-all(?![\w-])/g;
    while ((s = twAll.exec(work))) add('transition-all', s.index, 'transition-all animates every property. Use transition-colors, transition-opacity or transition-transform.');
    const twOut = /(?<=^|[\s"'`:!(])(?:focus(?:-visible)?:)?outline-none(?![\w-])/g;
    while ((s = twOut.exec(work))) {
      const a = work.lastIndexOf('\n', s.index) + 1;
      const q = Math.max(work.lastIndexOf('"', s.index), work.lastIndexOf("'", s.index), work.lastIndexOf('`', s.index));
      const e = work.indexOf('\n', s.index);
      const seg = work.slice(Math.max(a, q), e === -1 ? work.length : e);
      if (/(?:focus(?:-visible)?:)(?:ring|shadow|outline-(?!none)|border)/.test(seg) || /(^|\s)ring-/.test(seg)) continue;
      add('focus-outline-removed', s.index, `${s[0]} removes the focus outline and no focus ring is set in the same class list. Add focus-visible:ring-2 or similar.`);
    }
    const twW2 = /(?<=^|[\s"'`])(min-w|w)-(\[(\d+(?:\.\d+)?)px\]|(\d+(?:\.\d+)?))(?![\w[-])/g;
    while ((s = twW2.exec(work))) {
      const px = s[3] !== undefined ? +s[3] : +s[4] * 4;
      if (px <= cfg.maxFixedWidth) continue;
      const a = work.lastIndexOf('\n', s.index) + 1;
      const q = Math.max(work.lastIndexOf('"', s.index), work.lastIndexOf("'", s.index), work.lastIndexOf('`', s.index));
      const seg = work.slice(Math.max(a, q), work.indexOf('\n', s.index) === -1 ? work.length : work.indexOf('\n', s.index));
      if (s[1] === 'w' && /max-w-/.test(seg)) continue;
      add('fixed-width', s.index, `${s[0]} is ${px}px wide and will overflow a phone. Add max-w-full or use a fluid width.`);
    }
    const vw = /(?<=^|[\s"'`])w-screen(?![\w-])/g;
    while ((s = vw.exec(work))) add('fixed-width', s.index, 'w-screen is 100vw and scrolls sideways when a scrollbar shows. Use w-full.');

    // ---- manual formatting
    const manual = [
      [/\.toFixed\(/g, 'Number formatted by hand with toFixed. Use Intl.NumberFormat.'],
      [/\.get(?:Month|FullYear|Date|Hours|Minutes|Day)\(\)/g, 'Date built from parts. Use Intl.DateTimeFormat.'],
      [/\.toLocale(?:Date|Time)?String\(\s*\)/g, 'toLocale...String() with no locale depends on the machine. Pass a locale and options, or use Intl.'],
      [/\\B\(\?=\(\\d\{3\}\)/g, 'Thousands separator regex. Use Intl.NumberFormat.'],
      [/`(?:R\$|US\$|€|£|\$)\s?\$\{/g, 'Currency symbol glued to a number. Use Intl.NumberFormat with style: "currency".'],
      [/(['"])(?:R\$|US\$|€|£|\$)\s?\1\s*\+/g, 'Currency symbol glued to a number. Use Intl.NumberFormat with style: "currency".'],
    ];
    const lineAt = (i) => lines[at(i).line - 1] || '';
    const SVG_CTX = /toFixed\([^)]*\)\}\s*[, ]\s*\$\{|[MLHVCSQTAZmlhvcsqtaz]\s*\$\{|\bviewBox\b|\bpoints\b|\bpath\b|(?:^|\s)d\s*=|\bd:\s*[`'"]|\b(?:cx|cy|x1|x2|y1|y2|strokeDasharray|transform)\b/;
    const MACHINE_DATE = /padStart|padEnd|toISOString|slice\(\s*0\s*,\s*10\s*\)|['"`]T['"`]|\$\{[^}]*\}-\$\{|['"`]-['"`]\s*\)?\s*$|join\(\s*['"`]-['"`]\s*\)/;
    for (const [re, msg] of manual) {
      let mm;
      while ((mm = re.exec(work))) {
        const ln = lineAt(mm.index);
        if (/toFixed/.test(msg) && (SVG_CTX.test(ln) || /(?:Number|parseFloat)\([^)]*\.toFixed\(/.test(ln))) continue;
        if (/Date built/.test(msg) && MACHINE_DATE.test(ln)) continue;
        add('manual-format', mm.index, msg);
      }
    }
    const plural = /[!=]==?\s*1\s*\?\s*(['"`])([^'"`\n]*)\1\s*:\s*(['"`])([^'"`\n]*)\3/g;
    let pm;
    while ((pm = plural.exec(work))) {
      const a = pm[2], b = pm[4];
      if ((a === '' || a === 's') && (b === '' || b === 's') && a !== b || (a && b && (b.startsWith(a) || a.startsWith(b)) && a !== b)) {
        add('manual-plural', pm.index, 'Plural chosen by hand. Use Intl.PluralRules or one message per count.');
      }
    }

    // ---- native dialogs
    const dlg = /(?<![\w.$])(?<!function\s)(?:(?:window|globalThis)\.)?(alert|confirm|prompt)\s*\(/g;
    let dm;
    while ((dm = dlg.exec(work))) {
      const ln = lineAt(dm.index);
      if (/^\s*(?:async\s+)?(?:alert|confirm|prompt)\s*\([^)]*\)\s*(?::\s*[\w<>[\]| ]+)?\s*\{/.test(ln)) continue; // a method named like one
      add('native-dialog', dm.index, `Browser ${dm[1]}() blocks the page and cannot be styled. Use the in-app dialog, or undo.`);
    }

    // ---- vague copy: JSX or HTML text and string literals
    const check = (s0, pos) => {
      const s = s0.trim();
      if (!s || s.length > 120) return;
      if (cfg.vagueExact.includes(s)) add('vague-copy', pos, `"${s}" says too little. Name the action or the next step.`);
      else {
        const low = s.toLowerCase();
        const hit = cfg.vaguePhrases.find((ph) => low.includes(ph));
        if (hit) add('vague-copy', pos, `"${s.slice(0, 60)}" is vague ("${hit}"). Say what happened and what to do next.`);
      }
    };
    const strRe = /(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g;
    let st;
    while ((st = strRe.exec(work))) check(st[2], st.index + 1);
    if (isMarkup) {
      const txt = /(?<=>)([^<>{}\n][^<>{}]*)(?=<)/g;
      let tx;
      const prose = isHtml ? work.replace(/<(script|style|code|pre)\b[\s\S]*?<\/\1>/gi, blank) : work;
      while ((tx = txt.exec(prose))) {
        const s = tx[1].trim();
        check(s, tx.index);
        if (/\w\(e?s\)/.test(s)) add('manual-plural', tx.index, `"${s.slice(0, 40)}": write the plural the count needs.`);
        const amount = /(?:R\$|US\$|[$€£])\s?(?:\d{4,}(?:[.,]\d+)?|\d[\d.,]*[.,]\d)(?![\d.,])/.exec(s);
        if (amount) add('manual-format', tx.index, `Amount "${amount[0]}" is not formatted for a reader. Add separators and two decimals.`);
        const iso = /(?<![\w/-])\d{4}-\d{2}-\d{2}(?![\w-])/.exec(s);
        if (iso && !/<code\b[^>]*>$/.test(prose.slice(0, tx.index))) add('manual-format', tx.index, `Raw date "${iso[0]}". Write it the way the reader does.`);
        if (/^\p{Extended_Pictographic}/u.test(s) && !/^[©®™]/.test(s)) add('vague-copy', tx.index, `Emoji used as an icon: "${s.slice(0, 24)}". Use the icon set, or nothing.`);
      }
    }

    // ---- tags: raw controls, labels, alt text
    if (isMarkup) {
      const tagScan = (names) => {
        const out = [];
        const re = new RegExp(`<(${names.join('|')})(?=[\\s/>])`, 'g');
        let t;
        while ((t = re.exec(work))) {
          let j = t.index + t[0].length, depth = 0, q = null;
          for (; j < work.length; j++) {
            const ch = work[j];
            if (q) { if (ch === q && work[j - 1] !== '\\') q = null; continue; }
            if (depth === 0 && (ch === '"' || ch === "'")) { q = ch; continue; }
            if (ch === '{') depth++;
            else if (ch === '}') depth = Math.max(0, depth - 1);
            else if (ch === '>' && depth === 0) break;
          }
          const attrs = work.slice(t.index + t[0].length, j);
          out.push({ name: t[1], start: t.index, end: j + 1, attrs, selfClosing: /\/\s*$/.test(attrs) });
        }
        return out;
      };
      // a capitalised wrapper such as <Field label="Name"> that is still open around the control
      const labelledByWrapper = (start) => {
        const win = work.slice(Math.max(0, start - 600), start);
        const re = /<([A-Z][\w.]*)\b[^<>]*?\blabel\s*=/g;
        let m, last = null;
        while ((m = re.exec(win))) last = m;
        if (!last) return false;
        const from = Math.max(0, start - 600) + last.index;
        const closed = work.indexOf(`</${last[1]}`, from);
        return closed === -1 || closed > start;
      };
      const hasAttr = (attrs, n) => new RegExp(`(^|\\s)${n}(\\s*=|\\s|$|/)`).test(attrs);

      if (isJsx && !anyGlob(cfg.rawControls.allow, rel)) {
        for (const t of tagScan(cfg.rawControls.tags)) add('raw-control', t.start, `Raw <${t.name}>. Use the shared component for it.`);
      }
      for (const t of tagScan(['input', 'select', 'textarea'])) {
        const ty = /type\s*=\s*["']([\w-]+)["']/.exec(t.attrs);
        if (ty && ['hidden', 'submit', 'button', 'reset', 'image'].includes(ty[1])) continue;
        if (/\{\s*\.\.\./.test(t.attrs)) continue;
        if (hasAttr(t.attrs, 'aria-label') || hasAttr(t.attrs, 'aria-labelledby') || hasAttr(t.attrs, 'title')) continue;
        if (ty && ty[1] === 'file') continue;
        if (hasAttr(t.attrs, 'hidden') || /sr-only/.test(t.attrs)) continue;
        if (work.lastIndexOf('<label', t.start) > work.lastIndexOf('</label', t.start)) continue;
        if (labelledByWrapper(t.start)) continue;
        const id = /\bid\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\})/.exec(t.attrs);
        if (id) {
          const raw = id[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const val = id[1].slice(1, -1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (new RegExp(`(htmlFor|for)\\s*=\\s*(${raw}|\\{\\s*['"\`]${val}['"\`]\\s*\\})`).test(work)) continue;
        }
        add('missing-label', t.start, `<${t.name}> has no label. Add a <label>, aria-label or aria-labelledby.`);
      }
      for (const t of tagScan(['button'])) {
        if (t.selfClosing) continue;
        if (/\{\s*\.\.\./.test(t.attrs) || hasAttr(t.attrs, 'aria-label') || hasAttr(t.attrs, 'aria-labelledby') || hasAttr(t.attrs, 'title')) continue;
        const close = work.indexOf('</button', t.end);
        if (close === -1) continue;
        let inner = work.slice(t.end, close);
        inner = inner.replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<([A-Z][\w.]*)\b[^>]*\/>/g, '').replace(/<([A-Z][\w.]*)\b[^>]*>\s*<\/\1>/g, '')
          .replace(/<img\b[^>]*>/gi, '').replace(/\{\s*[\w.]*[Ii]con\w*\s*\}/g, '').replace(/<[^>]+>/g, '');
        if (!/[\p{L}\p{N}{]/u.test(inner)) add('missing-label', t.start, '<button> holds only an icon and has no accessible name. Add aria-label.');
      }
      for (const t of tagScan(['div', 'span'])) {
        if (!/(^|\s)onclick\s*=/i.test(t.attrs)) continue;
        if (/\{\s*\.\.\./.test(t.attrs) || hasAttr(t.attrs, 'role') || /(^|\s)onkey(?:down|up|press)\s*=/i.test(t.attrs) || hasAttr(t.attrs, 'aria-hidden')) continue;
        if (/stopPropagation|preventDefault/.test(t.attrs)) continue;
        add('clickable-non-control', t.start, `<${t.name}> has a click handler but no role and no key handler. Use a <button> or <a>.`);
      }
      for (const t of tagScan(['img'])) {
        if (/\{\s*\.\.\./.test(t.attrs) || hasAttr(t.attrs, 'alt')) continue;
        add('missing-label', t.start, '<img> has no alt. Describe it, or use alt="" if it is decoration.');
      }
    }
  }

  // ---- reduced motion (per file; the project pass refines it)
  const motionRe = /@keyframes|(?:^|[^-\w])animation(?:-name)?\s*:\s*(?!none)[^;}]|\banimate-(?:spin|pulse|bounce|ping)\b|transition[^;{}]*\b(?:transform|translate|scale)\b|framer-motion|from\s+['"]motion\/react/;
  const guardRe = /prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|reducedMotion/;
  const body = isCssFile ? maskCss(text, false) : work || text;
  const mm = motionRe.exec(body);
  const info = { rel, hasMotion: !!mm, motionPos: mm ? at(mm.index) : null, hasGuard: guardRe.test(body), globalGuard: false };
  const g = /prefers-reduced-motion[^{]*\{([\s\S]{0,800}?)\}\s*\}/.exec(body);
  if (g && /(animation|transition)(-duration)?\s*:/.test(g[1]) && /\*/.test(g[0])) info.globalGuard = true;
  if (project) project.push(info);

  return { findings, motion: info, text, lines };
}

// ---------------------------------------------------------------- the whole run

function applyIgnores(findings, lines) {
  const map = new Map();
  lines.forEach((l, i) => {
    const m = /ui-check-ignore(?:\s+([\w,\s-]*?))?\s*(?:\*\/|-->|\}\}?\s*$|$)/.exec(l);
    if (!m) return;
    const ids = m[1] ? m[1].split(/[\s,]+/).filter(Boolean) : null;
    for (const ln of [i + 1, i + 2]) {
      const prev = map.get(ln);
      map.set(ln, prev === null || ids === null ? null : [...(prev || []), ...ids]);
    }
  });
  return findings.filter((f) => {
    if (!map.has(f.line)) return true;
    const ids = map.get(f.line);
    return !(ids === null || ids.includes(f.rule));
  });
}

export function scanProject(roots, userConfig = {}, cwd = process.cwd()) {
  const cfg = resolveConfig(userConfig);
  const all = [];
  const motion = [];
  const fileCount = { n: 0 };
  const seen = new Set();
  const files = [];
  for (const r of roots) {
    const abs = path.resolve(cwd, r);
    if (!fs.existsSync(abs)) throw new Error(`Path not found: ${r}`);
    if (fs.statSync(abs).isDirectory()) walk(abs, abs, files); else files.push(abs);
  }
  const base = roots.length === 1 && fs.statSync(path.resolve(cwd, roots[0])).isDirectory() ? path.resolve(cwd, roots[0]) : cwd;
  for (const full of files) {
    if (seen.has(full)) continue; seen.add(full);
    const rel = path.relative(base, full).split(path.sep).join('/');
    if (!cfg.extensions.includes(path.extname(full).toLowerCase())) continue;
    if (anyGlob(cfg.ignore, rel)) continue;
    let text;
    try { text = fs.readFileSync(full, 'utf8'); } catch { continue; }
    fileCount.n++;
    const proj = [];
    const res = scanText(text, full, cfg, rel, proj);
    const own = applyIgnores(res.findings, res.lines);
    motion.push({ info: proj[0], lines: res.lines });
    all.push(...own);
  }
  // reduced-motion, project pass
  const anyGuard = motion.some((m) => m.info.hasGuard);
  const globalGuard = motion.some((m) => m.info.globalGuard);
  if (!globalGuard && severityOf(cfg, 'reduced-motion') !== 'off') {
    for (const m of motion) {
      const i = m.info;
      if (!i.hasMotion || i.hasGuard) continue;
      const msg = anyGuard
        ? 'Animation in a file with no prefers-reduced-motion handling and no global reset. Gate it, or add one global reset.'
        : 'Animation, and no prefers-reduced-motion handling anywhere in the project. Add a global reset or gate the motion.';
      const f = { file: i.rel, line: i.motionPos.line, col: i.motionPos.col, rule: 'reduced-motion', severity: severityOf(cfg, 'reduced-motion'), message: msg, snippet: (m.lines[i.motionPos.line - 1] || '').trim().slice(0, 120) };
      if (applyIgnores([f], m.lines).length) all.push(f);
    }
  }
  const uniq = new Map();
  for (const f of all) uniq.set(`${f.file}:${f.line}:${f.rule}:${f.message}`, f);
  const findings = [...uniq.values()].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.col - b.col);
  const byRule = {}, bySeverity = { error: 0, warn: 0 };
  for (const f of findings) { byRule[f.rule] = (byRule[f.rule] || 0) + 1; bySeverity[f.severity]++; }
  return { findings, summary: { files: fileCount.n, total: findings.length, byRule, bySeverity }, config: cfg };
}

export function exitCodeFor(result, cfg, maxWarnings = null) {
  const { error, warn } = result.summary.bySeverity;
  if (error > 0) return 1;
  if (cfg.failOn === 'warn' && warn > 0) return 1;
  if (maxWarnings !== null && warn > maxWarnings) return 1;
  return 0;
}

// ---------------------------------------------------------------- command line

function main(argv) {
  const args = argv.slice(2);
  const paths = [];
  let configPath = null, json = false, maxWarnings = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--config') configPath = args[++i];
    else if (a === '--json') json = true;
    else if (a === '--max-warnings') maxWarnings = Number(args[++i]);
    else if (a === '--list-rules') {
      for (const [id, [sev, desc]] of Object.entries(RULES)) console.log(`${id.padEnd(24)} ${sev.padEnd(6)} ${desc}`);
      return 0;
    } else if (a === '--help' || a === '-h') {
      console.log('Usage: ui-check.mjs [paths...] [--config file.json] [--json] [--max-warnings N] [--list-rules] [--print-config]');
      return 0;
    } else if (a === '--print-config') { configPath = configPath ?? null; paths.push('--print-config'); }
    else if (a.startsWith('--')) { console.error(`Unknown option ${a}`); return 2; }
    else paths.push(a);
  }
  let user = {};
  const cfgFile = configPath || ['ui-check.config.json', '.ui-check.json'].find((f) => fs.existsSync(f));
  if (cfgFile) {
    try { user = JSON.parse(fs.readFileSync(cfgFile, 'utf8')); } catch (e) { console.error(`Cannot read config ${cfgFile}: ${e.message}`); return 2; }
  }
  if (paths.includes('--print-config')) { console.log(JSON.stringify(resolveConfig(user), null, 2)); return 0; }
  let result;
  try { result = scanProject(paths.length ? paths : ['.'], user); } catch (e) { console.error(e.message); return 2; }
  if (!result.summary.files) { console.error('No style or component file was found. Nothing was checked.'); return 2; }
  if (json) console.log(JSON.stringify(result.summary && { summary: result.summary, findings: result.findings }, null, 2));
  else {
    for (const f of result.findings) console.log(`${f.file}:${f.line}:${f.col}  ${f.severity.padEnd(5)}  ${f.rule}  ${f.message}`);
    const s = result.summary;
    console.log(`\n${s.files} files, ${s.total} findings (${s.bySeverity.error} errors, ${s.bySeverity.warn} warnings)`);
    for (const [r, n] of Object.entries(s.byRule).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(5)}  ${r}`);
  }
  return exitCodeFor(result, result.config, maxWarnings);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv);
}
