import { describe, expect, test } from 'vitest';
import { callsNeeded, operatorMode, resolveCall, simulateDay } from './day';
import { applyDecisions, evaluate } from './engine';
import { model } from './model';
import type { Choice, Config } from './types';
import { searchToConfig } from './url';

const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
const alertsOf = (c: Config) => simulateDay(c).filter((e) => e.alert);

describe('alerts', () => {
  test('the operator shift has alerts, about one in three or four of them true', () => {
    const alerts = alertsOf(shift);
    expect(alerts.length).toBeGreaterThanOrEqual(4);
    const truths = alerts.filter((e) => e.alert!.truth === 'true').length;
    expect(truths).toBeGreaterThanOrEqual(1);
    expect(truths / alerts.length).toBeLessThanOrEqual(0.4);
  });

  test('every alert gives all three choices an outcome', () => {
    for (const review of ['none', 'spot', 'all-appeal'])
      for (const e of alertsOf({ ...shift, review }))
        for (const c of ['confirm', 'review', 'dismiss'] as Choice[]) expect(e.alert!.outcomes[c].line.length, `${e.id} ${c}`).toBeGreaterThan(20);
  });

  test('review setting decides who calls', () => {
    const none = { ...shift, review: 'none' };
    expect(operatorMode(none)).toBe('locked');
    expect(callsNeeded(simulateDay(none), none)).toEqual([]);
    const spot = { ...shift, review: 'spot' };
    expect(operatorMode(spot)).toBe('sample');
    // the alert about You is pinned first; the others are sampled every second one, as before
    const you = alertsOf(spot).filter((e) => e.alert!.id === 'you').map((e) => e.id);
    const ids = alertsOf(spot).filter((e) => e.alert!.id !== 'you').map((e) => e.id);
    expect(callsNeeded(simulateDay(spot), spot)).toEqual([...you, ...ids.filter((_, i) => i % 2 === 0)]);
    expect(operatorMode(shift)).toBe('all');
    expect(callsNeeded(simulateDay(shift), shift)).toEqual(alertsOf(shift).map((e) => e.id));
  });

  test('each person has one alert under every review setting (Carla included under spot)', () => {
    for (const review of ['none', 'spot', 'all-appeal']) {
      const ids = alertsOf({ ...shift, review }).map((e) => e.alert!.id);
      expect(new Set(ids).size, review).toBe(ids.length);
      expect(ids, review).toContain('carla');
    }
  });

  test('a decided alert takes the chosen outcome; reviewing Carla when records are deleted cannot be checked', () => {
    const ben = alertsOf(shift).find((e) => e.alert?.id === 'ben')!;
    const confirmed = resolveCall(ben, 'confirm', shift);
    expect(confirmed.line).toBe(ben.alert!.outcomes.confirm.line);
    expect(confirmed.outcome).toBe(ben.alert!.outcomes.confirm.outcome);
    const c = { ...shift, retention: 'delete' };
    const carla = alertsOf(c).find((e) => e.alert?.id === 'carla')!;
    expect(resolveCall(carla, 'review', c).stamp).toBe('APPEAL FAILED');
  });

  test('anti-goal: no always-the-same button wins every score on the operator shift', () => {
    const base = evaluate(model, shift);
    const play = (choice: Choice) => applyDecisions(base, alertsOf(shift).map((e) => ({ choice, truth: e.alert!.truth })), model).raw;
    const runs = (['confirm', 'review', 'dismiss'] as const).map(play);
    for (const r of runs) {
      const others = runs.filter((o) => o !== r);
      expect(model.indicators.every((i) => others.every((o) => r[i.key] >= o[i.key]))).toBe(false);
    }
  });

  test('searchToConfig starts from the given config', () => {
    expect(searchToConfig('', model, shift)).toEqual(shift);
    expect(searchToConfig('?review=spot', model, shift).review).toBe('spot');
  });
});
