// The day's clock as React state over the shift reducer (shift.ts): a rAF loop ticks it while the shift runs and
// grows `walk` for the walkers. Reduced motion uses step mode: no loop, the shift jumps from alert to alert.
import { useCallback, useEffect, useReducer, useState } from 'react';
import type { Choice, DayEvent } from '@/model/types';
import { DAY_END, DAY_START, initialShift, shiftReducer, toMinutes } from './shift';

export { DAY_END, DAY_START, toMinutes };

export const formatClock = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface Options {
  /** 'ready': at 06:00, waiting for Start (the operator's shift). 'ended': the whole day shown. */
  open?: 'ready' | 'ended';
  /** Where the shift's clock starts (06:00 unless given). */
  from?: number;
}

/** The shift over this day; `needed` are the alerts the operator must decide (callsNeeded). */
export function useDay(day: DayEvent[] = [], needed: string[] = [], { open = 'ended', from = DAY_START }: Options = {}) {
  const [state, dispatch] = useReducer(shiftReducer(day, needed), undefined, () => {
    const s = initialShift(prefersReducedMotion(), from);
    return open === 'ended' ? { ...s, clock: DAY_END, status: 'ended' as const } : s;
  });
  /** Grows while the shift runs; drives the walkers and the jeepney. */
  const [walk, setWalk] = useState(0);
  const running = state.status === 'running';

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setWalk((w) => w + dt * 0.04);
      dispatch({ type: 'tick', dt });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const start = useCallback(() => dispatch({ type: 'start' }), []);
  const pause = useCallback(() => dispatch({ type: 'pause' }), []);
  const decide = useCallback((choice: Choice) => dispatch({ type: 'decide', choice }), []);
  const showAll = useCallback(() => dispatch({ type: 'showAll' }), []);
  const restart = useCallback(() => dispatch({ type: 'restart' }), []);
  const next = useCallback(() => dispatch({ type: 'next' }), []);
  const restartAt = useCallback((clock: number, from?: number) => dispatch({ type: 'restartAt', clock, from }), []);

  return {
    clock: state.clock,
    status: state.status,
    calls: state.calls,
    waitingOn: state.waitingOn,
    step: state.step,
    playing: running,
    ended: state.status === 'ended',
    walk,
    start,
    /** Kept for the current console: start (or replay) the day. */
    play: start,
    pause,
    decide,
    showAll,
    restart,
    restartAt,
    next,
  };
}

/**
 * The event the console features when the whole day is shown: the first harm that happened to a person (so someone
 * stands on the map, and a camera may show them), else the first harm, else the first event.
 */
export function featuredEvent(day: DayEvent[]): DayEvent | undefined {
  return day.find((e) => e.outcome === 'harm' && e.who.length > 0) ?? day.find((e) => e.outcome === 'harm') ?? day[0];
}
