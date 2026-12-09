import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';

test('name profile script initializes its public API', () => {
  const window = { addEventListener() {} };
  const context = {
    window,
    document: { addEventListener() {}, fonts: { ready: new Promise(() => {}) } },
    requestAnimationFrame() {},
  };
  const source = readFileSync(new URL('../name-profiles.js', import.meta.url), 'utf8');
  runInNewContext(source, context, { filename: 'name-profiles.js' });
  assert.equal(typeof window.EduvizeNameProfiles?.present, 'function');
  assert.equal(typeof window.EduvizeNameProfiles?.clear, 'function');
  const { canBrowseNames } = window.EduvizeNameProfiles;
  assert.equal(canBrowseNames(2968, 1672, true), true);
  assert.equal(canBrowseNames(872, 1672, true), true);
  assert.equal(canBrowseNames(872, 488, true), false);
  assert.equal(canBrowseNames(2968, 488, true), false);
  assert.equal(canBrowseNames(2968, 1672, false), false);
  const { pageAt } = window.EduvizeNameProfiles;
  assert.equal(pageAt(12_000, 12, 2), 1);
  assert.equal(pageAt(24_000, 12, 2), 0);
  assert.equal(pageAt(24_000, 12, 0), 0);
});
