import { describe, expect, test } from 'vitest';
import { PLACE, camerasFor } from '@/components/console/campus';
import { model } from '@/model/model';
import { campusGraph, nearestNode, pathBetween, stepToward } from './path';
import { seenBy } from './sight';

const g = campusGraph();
const near = (place: string) => nearestNode(g, PLACE[place]);
const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('the walkable campus', () => {
  test('the places a visitor walks to are on the graph', () => {
    for (const p of ['Main gate', 'IS 201 classroom', 'Security office']) expect(dist(g.nodes[near(p)], PLACE[p]), p).toBeLessThan(0.5);
  });

  test('the graph is connected: the gate reaches the classroom and the Security office', () => {
    const seen = new Set([near('Main gate')]);
    const queue = [near('Main gate')];
    while (queue.length) {
      const n = queue.shift()!;
      for (const [a, b] of g.edges) for (const [x, y] of [[a, b], [b, a]]) if (x === n && !seen.has(y)) { seen.add(y); queue.push(y); }
    }
    expect(seen.has(near('IS 201 classroom'))).toBe(true);
    expect(seen.has(near('Security office'))).toBe(true);
  });

  test('a path runs from start to end along edges', () => {
    const p = pathBetween(g, near('Main gate'), near('IS 201 classroom'));
    expect(p[0]).toBe(near('Main gate'));
    expect(p[p.length - 1]).toBe(near('IS 201 classroom'));
    const has = (a: number, b: number) => g.edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    for (let i = 1; i < p.length; i++) expect(has(p[i - 1], p[i])).toBe(true);
  });

  test('stepToward moves by the distance asked and stops at the target', () => {
    expect(stepToward([0, 0], [3, 4], 1)).toEqual([0.6, 0.8]);
    expect(stepToward([0, 0], [3, 4], 10)).toEqual([3, 4]);
  });
});

describe('camera sight', () => {
  const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
  test('a gate camera sees the Main gate under 1:N and under 1:1', () => {
    expect(seenBy(PLACE['Main gate'], camerasFor(shift))).toBeDefined();
    expect(seenBy(PLACE['Main gate'], camerasFor({ ...shift, matching: 'one-to-one' }))).toBeDefined();
  });
  test('under 1:1 nothing watches the middle of the field', () => {
    expect(seenBy([22, 15], camerasFor({ ...shift, matching: 'one-to-one' }))).toBeUndefined();
  });
});
