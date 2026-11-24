import { describe, expect, test } from 'vitest';
import { initialShift } from '@/components/console/shift';
import { GATE_TIME, WALK_START, WALK_STOP, initialVisit, shiftStartClock, visitReducer, type VisitState } from './visit';

const at = (h: number, m: number) => h * 60 + m;

describe('the visit: two seats', () => {
  test('a first visit starts on foot at 07:10, outside the gate', () => {
    expect(initialVisit(false)).toEqual({ seat: 'walk', walkClock: WALK_START, catches: 0, gatePassed: false });
    expect([WALK_START, GATE_TIME, WALK_STOP]).toEqual([at(7, 10), at(7, 15), at(7, 29)]);
  });

  test('a link with rules opens at the desk', () => {
    expect(initialVisit(true).seat).toBe('desk');
  });

  test('walking moves the clock, one minute of day per second, and never past 07:29', () => {
    let s = visitReducer(initialVisit(false), { type: 'walk', dt: 2 });
    expect(s.walkClock).toBeCloseTo(at(7, 12));
    s = visitReducer(s, { type: 'walk', dt: 999 });
    expect(s.walkClock).toBe(WALK_STOP);
  });

  test('passing the gate is at 07:15 at the earliest; catches are counted', () => {
    let s = visitReducer(initialVisit(false), { type: 'gate' });
    expect(s.gatePassed).toBe(true);
    expect(s.walkClock).toBeGreaterThanOrEqual(GATE_TIME);
    s = visitReducer(visitReducer(s, { type: 'caught' }), { type: 'caught' });
    expect(s.catches).toBe(2);
  });

  test('taking the desk (or skipping) moves to seat 2 and counts as passing the gate', () => {
    const s = visitReducer(initialVisit(false), { type: 'takeDesk' });
    expect(s).toMatchObject({ seat: 'desk', gatePassed: true });
  });

  test('a rule change at the desk keeps the desk; play again goes back on foot', () => {
    const desk = visitReducer(initialVisit(false), { type: 'takeDesk' });
    expect(visitReducer(desk, { type: 'rulesChanged' }).seat).toBe('desk');
    expect(visitReducer(desk, { type: 'again' })).toEqual(initialVisit(false));
  });

  test('the shift starts at 07:15, or later if the walk went on', () => {
    const v = (walkClock: number): VisitState => ({ seat: 'desk', walkClock, catches: 0, gatePassed: true });
    expect(shiftStartClock(v(at(7, 12)))).toBe(GATE_TIME);
    expect(shiftStartClock(v(at(7, 20)))).toBe(at(7, 20));
  });

  test('a shift can start at a given clock', () => {
    expect(initialShift(false, GATE_TIME)).toMatchObject({ clock: GATE_TIME, status: 'ready' });
  });
});
