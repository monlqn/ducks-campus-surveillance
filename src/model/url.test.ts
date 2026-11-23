import { describe, expect, test } from 'vitest';
import { model } from './model';
import { compareToParam, configToSearch, searchToCompare, searchToConfig } from './url';

describe('configToSearch / searchToConfig', () => {
  test('round-trips every preset', () => {
    for (const p of model.presets) {
      expect(searchToConfig(configToSearch(p.config, model), model)).toEqual(p.config);
    }
  });

  test('defaults encode to an empty search', () => {
    expect(configToSearch(model.defaults, model)).toBe('');
  });

  test('only non-default variables appear in the search', () => {
    const s = configToSearch({ ...model.defaults, matching: 'one-to-many' }, model);
    expect(s).toBe('?matching=one-to-many');
  });

  test('missing params give defaults', () => {
    expect(searchToConfig('', model)).toEqual(model.defaults);
    expect(searchToConfig('?purpose=watchlist', model)).toEqual({ ...model.defaults, purpose: 'watchlist' });
  });

  test('unknown option id falls back to default for that variable only', () => {
    const c = searchToConfig('?purpose=nonsense&matching=one-to-many', model);
    expect(c.purpose).toBe(model.defaults.purpose);
    expect(c.matching).toBe('one-to-many');
  });

  test('garbage string gives defaults', () => {
    expect(searchToConfig('%%%?&&==zzz', model)).toEqual(model.defaults);
  });
});

describe('compare', () => {
  test('compare round-trips', () => {
    const lockport = model.presets.find((p) => p.id === 'lockport')!.config;
    const search = `?cmp=${compareToParam(lockport, model)}`;
    expect(searchToCompare(search, model)).toEqual(lockport);
  });

  test('configToSearch includes the compare param when given', () => {
    const lockport = model.presets.find((p) => p.id === 'lockport')!.config;
    const s = configToSearch(model.defaults, model, lockport);
    expect(searchToCompare(s, model)).toEqual(lockport);
    expect(searchToConfig(s, model)).toEqual(model.defaults);
  });

  test('invalid compare returns null', () => {
    expect(searchToCompare('', model)).toBeNull();
    expect(searchToCompare('?cmp=a.b', model)).toBeNull();
    expect(searchToCompare('?cmp=attendance.nope.consent.spot.campus.semester.pia', model)).toBeNull();
  });
});
