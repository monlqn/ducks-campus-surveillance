import { describe, expect, test } from 'vitest';
import { callsNeeded, simulateDay } from './day';
import { model } from './model';
import { roster } from './roster';
import type { Config } from './types';

const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
const youAlerts = (c: Config) => simulateDay(c).filter((e) => e.alert?.id === 'you');

describe('You', () => {
  test('You are a named student on the roster', () => {
    expect(roster.find((p) => p.id === 'you')).toMatchObject({ name: 'You', role: 'student', named: true });
  });

  test('under the operator shift there is exactly one alert about You: 07:15, Main gate, a false match at 0.88', () => {
    const [you, ...more] = youAlerts(shift);
    expect(more).toHaveLength(0);
    expect(you).toMatchObject({ time: '07:15', place: 'Main gate' });
    expect(you.alert).toMatchObject({ truth: 'false', score: 0.88, kind: 'identity' });
  });

  test('the gate verifies You correctly under 1:1 or on-card templates: no alert', () => {
    expect(youAlerts({ ...shift, matching: 'one-to-one' })).toHaveLength(0);
    expect(youAlerts({ ...shift, processing: 'on-device' })).toHaveLength(0);
  });

  test('the alert about You is always your own call, and leaves the spot-check sample of the others unchanged', () => {
    const spot = { ...shift, review: 'spot' };
    const day = simulateDay(spot);
    const you = day.find((e) => e.alert?.id === 'you')!;
    const others = day.filter((e) => e.alert && e.alert.id !== 'you').map((e) => e.id);
    expect(callsNeeded(day, spot)).toEqual([you.id, ...others.filter((_, i) => i % 2 === 0)]);
    expect(callsNeeded(simulateDay(shift), shift)[0]).toBe(youAlerts(shift)[0].id);
  });

  test('with no human review, nothing waits, not even the alert about You', () => {
    const none = { ...shift, review: 'none' };
    expect(youAlerts(none)).toHaveLength(1);
    expect(callsNeeded(simulateDay(none), none)).toEqual([]);
  });
});
