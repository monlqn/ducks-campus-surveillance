import { describe, expect, test } from 'vitest';
import { clampScore, evaluate, matches } from './engine';
import type { Config, Model, Rationale } from './types';

const r: Rationale = { why: 'w', evidence: ['k'], assumptions: 'a', owner: 'unassigned' };

// Two variables, all six indicators: a tiny model that exercises every engine path.
const fixture: Model = {
  baseline: 50,
  indicators: (['EQ', 'GV', 'SU', 'PR', 'CS', 'EF'] as const).map((key) => ({
    key,
    name: key,
    short: key,
    measures: key,
  })),
  variables: [
    {
      id: 'matching',
      label: 'Matching',
      question: 'q',
      options: [
        { id: 'one-to-one', label: '1:1', detail: '', effects: {}, rationale: r },
        { id: 'one-to-many', label: '1:N', detail: '', effects: { EQ: -10, EF: 10 }, rationale: r },
      ],
    },
    {
      id: 'review',
      label: 'Review',
      question: 'q',
      options: [
        { id: 'none', label: 'None', detail: '', effects: { GV: -20 }, rationale: r },
        { id: 'spot', label: 'Spot', detail: '', effects: {}, rationale: r },
      ],
    },
  ],
  interactions: [
    {
      id: 'I1',
      title: 'Matching x review',
      pair: ['matching', 'review'],
      branches: [
        { when: { matching: ['one-to-many'], review: ['none'] }, effects: { EQ: -15 }, label: 'no review' },
        { when: { matching: ['one-to-many'] }, effects: { EQ: -5 }, label: 'any review' },
      ],
      rationale: r,
    },
  ],
  decisions: [],
  flags: [{ id: 'F1', when: { review: ['none'] }, title: 'No oversight', body: 'b', evidence: ['k'] }],
  presets: [],
  defaults: { matching: 'one-to-one', review: 'spot' } as Config,
};

const cfg = (c: Record<string, string>) => c as Config;

describe('evaluate', () => {
  test('baseline applies with no effects', () => {
    const res = evaluate(fixture, cfg({ matching: 'one-to-one', review: 'spot' }));
    expect(res.raw).toEqual({ EQ: 50, GV: 50, SU: 50, PR: 50, CS: 50, EF: 50 });
    expect(res.fired).toEqual([]);
    expect(res.flags).toEqual([]);
  });

  test('option effects sum', () => {
    const res = evaluate(fixture, cfg({ matching: 'one-to-one', review: 'none' }));
    expect(res.raw.GV).toBe(30);
  });

  test('interaction fires only when every condition matches', () => {
    const fired = evaluate(fixture, cfg({ matching: 'one-to-one', review: 'none' })).fired;
    expect(fired.some((f) => f.kind === 'interaction')).toBe(false);
  });

  test('first matching branch only', () => {
    const res = evaluate(fixture, cfg({ matching: 'one-to-many', review: 'none' }));
    // 50 - 10 (option) - 15 (first branch); the -5 branch must not also apply
    expect(res.raw.EQ).toBe(25);
    expect(res.fired.filter((f) => f.kind === 'interaction')).toHaveLength(1);
  });

  test('clamps display but keeps raw', () => {
    const neg: Model = {
      ...fixture,
      interactions: [{ ...fixture.interactions[0], branches: [{ when: { review: ['none'] }, effects: { GV: -45 }, label: 'x' }] }],
    };
    const res = evaluate(neg, cfg({ matching: 'one-to-one', review: 'none' }));
    expect(res.raw.GV).toBe(-15);
    expect(res.scores.GV).toBe(0);
  });

  test('fired lists option and interaction rules with their effects', () => {
    const res = evaluate(fixture, cfg({ matching: 'one-to-many', review: 'none' }));
    expect(res.fired).toEqual([
      { kind: 'option', id: 'matching-one-to-many', label: '1:N', effects: { EQ: -10, EF: 10 } },
      { kind: 'option', id: 'review-none', label: 'None', effects: { GV: -20 } },
      { kind: 'interaction', id: 'I1', label: 'no review', effects: { EQ: -15 } },
    ]);
  });

  test('flags returned when conditions match', () => {
    const res = evaluate(fixture, cfg({ matching: 'one-to-one', review: 'none' }));
    expect(res.flags.map((f) => f.id)).toEqual(['F1']);
  });
});

describe('clampScore', () => {
  test('bounds to 0..100', () => {
    expect(clampScore(-15)).toBe(0);
    expect(clampScore(105)).toBe(100);
    expect(clampScore(42)).toBe(42);
  });
});

describe('matches', () => {
  test('every listed variable must have one of its listed options', () => {
    const c = cfg({ matching: 'one-to-many', review: 'spot' });
    expect(matches({ matching: ['one-to-many'] }, c)).toBe(true);
    expect(matches({ matching: ['one-to-many'], review: ['none'] }, c)).toBe(false);
  });
});
