import { describe, expect, test } from 'vitest';
import { model } from '@/model/model';
import { ruleLabel } from './format';

describe('ruleLabel', () => {
  test('names a decision rule by its option label', () => {
    const label = model.variables.find((v) => v.id === 'matching')!.options.find((o) => o.id === 'one-to-many')!.label;
    expect(ruleLabel('matching-one-to-many')).toBe(label);
  });
  test('names an interaction by its id and title', () => {
    expect(ruleLabel('I1')).toBe('I1. Crowd scanning makes human review matter more');
  });
  test('falls back to the anchor itself', () => {
    expect(ruleLabel('nope')).toBe('nope');
  });
});
