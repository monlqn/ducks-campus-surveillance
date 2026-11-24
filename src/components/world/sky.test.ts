import { describe, expect, test } from 'vitest';
import { sunFor } from './sky';

describe('the sun over the campus', () => {
  test('07:00 is low and warm', () => {
    const s = sunFor(7 * 60);
    expect(s.dir[1]).toBeLessThan(sunFor(12 * 60).dir[1] / 2);
    expect(s.warmth).toBeGreaterThan(0.5);
  });
  test('noon is high and neutral', () => {
    const s = sunFor(12 * 60);
    expect(s.warmth).toBeLessThan(0.1);
    expect(s.intensity).toBeGreaterThan(1.5);
    expect(s.lights).toBe(false);
  });
  test('21:00 is night: dim, and the windows and lamps are on', () => {
    const s = sunFor(21 * 60);
    expect(s.intensity).toBeLessThanOrEqual(0.15);
    expect(s.lights).toBe(true);
  });
  test('no clock is plain daylight', () => {
    expect(sunFor(undefined)).toEqual(sunFor(12 * 60));
  });
});
