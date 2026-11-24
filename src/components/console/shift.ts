// The operator's shift, as a pure state machine: the clock runs from 06:00 to midnight and stops at every alert the
// operator must decide; a call resumes it. Reduced motion uses step mode: no running clock, the shift jumps from alert
// to alert. React state lives in useDay; this file has no React.
import type { Choice, DayEvent } from '@/model/types';

export const DAY_START = 6 * 60;
export const DAY_END = 24 * 60;
/** Seconds the whole day takes to play. */
export const PLAY_SECONDS = 40;

export const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

export interface ShiftState {
  /** Minutes after midnight. */
  clock: number;
  status: 'ready' | 'running' | 'paused' | 'waiting' | 'ended';
  /** The operator's call on each alert decided so far, by event id. */
  calls: Record<string, Choice>;
  /** The alert the shift is stopped at. */
  waitingOn?: string;
  /** Step mode: no running clock (reduced motion). */
  step: boolean;
  /** Where this shift's alerts start: those from here on wait for the operator (06:00, or the gate at 07:15). */
  from: number;
}

export type ShiftAction =
  | { type: 'start' }
  | { type: 'pause' }
  | { type: 'tick'; dt: number }
  | { type: 'decide'; choice: Choice }
  | { type: 'showAll' }
  | { type: 'restart' }
  | { type: 'next' }
  | { type: 'restartAt'; clock: number; from?: number };

/** A shift whose clock starts at `clock` (where the walk left it) and whose alerts count from `from` (default: the same). */
export function initialShift(step: boolean, clock = DAY_START, from = clock): ShiftState {
  return { clock, status: 'ready', calls: {}, step, from };
}

/** The reducer for a day and the alerts in it the operator must decide (event ids, from callsNeeded). */
export function shiftReducer(day: DayEvent[], needed: string[]) {
  const time = new Map(day.map((e) => [e.id, toMinutes(e.time)]));
  const pending = needed.filter((id) => time.has(id)).map((id) => ({ id, at: time.get(id)! })).sort((a, b) => a.at - b.at);

  /**
   * The first undecided alert from the start of this shift on. A shift may start after an alert it must decide (the
   * visitor walked past 07:15 before taking the desk): that alert still waits, at once, and the clock is not turned back.
   */
  const nextAlert = (s: ShiftState) => pending.find((p) => p.at >= Math.min(s.from, s.clock) && !s.calls[p.id]);

  /** Step mode: jump to the next alert, or to the end. */
  const jump = (s: ShiftState): ShiftState => {
    const n = nextAlert(s);
    return n
      ? { ...s, clock: Math.max(s.clock, n.at), status: 'waiting', waitingOn: n.id }
      : { ...s, clock: DAY_END, status: 'ended', waitingOn: undefined };
  };

  return (s: ShiftState, a: ShiftAction): ShiftState => {
    switch (a.type) {
      case 'start': {
        if (s.status === 'running' || s.status === 'waiting') return s;
        const from = s.status === 'ended' ? { ...initialShift(s.step, s.from) } : s;
        return from.step ? jump(from) : { ...from, status: 'running' };
      }
      case 'pause':
        return s.status === 'running' ? { ...s, status: 'paused' } : s;
      case 'tick': {
        if (s.status !== 'running') return s;
        const to = Math.min(DAY_END, s.clock + (a.dt * (DAY_END - DAY_START)) / PLAY_SECONDS);
        const n = nextAlert(s);
        if (n && n.at <= to) return { ...s, clock: Math.max(s.clock, n.at), status: 'waiting', waitingOn: n.id };
        return to >= DAY_END ? { ...s, clock: DAY_END, status: 'ended' } : { ...s, clock: to };
      }
      case 'decide': {
        if (s.status !== 'waiting' || !s.waitingOn) return s;
        const decided: ShiftState = { ...s, calls: { ...s.calls, [s.waitingOn]: a.choice }, waitingOn: undefined, status: 'running' };
        return s.step ? jump(decided) : decided;
      }
      case 'next':
        return s.step && s.status !== 'waiting' && s.status !== 'ended' ? jump(s) : s;
      case 'showAll':
        return { ...s, clock: DAY_END, status: 'ended', waitingOn: undefined };
      case 'restart':
        return initialShift(s.step, s.from);
      case 'restartAt':
        return initialShift(s.step, a.clock, a.from ?? a.clock);
    }
  };
}
