import { describe, expect, test } from 'vitest';
import { citedByModel, citingRules, sortedReferences } from './citations';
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

describe('citingRules', () => {
  test('names every rule that cites a source, with the model page anchor it lives at', () => {
    const by = citingRules(model);
    const white = by.get('white2014') ?? [];
    expect(white.length).toBeGreaterThan(0);
    expect(white.every((c) => c.anchor.startsWith('I'))).toBe(true); // cited by interactions only
    const nist = by.get('nist8280') ?? [];
    expect(nist.some((c) => c.anchor === 'matching-one-to-many' || c.anchor.startsWith('matching-'))).toBe(true);
    expect((by.get('npcBreach2016') ?? []).some((c) => c.anchor.startsWith('note-'))).toBe(true);
  });

  test('covers exactly the keys citedByModel finds, with no duplicate anchors per source', () => {
    const by = citingRules(model);
    expect(new Set(by.keys())).toEqual(citedByModel(model));
    for (const [k, list] of by) expect(new Set(list.map((c) => c.anchor)).size, k).toBe(list.length);
  });

  test('the operator decision rules cite their sources on the model page', () => {
    const anchors = (citingRules(model).get('skitka1999') ?? []).map((c) => c.anchor);
    expect(anchors).toContain('decision-confirm-false');
    expect((citingRules(model).get('goddard2012') ?? []).map((c) => c.anchor)).toEqual(
      expect.arrayContaining(['decision-dismiss-false', 'decision-dismiss-true']),
    );
  });
});
