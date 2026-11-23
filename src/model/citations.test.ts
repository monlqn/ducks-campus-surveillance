import { describe, expect, test } from 'vitest';
import { citedByModel, sortedReferences } from './citations';
import { model } from './model';
import { references } from './references';

describe('sortedReferences', () => {
  test('lists every reference once, in APA alphabetical order', () => {
    const list = sortedReferences();
    expect(list).toHaveLength(Object.keys(references).length);
    const apas = list.map(([, r]) => r.apa);
    const resorted = [...apas].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    expect(apas).toEqual(resorted);
  });
});

describe('citedByModel', () => {
  test('collects evidence keys from options, interactions and flags', () => {
    const keys = citedByModel(model);
    expect(keys.has('nist8280')).toBe(true); // option + interaction
    expect(keys.has('white2014')).toBe(true); // interaction only
    expect(keys.has('npcBreach2016')).toBe(true); // option + flag
    for (const k of keys) expect(references[k], k).toBeDefined();
  });
});
