// The promises the console design makes about the simulated day.
import { describe, expect, test } from 'vitest';
import { simulateDay } from './day';
import { model } from './model';
import type { Config } from './types';

const ids = (cfg: Config) => simulateDay(cfg).map((e) => e.id);
const outcomes = (cfg: Config) => new Set(simulateDay(cfg).map((e) => e.outcome));
const preset = (id: string) => model.presets.find((p) => p.id === id)!.config;

describe('the simulated day', () => {
  test('each preset has a harm and a help-or-gain', () => {
    for (const p of model.presets) {
      const o = outcomes(p.config);
      expect(o.has('harm'), p.id).toBe(true);
      expect(o.has('help') || o.has('gain'), p.id).toBe(true);
    }
  });

  test('every variable changes the day somewhere', () => {
    const bases = [model.defaults, ...model.presets.map((p) => p.config)];
    for (const v of model.variables) {
      const changes = bases.some((base) => {
        const days = v.options.map((o) => ids({ ...base, [v.id]: o.id }).join(','));
        return new Set(days).size > 1;
      });
      expect(changes, v.id).toBe(true);
    }
  });

  test('on-device suppresses camera-wide events', () => {
    const day = ids({ ...model.defaults, matching: 'one-to-many', processing: 'on-device' });
    for (const id of ['dani-scanned', 'gino-misread', 'video-offsite']) expect(day).not.toContain(id);
  });

  test('delete makes the appeal unprovable', () => {
    const day = ids({ ...model.defaults, review: 'all-appeal', retention: 'delete' });
    expect(day).toContain('carla-unprovable');
    expect(day).not.toContain('carla-corrected');
  });

  test('review decides what happens to Ben after a false match', () => {
    const base = { ...model.defaults, matching: 'one-to-many' };
    const byReview = { none: 'ben-stands', spot: 'ben-late', 'all-appeal': 'ben-cleared' } as const;
    for (const [review, expected] of Object.entries(byReview)) {
      const ben = ids({ ...base, review }).filter((id) => id.startsWith('ben-'));
      expect(ben, review).toEqual([expected]);
    }
  });

  test('privacy-friendly settings help someone', () => {
    expect(outcomes(preset('privacy-first')).has('help')).toBe(true);
  });

  test('invasive settings gain something', () => {
    expect(outcomes(preset('security-max')).has('gain')).toBe(true);
  });
});
