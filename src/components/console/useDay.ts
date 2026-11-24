// The day's clock: shows the whole day by default; "play" replays it from 06:00 to midnight.
import { useCallback, useEffect, useState } from 'react';
import type { DayEvent } from '@/model/types';

export const DAY_START = 6 * 60;
export const DAY_END = 24 * 60;
const PLAY_SECONDS = 40;

export const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const formatClock = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useDay() {
  const [clock, setClock] = useState(DAY_END);
  const [playing, setPlaying] = useState(false);
  /** Grows while playing; drives the walkers and the jeepney. */
  const [walk, setWalk] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setWalk((w) => w + dt * 0.04);
      setClock((c) => {
        const next = c + (dt * (DAY_END - DAY_START)) / PLAY_SECONDS;
        if (next >= DAY_END) {
          setPlaying(false);
          return DAY_END;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const play = useCallback(() => {
    if (prefersReducedMotion()) {
      setPlaying(false);
      setClock(DAY_END);
      return;
    }
    setClock((c) => (c >= DAY_END ? DAY_START : c));
    setPlaying(true);
  }, []);
  const pause = useCallback(() => setPlaying(false), []);
  const showAll = useCallback(() => {
    setPlaying(false);
    setClock(DAY_END);
  }, []);

  return { clock, playing, walk, play, pause, showAll, ended: clock >= DAY_END };
}

/**
 * The event the console features when the whole day is shown: the first harm that happened to a person (so someone
 * stands on the map, and a camera may show them), else the first harm, else the first event.
 */
export function featuredEvent(day: DayEvent[]): DayEvent | undefined {
  return day.find((e) => e.outcome === 'harm' && e.who.length > 0) ?? day.find((e) => e.outcome === 'harm') ?? day[0];
}
