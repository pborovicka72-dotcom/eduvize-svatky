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
  const events=[{lead:'Štědrý den',text:'O svátku'}],almanac=[{title:'Tichá noc'}];
  const pages=window.EduvizeNameProfiles.dayPages([{lead:'Adam'},{lead:'Eva'}],events,almanac);
  assert.deepEqual(Array.from(pages,page=>page.name.lead),['Adam','Eva']);
  assert.ok(pages.every(page=>page.events===events&&page.almanac===almanac),'holiday and almanac must remain on every name page');
  assert.equal(window.EduvizeNameProfiles.dayPages([],events,almanac).length,1);
});
