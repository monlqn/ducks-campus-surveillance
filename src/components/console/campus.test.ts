import { describe, expect, test } from 'vitest';
import { eventRules } from '@/model/day';
import { model } from '@/model/model';
import { BOUNDS, BUILDINGS, OVAL, PLACE, ROUTES, ROUTE_SEGS, along, alongInto, cameraFor, camerasFor, daylight, rotPt } from './campus';

describe('campus geometry', () => {
  test('every event place has a map position', () => {
    for (const r of eventRules) expect(PLACE[r.place], `${r.id}: ${r.place}`).toBeDefined();
  });

  test('cameras follow the settings', () => {
    const wide = camerasFor({ ...model.defaults, matching: 'one-to-many', processing: 'cloud' });
    expect(wide).toHaveLength(20);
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

  test('the campus is a sprawl: a wide oval ringed by a dozen and more buildings', () => {
    expect(OVAL.rx).toBeGreaterThanOrEqual(12);
    expect(BUILDINGS.length).toBeGreaterThanOrEqual(18);
    expect(BOUNDS.x1 - BOUNDS.x0).toBeGreaterThanOrEqual(40);
  });

  test('no two buildings overlap', () => {
    for (const [i, a] of BUILDINGS.entries())
      for (const b of BUILDINGS.slice(i + 1)) {
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.d <= b.y || b.y + b.d <= a.y;
        expect(apart, `${a.name} / ${b.name}`).toBe(true);
      }
  });

  test('no building sits on the oval road', () => {
    // every corner and edge midpoint stays clear of the road's outer edge
    const outside = (x: number, y: number) => ((x - OVAL.cx) / (OVAL.rx + 0.6)) ** 2 + ((y - OVAL.cy) / (OVAL.ry + 0.6)) ** 2 > 1;
    for (const b of BUILDINGS)
      for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.d], [b.x + b.w, b.y + b.d], [b.x + b.w / 2, b.y], [b.x + b.w / 2, b.y + b.d], [b.x, b.y + b.d / 2], [b.x + b.w, b.y + b.d / 2]])
        expect(outside(x, y), b.name).toBe(true);
  });

  test('every place and building is inside the campus line', () => {
    const inside = ([x, y]: [number, number]) => x >= BOUNDS.x0 - 0.5 && x <= BOUNDS.x1 + 0.5 && y >= BOUNDS.y0 - 0.5 && y <= BOUNDS.y1 + 0.5;
    for (const [name, p] of Object.entries(PLACE)) if (name !== 'Vendor cloud') expect(inside(p), name).toBe(true);
    for (const b of BUILDINGS) expect(inside([b.x, b.y]) && inside([b.x + b.w, b.y + b.d]), b.name).toBe(true);
  });

  test('cameraFor names the camera that sees a place, which depends on the rules', () => {
    const gateOnly = { ...model.defaults, matching: 'one-to-one', processing: 'campus' };
    const everywhere = { ...model.defaults, matching: 'one-to-many', processing: 'cloud' };
    expect(cameraFor(gateOnly, 'Gate 2')).toBeDefined();
    expect(cameraFor(gateOnly, 'IS 201 classroom')).toBeUndefined();
    expect(cameraFor(everywhere, 'IS 201 classroom')).toBeDefined();
    expect(cameraFor(everywhere, 'Canteen')).toBeDefined();
    expect(cameraFor(gateOnly, 'Registrar')).toBeUndefined();
    expect(cameraFor(everywhere, 'Vendor cloud')).toBeUndefined();
    const n = cameraFor(everywhere, 'Gate 2')!.number;
    expect(n).toBeGreaterThanOrEqual(1);
  });

  test('daylight: dark at night, clear at noon and when the whole day is shown', () => {
    expect(daylight(21 * 60).night).toBeGreaterThan(0.3);
    expect(daylight(12 * 60).night).toBe(0);
    expect(daylight(12 * 60).warm).toBe(0);
    expect(daylight(6 * 60 + 10).warm).toBeGreaterThan(0);
    expect(daylight(18 * 60).warm).toBeGreaterThan(0);
    expect(daylight(undefined)).toEqual({ night: 0, warm: 0 });
  });
});

describe('alongInto (the crowd, every frame, without allocating)', () => {
  test('writes the same point as along into the array it is given', () => {
    const out: [number, number] = [0, 0];
    for (const [r, route] of ROUTES.entries()) {
      for (const f of [0, 0.25, 0.5, 0.999, 1.3, -0.2]) {
        const back = alongInto(out, route, ROUTE_SEGS[r], f);
        expect(back).toBe(out);
        expect(out[0]).toBeCloseTo(along(route, f)[0]);
        expect(out[1]).toBeCloseTo(along(route, f)[1]);
      }
    }
  });
});
