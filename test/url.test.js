import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allConfigs } from '../js/engine.js';
import { configToSearch, searchToConfig } from '../js/url.js';
import { fixture } from './fixture.js';

test('every configuration survives a round trip through the address', () => {
  for (const config of allConfigs(fixture)) {
    assert.deepEqual(searchToConfig(configToSearch(config, fixture), fixture), config);
  }
});

test('links are readable and carry every variable', () => {
  assert.equal(configToSearch({ coverage: 'campus', review: 'auto' }, fixture), '?coverage=campus&review=auto');
});

test('missing or unknown values fall back to the default for that variable only', () => {
  assert.deepEqual(searchToConfig('', fixture), fixture.defaults);
  assert.deepEqual(searchToConfig('?coverage=campus&review=nonsense&x=1', fixture), {
    coverage: 'campus',
    review: 'semi',
  });
  assert.deepEqual(searchToConfig('?%E0%A4%A', fixture), fixture.defaults, 'malformed input is ignored');
});
