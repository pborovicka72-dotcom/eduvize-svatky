import assert from 'node:assert/strict';
import fs from 'node:fs';

const calendar = JSON.parse(fs.readFileSync(new URL('../calendar.json', import.meta.url), 'utf8'));
const index = JSON.parse(fs.readFileSync(new URL('../data/name-source-candidates.json', import.meta.url), 'utf8'));
assert.equal(index.status, 'research-candidates-only');

const actual = new Map();
for (const entry of index.entries) {
  const key = `${entry.country}:${entry.name}`;
  assert.ok(!actual.has(key), `duplicate source index entry: ${key}`);
  actual.set(key, entry);
  assert.ok(entry.candidates.length > 0, `${key}: missing research source`);
  for (const candidate of entry.candidates) {
    assert.ok(candidate.url.startsWith('https://'), `${key}: source URL must use HTTPS`);
  }
}

const expected = new Map();
for (const country of ['cz', 'sk']) {
  for (const [date, day] of Object.entries(calendar[country])) {
    for (const token of day.nameday.split(',')) {
      const name = token.trim();
      if (!name) continue;
      const key = `${country}:${name}`;
      if (!expected.has(key)) expected.set(key, new Set());
      expected.get(key).add(date.slice(5));
    }
  }
}
assert.equal(actual.size, expected.size);
for (const [key, dates] of expected) {
  assert.ok(actual.has(key), `missing source index entry: ${key}`);
  assert.deepEqual(actual.get(key).dates, [...dates].sort(), `${key}: dates differ from calendar`);
}
console.log(`Source candidates cover all ${actual.size} calendar names; editorial review is still required.`);
