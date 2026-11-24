import { describe, expect, test } from 'vitest';
import { callsNeeded, simulateDay } from '@/model/day';
import { model } from '@/model/model';
import { initialShift, shiftReducer, type ShiftState } from './shift';
import { DAY_END, DAY_START, toMinutes } from './useDay';

const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
const day = simulateDay(shift);
const needed = callsNeeded(day, shift);
const reduce = shiftReducer(day, needed);
const timeOf = (id: string) => toMinutes(day.find((e) => e.id === id)!.time);

describe('shift reducer', () => {
  test('starts ready at 06:00 with no calls', () => {
    expect(initialShift(false)).toMatchObject({ clock: DAY_START, status: 'ready', calls: {} });
  });

  test('ticking stops at an alert the operator must decide, and waits', () => {
    let s = reduce(initialShift(false), { type: 'start' });
    expect(s.status).toBe('running');
    s = reduce(s, { type: 'tick', dt: 999 });
    expect(s.status).toBe('waiting');
    expect(s.waitingOn).toBe(needed[0]);
    expect(s.clock).toBe(timeOf(needed[0]));
    // a waiting shift does not move
    expect(reduce(s, { type: 'tick', dt: 5 })).toBe(s);
  });

  test('deciding records the call and resumes; the next tick stops at the next alert', () => {
    let s = reduce(reduce(initialShift(false), { type: 'start' }), { type: 'tick', dt: 999 });
    s = reduce(s, { type: 'decide', choice: 'confirm' });
    expect(s.calls[needed[0]]).toBe('confirm');
    expect(s.status).toBe('running');
    expect(s.waitingOn).toBeUndefined();
    s = reduce(s, { type: 'tick', dt: 999 });
    expect(s.waitingOn).toBe(needed[1]);
  });

  test('locked out: ticking never waits and reaches the end', () => {
    const locked = shiftReducer(day, []);
    let s = locked(initialShift(false), { type: 'start' });
    for (let i = 0; i < 50 && s.status === 'running'; i++) s = locked(s, { type: 'tick', dt: 1 });
    expect(s).toMatchObject({ status: 'ended', clock: DAY_END, calls: {} });
  });

  test('show whole day ends the shift and leaves undecided alerts undecided (they are actioned automatically)', () => {
    let s = reduce(reduce(initialShift(false), { type: 'start' }), { type: 'tick', dt: 999 });
    s = reduce(s, { type: 'decide', choice: 'review' });
    s = reduce(s, { type: 'showAll' });
    expect(s).toMatchObject({ status: 'ended', clock: DAY_END, waitingOn: undefined });
    expect(Object.keys(s.calls)).toEqual([needed[0]]);
  });

  test('restart clears the calls and returns to ready; start after the end replays from 06:00', () => {
    let s: ShiftState = reduce(reduce(reduce(initialShift(false), { type: 'start' }), { type: 'tick', dt: 999 }), { type: 'decide', choice: 'dismiss' });
    s = reduce(s, { type: 'restart' });
    expect(s).toMatchObject({ status: 'ready', clock: DAY_START, calls: {} });
    const ended = reduce(s, { type: 'showAll' });
    const again = reduce(ended, { type: 'start' });
    expect(again).toMatchObject({ status: 'running', clock: DAY_START, calls: {} });
  });

  test('pause holds the clock; start resumes', () => {
    let s = reduce(reduce(initialShift(false), { type: 'start' }), { type: 'tick', dt: 0.01 });
    s = reduce(s, { type: 'pause' });
    expect(s.status).toBe('paused');
    expect(reduce(s, { type: 'tick', dt: 1 })).toBe(s);
    expect(reduce(s, { type: 'start' }).status).toBe('running');
  });

  test('step mode (reduced motion): start jumps straight to the next alert; deciding jumps on, without ticks', () => {
    let s = reduce(initialShift(true), { type: 'start' });
    expect(s).toMatchObject({ status: 'waiting', waitingOn: needed[0], clock: timeOf(needed[0]) });
    for (const _ of needed) s = reduce(s, { type: 'decide', choice: 'dismiss' });
    expect(s).toMatchObject({ status: 'ended', clock: DAY_END });
    expect(Object.keys(s.calls)).toHaveLength(needed.length);
  });

  test('a shift started after an alert it must decide still stops at that alert, without turning the clock back', () => {
    const first = timeOf(needed[0]);
    let s = reduce(initialShift(false, first + 9, first), { type: 'start' });
    s = reduce(s, { type: 'tick', dt: 0.01 });
    expect(s).toMatchObject({ status: 'waiting', waitingOn: needed[0] });
    expect(s.clock).toBeGreaterThanOrEqual(first + 9);
    const step = reduce(initialShift(true, first + 9, first), { type: 'start' });
    expect(step).toMatchObject({ status: 'waiting', waitingOn: needed[0] });
  });
});

