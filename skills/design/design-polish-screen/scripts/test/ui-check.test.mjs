import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scanProject, scanText, resolveConfig, exitCodeFor, globToRegex } from '../ui-check.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fx = (p) => path.join(here, 'fixtures', p);
const rulesIn = (r, file) => new Set(r.findings.filter((f) => f.file.endsWith(file)).map((f) => f.rule));

test('bad.css reports every CSS rule', () => {
  const r = scanProject([fx('bad/bad.css')]);
  const got = rulesIn(r, 'bad.css');
  for (const id of ['spacing-off-scale', 'font-size-off-scale', 'font-weight-off-scale', 'radius-literal', 'shadow-literal', 'color-literal', 'transition-all', 'fixed-width', 'reduced-motion']) {
    assert.ok(got.has(id), `missing ${id}; got ${[...got]}`);
  }
  const fw = r.findings.filter((f) => f.rule === 'fixed-width');
  assert.equal(fw.length, 2, '480px width and 100vw');
});

test('Bad.tsx reports React rules', () => {
  const r = scanProject([fx('bad/Bad.tsx')], { rules: { 'raw-control': 'warn' } });
  const got = rulesIn(r, 'Bad.tsx');
  for (const id of ['spacing-off-scale', 'font-size-off-scale', 'font-weight-off-scale', 'radius-literal', 'fixed-width', 'transition-all', 'color-literal', 'raw-control', 'missing-label', 'vague-copy', 'manual-format']) {
    assert.ok(got.has(id), `missing ${id}; got ${[...got]}`);
  }
  const labels = r.findings.filter((f) => f.rule === 'missing-label').map((f) => f.message);
  assert.equal(labels.length, 3, labels.join(' | ')); // icon button, input, img
  const vague = r.findings.filter((f) => f.rule === 'vague-copy');
  assert.equal(vague.length, 3); // Submit, Something went wrong, Are you sure
  const manual = r.findings.filter((f) => f.rule === 'manual-format');
  assert.ok(manual.length >= 3);
});

test('focus, dialog, clickable and plural rules', () => {
  const r = scanProject([fx('bad')]);
  const by = (id, file) => r.findings.filter((f) => f.rule === id && f.file.endsWith(file));
  assert.equal(by('focus-outline-removed', 'bad.css').length, 1, '.btn only; .link has a sibling ring');
  assert.equal(by('focus-outline-removed', 'Bad.tsx').length, 1, 'outline-none with no ring class');
  assert.equal(by('native-dialog', 'Bad.tsx').length, 2, 'window.confirm and alert');
  assert.equal(by('clickable-non-control', 'Bad.tsx').length, 1);
  assert.equal(by('manual-plural', 'Bad.tsx').length, 2);
  // machine formats are not reported: ISO-like key with padStart, SVG path toFixed
  const manual = by('manual-format', 'Bad.tsx').map((f) => f.line);
  assert.ok(!manual.includes(22) && !manual.includes(23), `machine formats flagged: ${manual}`);
});

test('defaults: two weights, scale without 1 and 2', () => {
  const r = scanProject([fx('bad/bad.css')], {});
  assert.deepEqual(r.config.fontWeights, [400, 600]);
  assert.ok(!r.config.spacing.includes(2));
});

test('bad.html reports style blocks, inline style, labels and copy', () => {
  const r = scanProject([fx('bad/bad.html')]);
  const got = rulesIn(r, 'bad.html');
  for (const id of ['fixed-width', 'spacing-off-scale', 'color-literal', 'missing-label', 'vague-copy']) assert.ok(got.has(id), `missing ${id}; got ${[...got]}`);
});

test('good fixtures are clean', () => {
  const r = scanProject([fx('good')]);
  assert.deepEqual(r.findings, [], JSON.stringify(r.findings, null, 1));
});

test('token files and token blocks are exempt', () => {
  const r = scanProject([fx('good/tokens.css')]);
  assert.equal(r.findings.length, 0);
});

test('config: custom scale and rule off', () => {
  const r = scanProject([fx('bad/bad.css')], { spacing: [0, 13, 20], rules: { 'color-literal': 'off' } });
  assert.ok(!r.findings.some((f) => f.rule === 'spacing-off-scale'));
  assert.ok(!r.findings.some((f) => f.rule === 'color-literal'));
});

test('exit code follows failOn and error count', () => {
  const bad = scanProject([fx('bad/bad.css')]);
  assert.equal(exitCodeFor(bad, bad.config), 1);
  const warnOnly = scanProject([fx('bad/bad.css')], { rules: { 'transition-all': 'warn', 'fixed-width': 'warn', 'reduced-motion': 'warn', 'focus-outline-removed': 'warn' } });
  assert.equal(exitCodeFor(warnOnly, warnOnly.config), 0);
  const strict = scanProject([fx('bad/bad.css')], { rules: { 'transition-all': 'warn', 'fixed-width': 'warn', 'reduced-motion': 'warn', 'focus-outline-removed': 'warn' }, failOn: 'warn' });
  assert.equal(exitCodeFor(strict, strict.config), 1);
});

test('CLI: exit 1 on bad, 0 on good, 2 on missing path, json output parses', () => {
  const run = (...a) => spawnSync('node', [path.join(here, '..', 'ui-check.mjs'), ...a], { encoding: 'utf8', cwd: here });
  assert.equal(run(fx('bad')).status, 1);
  assert.equal(run(fx('good')).status, 0);
  assert.equal(run('nope/missing').status, 2);
  const j = JSON.parse(run(fx('bad'), '--json').stdout);
  assert.ok(j.summary.total > 10);
});

test('glob matching', () => {
  assert.ok(globToRegex('**/node_modules/**').test('a/node_modules/b/c.js'));
  assert.ok(globToRegex('**/*.test.*').test('src/a.test.tsx'));
  assert.ok(globToRegex('**/tokens.*').test('tokens.css'));
  assert.ok(!globToRegex('**/ui/**').test('src/app/page.tsx'));
});

test('page text: raw amounts, dates, (s) and emoji icons', () => {
  const rules = (html) => scanText(html, 'a.html', resolveConfig()).findings.map((f) => f.rule);
  assert.deepEqual(rules('<p>$18240.5</p>'), ['manual-format']);
  assert.deepEqual(rules('<td>2026-05-28</td>'), ['manual-format']);
  assert.deepEqual(rules('<p>2 invoice(s)</p>'), ['manual-plural']);
  assert.deepEqual(rules('<h2>\u{1F680} Fast</h2>'), ['vague-copy']);
  assert.deepEqual(rules('<p>$18,240.50 due May 28, 2026, 2 invoices, $950, $1,234</p><code>2026-05-28</code><script>f("$1234.5")</script>'), []);
});
