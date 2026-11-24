import { describe, expect, test } from 'vitest';
import { crowdSize, roster } from './roster';

describe('roster', () => {
  test('roster has 28–32 people', () => {
    expect(roster.length).toBeGreaterThanOrEqual(28);
    expect(roster.length).toBeLessThanOrEqual(32);
  });

  test('ids are unique', () => {
    expect(new Set(roster.map((p) => p.id)).size).toBe(roster.length);
  });

  test('named cast', () => {
    const named = Object.fromEntries(roster.filter((p) => p.named).map((p) => [p.id, p]));
    expect(Object.keys(named).sort()).toEqual(['ana', 'ben', 'carla', 'dani', 'eli', 'gino', 'hector', 'ines', 'paolo', 'rico', 'you']);
    expect(named.ana.role).toBe('student');
    expect(named.ana.traits).toEqual({});
    expect(named.ben).toMatchObject({ role: 'student', traits: { masked: true } });
    expect(named.carla).toMatchObject({ role: 'student', traits: { higherErrorGroup: true } });
    expect(named.dani).toMatchObject({ role: 'student', traits: { optedOut: true } });
    expect(named.eli.role).toBe('student');
    expect(named.gino).toMatchObject({ role: 'visitor', traits: { minor: true } });
    expect(named.hector.role).toBe('visitor');
    expect(named.ines.role).toBe('faculty');
  });

  test('names are first name plus initial', () => {
    // "First L.", except the visitor, who is simply You
    for (const p of roster) expect(p.name, p.id).toMatch(p.id === 'you' ? /^You$/ : /^[A-Z][a-z]+ [A-Z]\.$/);
  });

  test('no person carries more than one sensitive trait', () => {
    for (const p of roster.filter((x) => x.named)) {
      const n = [p.traits.masked, p.traits.minor, p.traits.higherErrorGroup, p.traits.optedOut].filter(Boolean).length;
      expect(n, p.id).toBeLessThanOrEqual(1);
    }
  });

  test('crowdSize equals unnamed count', () => {
    expect(crowdSize()).toBe(roster.filter((p) => !p.named).length);
  });
});

describe('names (break-ui)', () => {
  test('every named person follows the short "First L." form the console is laid out for', () => {
    // the visitor is simply "You"
    const off = roster.filter((p) => p.named && p.id !== 'you' && !/^\p{Lu}\p{Ll}+ \p{Lu}\.$/u.test(p.name)).map((p) => p.name);
    expect(off).toEqual([]);
  });
});
