import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STATUSES, references } from '../js/references.js';

const entries = Object.entries(references);

test('every reference is complete', () => {
  assert.ok(entries.length > 0);
  for (const [key, ref] of entries) {
    assert.ok(ref.cite?.trim(), `${key}: cite`);
    assert.ok(ref.apa?.trim(), `${key}: apa`);
    assert.match(ref.url, /^https:\/\/\S+$/, `${key}: url must be https`);
    assert.ok(STATUSES.includes(ref.status), `${key}: status "${ref.status}"`);
  }
});

test('APA entries carry a date in parentheses', () => {
  for (const [key, ref] of entries) {
    assert.match(ref.apa, /\([^)]*\b(1[89]|20)\d{2}[a-z]?\b[^)]*\)|\(n\.d\.\)/, `${key}: ${ref.apa}`);
  }
});

test('in-text citations are unique, so a reader can tell sources apart', () => {
  const byCite = new Map();
  for (const [key, ref] of entries) byCite.set(ref.cite, [...(byCite.get(ref.cite) ?? []), key]);
  const dupes = [...byCite].filter(([, keys]) => keys.length > 1);
  assert.deepEqual(dupes, [], 'add a/b suffixes (e.g. NPC (2017a)) where two sources share a citation');
});

test('italic marks in each reference come in pairs, so no stray asterisk shows', () => {
  for (const [key, ref] of Object.entries(references)) {
    assert.equal((ref.apa.match(/\*/g) ?? []).length % 2, 0, `${key}: ${ref.apa}`);
  }
});
