import { describe, expect, test } from 'vitest';
import { eventRules } from '@/model/day';
import { model } from '@/model/model';
import { PLACE, ROUTES, along, camerasFor, rotPt } from './campus';

describe('campus geometry', () => {
  test('every event place has a map position', () => {
    for (const r of eventRules) expect(PLACE[r.place], `${r.id}: ${r.place}`).toBeDefined();
  });

  test('cameras follow the settings', () => {
    const wide = camerasFor({ ...model.defaults, matching: 'one-to-many', processing: 'cloud' });
    expect(wide).toHaveLength(12);
    for (const c of wide) expect(c.r).toBeGreaterThanOrEqual(1.8);
    const gate = camerasFor({ ...model.defaults, matching: 'one-to-one', processing: 'campus' });
    expect(gate).toHaveLength(3);
    for (const c of gate) expect(c.r).toBeLessThanOrEqual(1.5);
    for (const matching of ['one-to-one', 'one-to-many']) {
      const card = camerasFor({ ...model.defaults, matching, processing: 'on-device' });
      expect(card).toHaveLength(3);
      for (const c of card) expect(c.r).toBeLessThanOrEqual(1);
    }
  });

  test('four rotations return to the start', () => {
    let p: [number, number] = [3.5, 11];
    for (let i = 0; i < 4; i++) p = rotPt(p[0], p[1], 1);
    expect(p[0]).toBeCloseTo(3.5);
    expect(p[1]).toBeCloseTo(11);
  });

  test('along stays on the route', () => {
    for (const route of ROUTES) {
      expect(along(route, 0)).toEqual(route[0]);
      const end = along(route, 0.999);
      const last = route[route.length - 1];
      expect(Math.hypot(end[0] - last[0], end[1] - last[1])).toBeLessThan(0.1);
    }
  });
});
