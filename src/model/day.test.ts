import { describe, expect, test } from 'vitest';
import { diffDays, eventRules, simulateDay } from './day';
import { ruleAnchor } from './engine';
import { model } from './model';
import { references } from './references';
import { roster } from './roster';

const ids = (cfg = model.defaults) => simulateDay(cfg).map((e) => e.id);

const optionByAnchor = new Map(
  model.variables.flatMap((v) => v.options.map((o) => [ruleAnchor(v.id, o.id), o] as const)),
);
const interactionIds = new Set(model.interactions.map((i) => i.id));
const flagIds = new Set(model.flags.map((f) => f.id));

describe('simulateDay', () => {
  test('defaults produce a full day', () => {
    const day = ids();
    expect(day.length).toBeGreaterThanOrEqual(4);
    expect(day).toContain('gate-1to1');
  });

  test('deterministic', () => {
    expect(simulateDay(model.defaults)).toEqual(simulateDay(model.defaults));
  });

  test('sorted by time', () => {
    const times = simulateDay({ ...model.defaults, matching: 'one-to-many', review: 'none' }).map((e) => e.time);
    expect(times).toEqual([...times].sort());
  });

  test('same-time events keep catalogue order', () => {
    const day = ids({ ...model.defaults, purpose: 'watchlist' });
    expect(day.indexOf('hector-alert')).toBeGreaterThanOrEqual(0);
    expect(day.indexOf('hector-alert')).toBeLessThan(day.indexOf('gain-instant-alerts'));
  });
});

describe('event rules', () => {
  test('ids are unique', () => {
    expect(new Set(eventRules.map((r) => r.id)).size).toBe(eventRules.length);
  });

  test('citations resolve', () => {
    for (const r of eventRules) {
      expect(r.cites.rules.length, r.id).toBeGreaterThan(0);
      for (const c of r.cites.rules) expect(optionByAnchor.has(c) || interactionIds.has(c), `${r.id}: ${c}`).toBe(true);
      for (const f of r.cites.flags ?? []) expect(flagIds.has(f), `${r.id}: ${f}`).toBe(true);
      for (const k of r.cites.refs ?? []) expect(k in references, `${r.id}: ${k}`).toBe(true);
    }
  });

  test('who resolves', () => {
    const people = new Set(roster.map((p) => p.id));
    for (const r of eventRules) for (const w of r.who) expect(people.has(w), `${r.id}: ${w}`).toBe(true);
  });

  test('every gain cites an option with positive EF', () => {
    for (const r of eventRules.filter((x) => x.outcome === 'gain')) {
      const ok = r.cites.rules.some((c) => (optionByAnchor.get(c)?.effects.EF ?? 0) > 0);
      expect(ok, r.id).toBe(true);
    }
  });

  test('every harm cites a negative effect or a flag', () => {
    for (const r of eventRules.filter((x) => x.outcome === 'harm')) {
      const ok =
        (r.cites.flags?.length ?? 0) > 0 ||
        r.cites.rules.some(
          (c) => interactionIds.has(c) || Object.values(optionByAnchor.get(c)?.effects ?? {}).some((n) => (n ?? 0) < 0),
        );
      expect(ok, r.id).toBe(true);
    }
  });

  test('lines carry no group labels or rates', () => {
    for (const r of eventRules) {
      expect(r.line, r.id).not.toMatch(/skin|dark|race|ethnic|%/i);
      expect(r.detail, r.id).not.toMatch(/%/);
    }
  });
});

describe('diffDays', () => {
  test('diff of identical days is empty', () => {
    const day = simulateDay(model.defaults);
    expect(diffDays(day, day)).toEqual({ added: [], removed: [] });
  });

  test('switching review none to all-appeal', () => {
    const prev = { ...model.defaults, matching: 'one-to-many', review: 'none' };
    const next = { ...prev, review: 'all-appeal' };
    const d = diffDays(simulateDay(prev), simulateDay(next));
    expect(d.added).toEqual(expect.arrayContaining(['ben-cleared', 'carla-corrected']));
    expect(d.removed.map((e) => e.id)).toEqual(expect.arrayContaining(['ben-stands', 'carla-absent', 'gain-no-checking']));
  });
});

describe('event text limits (break-ui)', () => {
  test('every event line is 140 characters or fewer, so the headline can always fit it', () => {
    const long = eventRules.filter((r) => r.line.length > 140).map((r) => `${r.id} (${r.line.length})`);
    expect(long).toEqual([]);
  });
});
