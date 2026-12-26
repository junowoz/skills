import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { contrast, parseHex, SNIPPETS } from '../measure.mjs';

test('contrast: known pairs', () => {
  assert.equal(contrast('#000000', '#ffffff').toFixed(2), '21.00');
  assert.equal(contrast('#9aa0a6', '#ffffff').toFixed(2), '2.64');
  assert.equal(contrast('#fff', '#fff').toFixed(2), '1.00');
});

test('parseHex rejects junk', () => {
  assert.deepEqual(parseHex('#fff'), [255, 255, 255]);
  assert.throws(() => parseHex('red'));
});

test('snippets are valid JavaScript', () => {
  for (const [k, code] of Object.entries(SNIPPETS)) assert.doesNotThrow(() => new vm.Script(code), k);
});
