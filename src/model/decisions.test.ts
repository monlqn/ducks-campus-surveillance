import { describe, expect, test } from 'vitest';
import { applyDecisions, evaluate } from './engine';
import { model } from './model';
import { references } from './references';

describe('operator decision rules', () => {
  test('six decision rules, one per choice and truth, each sourced', () => {
    expect(model.decisions).toHaveLength(6);
    for (const choice of ['confirm', 'review', 'dismiss'])
      for (const truth of ['true', 'false']) expect(model.decisions.find((d) => d.id === `decision-${choice}-${truth}`)).toBeDefined();
    for (const d of model.decisions) {
      expect(d.rationale.evidence.length).toBeGreaterThan(0);
      for (const k of d.rationale.evidence) expect(references[k], `${d.id}: ${k}`).toBeDefined();
    }
  });

  test('directions: confirming a false alert costs equity and governance; dismissing a true one costs security', () => {
    const d = (id: string) => model.decisions.find((x) => x.id === id)!.effects;
    expect(d('decision-confirm-false').EQ).toBeLessThan(0);
    expect(d('decision-confirm-false').GV).toBeLessThan(0);
    expect(d('decision-dismiss-true').CS).toBeLessThan(0);
    expect(d('decision-review-false').EF).toBeLessThan(0);
    expect(d('decision-review-true').EF).toBeLessThan(0);
  });

  test('applyDecisions adds effects, clamps, and lists each rule once', () => {
    const base = evaluate(model, model.defaults);
    const r = applyDecisions(base, [{ choice: 'confirm', truth: 'false' }, { choice: 'confirm', truth: 'false' }], model);
    const e = model.decisions.find((x) => x.id === 'decision-confirm-false')!.effects;
    expect(r.raw.EQ).toBe(base.raw.EQ + 2 * (e.EQ ?? 0));
    expect(r.scores.EQ).toBe(Math.max(0, Math.min(100, r.raw.EQ)));
    const fired = r.fired.filter((f) => f.kind === 'decision');
    expect(fired).toHaveLength(1);
    expect(fired[0].label).toMatch(/×2$/);
    expect(applyDecisions(base, [], model)).toEqual(base);
  });
});
