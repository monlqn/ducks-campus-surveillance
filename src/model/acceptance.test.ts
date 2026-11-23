// Acceptance checks from the design spec (section 7.5). If a classmate edits model.ts and one of
// these fails, the site will not deploy. Read the test name: it says which promise was broken.
import { describe, expect, test } from 'vitest';
import { evaluate } from './engine';
import { model } from './model';
import { references } from './references';
import type { Config, Effects, IndicatorKey, Model, Result } from './types';

const KEYS: IndicatorKey[] = ['EQ', 'GV', 'SU', 'PR', 'CS', 'EF'];
const ETHICAL: IndicatorKey[] = ['EQ', 'GV', 'SU', 'PR', 'CS'];

function allConfigs(m: Model): Config[] {
  let out: Partial<Config>[] = [{}];
  for (const v of m.variables) out = out.flatMap((c) => v.options.map((o) => ({ ...c, [v.id]: o.id })));
  return out as Config[];
}

const configs = allConfigs(model);
const results = configs.map((c) => evaluate(model, c));
const preset = (id: string) => {
  const p = model.presets.find((x) => x.id === id);
  if (!p) throw new Error(`missing preset ${id}`);
  return evaluate(model, p.config);
};
const rawRow = (r: Result) => KEYS.map((k) => r.raw[k]);

describe('model shape', () => {
  test('there are 7 decision variables, each with at least two options', () => {
    expect(model.variables).toHaveLength(7);
    for (const v of model.variables) expect(v.options.length).toBeGreaterThanOrEqual(2);
  });

  test('the six indicators are present, including the three required course areas', () => {
    expect(model.indicators.map((i) => i.key)).toEqual(KEYS);
    const names = model.indicators.map((i) => i.name);
    expect(names).toContain('Equity and Social Justice');
    expect(names).toContain('Technology Governance and Responsible Innovation');
    expect(names).toContain('Computing and Sustainability');
  });

  test('enumerates all 1,458 configurations', () => {
    expect(configs).toHaveLength(1458);
  });
});

describe('presets score exactly as the spec', () => {
  test.each([
    ['lockport', [-5, 0, 20, 10, 30, 85]],
    ['skelleftea', [30, 45, 35, 40, 50, 60]],
    ['privacy-first', [85, 75, 30, 90, 70, 25]],
    ['security-max', [-5, -15, 10, -20, 5, 90]],
  ])('%s', (id, expected) => {
    expect(rawRow(preset(id))).toEqual(expected);
  });
});

describe('real trade-offs', () => {
  test('no configuration is in the top quartile on all six indicators', () => {
    const p75 = Object.fromEntries(
      KEYS.map((k) => {
        const s = results.map((r) => r.scores[k]).sort((a, b) => a - b);
        return [k, s[Math.floor(s.length * 0.75)]];
      }),
    ) as Record<IndicatorKey, number>;
    const winners = results.filter((r) => KEYS.every((k) => r.scores[k] >= p75[k]));
    expect(winners).toHaveLength(0);
  });

  test('privacy-first beats security-max on PR and loses on EF', () => {
    const pf = preset('privacy-first');
    const sm = preset('security-max');
    expect(pf.raw.PR).toBeGreaterThan(sm.raw.PR);
    expect(pf.raw.EF).toBeLessThan(sm.raw.EF);
  });

  test('ethical indicators trade off against each other, not only against EF', () => {
    const options = model.variables.flatMap((v) => v.options);
    const tradesOff = (up: IndicatorKey, down: IndicatorKey) =>
      options.some((o) => (o.effects[up] ?? 0) > 0 && (o.effects[down] ?? 0) < 0);
    for (const [up, down] of [
      ['EQ', 'PR'],
      ['GV', 'PR'],
      ['PR', 'SU'],
      ['CS', 'SU'],
      ['PR', 'GV'],
    ] as [IndicatorKey, IndicatorKey][]) {
      expect(tradesOff(up, down), `${up} up while ${down} down`).toBe(true);
    }
  });

  test('opt-out beats consent on EQ under one-to-many with attendance purpose', () => {
    const base = { ...model.defaults, purpose: 'attendance', matching: 'one-to-many' };
    const optOut = evaluate(model, { ...base, participation: 'opt-out' });
    const consent = evaluate(model, { ...base, participation: 'consent' });
    expect(optOut.raw.EQ).toBeGreaterThan(consent.raw.EQ);
  });

  test('privacy-first does not beat every other preset on all five ethical indicators', () => {
    const pf = preset('privacy-first');
    const others = model.presets.filter((p) => p.id !== 'privacy-first').map((p) => evaluate(model, p.config));
    const dominatesAll = others.every((o) => ETHICAL.every((k) => pf.scores[k] > o.scores[k]));
    expect(dominatesAll).toBe(false);
  });
});

describe('the rules', () => {
  test('every indicator is moved by at least 3 variables', () => {
    for (const k of KEYS) {
      const movers = model.variables.filter((v) => v.options.some((o) => (o.effects[k] ?? 0) !== 0));
      expect(movers.length, k).toBeGreaterThanOrEqual(3);
    }
  });

  test('six interactions cover six distinct variable pairs', () => {
    expect(model.interactions).toHaveLength(6);
    const pairs = new Set(model.interactions.map((i) => [...i.pair].sort().join('×')));
    expect(pairs.size).toBe(6);
  });

  test('each interaction only conditions on its own pair', () => {
    for (const i of model.interactions)
      for (const b of i.branches) expect(Object.keys(b.when).sort(), i.id).toEqual([...i.pair].sort());
  });

  test('each interaction changes a displayed score by at least 5 in some configuration', () => {
    for (const i of model.interactions) {
      const without: Model = { ...model, interactions: model.interactions.filter((x) => x.id !== i.id) };
      const moves = configs.some((c) => {
        const a = evaluate(model, c);
        const b = evaluate(without, c);
        return KEYS.some((k) => Math.abs(a.scores[k] - b.scores[k]) >= 5);
      });
      expect(moves, i.id).toBe(true);
    }
  });

  test('every effect is on the published scale', () => {
    const onScale = (e: Effects, allowed: number[]) => Object.values(e).every((n) => allowed.includes(Math.abs(n)));
    for (const v of model.variables)
      for (const o of v.options) expect(onScale(o.effects, [5, 10, 20]), `${v.id}-${o.id}`).toBe(true);
    for (const i of model.interactions)
      for (const b of i.branches) expect(onScale(b.effects, [5, 10, 15, 20]), i.id).toBe(true);
  });

  test('every rule and flag is explained and cites references that exist', () => {
    const rationales = [
      ...model.variables.flatMap((v) => v.options.map((o) => [`${v.id}-${o.id}`, o.rationale] as const)),
      ...model.interactions.map((i) => [i.id, i.rationale] as const),
    ];
    for (const [id, r] of rationales) {
      expect(r.why.trim().length, `${id} why`).toBeGreaterThan(20);
      expect(r.assumptions.trim().length, `${id} assumptions`).toBeGreaterThan(20);
      expect(r.evidence.length, `${id} evidence`).toBeGreaterThan(0);
      for (const key of r.evidence) expect(references[key], `${id} cites ${key}`).toBeDefined();
    }
    for (const f of model.flags) {
      expect(f.body.trim().length, f.id).toBeGreaterThan(20);
      expect(f.evidence.length, f.id).toBeGreaterThan(0);
      for (const key of f.evidence) expect(references[key], `${f.id} cites ${key}`).toBeDefined();
    }
  });

  test('every preset and the default configuration name valid option ids', () => {
    const valid = (c: Config) =>
      model.variables.every((v) => v.options.some((o) => o.id === c[v.id]));
    expect(valid(model.defaults)).toBe(true);
    for (const p of model.presets) expect(valid(p.config), p.id).toBe(true);
  });

  test('the model never claims the DPA lists biometrics as sensitive personal information', () => {
    const text = JSON.stringify(model).toLowerCase();
    expect(text).not.toMatch(/biometric[^.]*(is|are|as) sensitive personal information/);
  });
});
