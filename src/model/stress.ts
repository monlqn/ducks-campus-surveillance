// Dev-only stress fixtures for the console (break-ui). Each mode swaps the day and the scores at the same boundary the
// real data enters (simulateDay's rule list, evaluate's result), so the components are tested exactly as they ship.
// Every value is something the group could plausibly write into day.ts, roster.ts or model.ts; none of it ships:
// the console reads ?data= only when import.meta.env.DEV is true.
import { eventRules, simulateDay } from './day';
import type { Config, DayEvent, Result } from './types';

export type StressMode = 'demo' | 'worst' | 'empty' | 'one' | 'all';
export const STRESS_MODES: { id: StressMode; label: string }[] = [
  { id: 'demo', label: 'Demo data' },
  { id: 'worst', label: 'Worst case' },
  { id: 'empty', label: 'Empty' },
  { id: 'one', label: 'One' },
  { id: 'all', label: 'Every rule' },
];

export function stressModeFromUrl(search: string): StressMode {
  const v = new URLSearchParams(search).get('data');
  return STRESS_MODES.some((m) => m.id === v) ? (v as StressMode) : 'demo';
}

/** The day under a stress mode. Failures are spread over the first rows, the ones on screen. */
export function stressDay(mode: StressMode, config: Config): DayEvent[] {
  const day = simulateDay(config);
  if (mode === 'empty') return [];
  if (mode === 'one') return day.slice(0, 1);
  // Every rule fires: the realistic upper bound of the record (the group's rule list, conditions ignored).
  if (mode === 'all') return simulateDay(config, eventRules.map((r) => ({ ...r, when: {} })));
  if (mode !== 'worst') return day;
  return day.map((e, i) => {
    switch (i) {
      case 0: // a full Filipino name, the way a teammate would write it if they dropped the "First L." convention
        return { ...e, who: e.who.length ? [{ ...e.who[0], name: 'Maria Clarissa Dela Cruz-Villanueva' }] : e.who };
      case 1: // a line a teammate expands with a second clause: about 1.6x the longest line today (129 chars)
        return { ...e, line: 'Hector, a parent picking up his son after the science fair, triggers a watchlist alert because the vendor matched him to an old photo; it is a false alarm, and two guards are pulled from their posts for twenty minutes.' };
      case 2: // a precise place name instead of a short one
        return { ...e, place: 'College of Engineering Annex, Room 304 (shared computer lab)' };
      case 3: // a longer stamp
        return { ...e, stamp: 'WRONGLY MARKED ABSENT' };
      case 4: // nobody named: the record falls back to the place
        return { ...e, who: [] };
      default:
        return e;
    }
  });
}

/** Scores past both ends of the bar, the way a teammate raising an effect to ±20 would push them. */
export function stressResult(mode: StressMode, result: Result): Result {
  if (mode !== 'worst') return result;
  const keys = Object.keys(result.raw) as (keyof Result['raw'])[];
  const raw = { ...result.raw, [keys[0]]: -45, [keys[keys.length - 1]]: 135 };
  const scores = Object.fromEntries(keys.map((k) => [k, Math.max(0, Math.min(100, raw[k]))])) as Result['scores'];
  return { ...result, raw, scores };
}
