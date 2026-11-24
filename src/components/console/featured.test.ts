import { describe, expect, test } from 'vitest';
import { model } from '@/model/model';
import { stressDay } from '@/model/stress';
import type { DayEvent } from '@/model/types';
import { featuredEvent } from './useDay';

const config = { ...model.defaults, purpose: 'watchlist' };

describe('featuredEvent', () => {
  test('at rest the map features a harm that happened to a person, so someone is on screen', () => {
    const day = stressDay('all', config);
    const f = featuredEvent(day)!;
    expect(f.outcome).toBe('harm');
    expect(f.who.length).toBeGreaterThan(0);
  });

  test('falls back to any harm, then the first event, then nothing', () => {
    const noPerson = { ...stressDay('all', config)[0], outcome: 'harm', who: [] } as DayEvent;
    const calm = { ...noPerson, outcome: 'help' } as DayEvent;
    expect(featuredEvent([calm, noPerson])).toBe(noPerson);
    expect(featuredEvent([calm])).toBe(calm);
    expect(featuredEvent([])).toBeUndefined();
  });
});
