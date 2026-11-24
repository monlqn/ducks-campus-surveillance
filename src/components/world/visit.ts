// The visit, in two seats: first on foot as You (the watched), then at the CampusID desk (the watcher). The walk has
// its own short clock (07:10 to 07:29 at most); the shift at the desk starts where the walk left it, never before the
// gate scan at 07:15. Pure: no React.

export type Seat = 'walk' | 'desk';

export interface VisitState {
  seat: Seat;
  /** Minutes after midnight, while on foot. */
  walkClock: number;
  /** How many times a camera caught You on the way. */
  catches: number;
  /** You have been through the Main gate (or skipped past it). */
  gatePassed: boolean;
}

export type VisitAction =
  | { type: 'walk'; dt: number }
  | { type: 'gate' }
  | { type: 'caught' }
  | { type: 'takeDesk' }
  | { type: 'again' }
  | { type: 'rulesChanged' };

export const WALK_START = 7 * 60 + 10;
export const GATE_TIME = 7 * 60 + 15;
/** The walk clock stops here, before the first alert the operator may have to decide (Ben, 07:30). */
export const WALK_STOP = 7 * 60 + 29;
/** Minutes of day per second of walking. */
const WALK_RATE = 1;

/** A bare first visit starts on foot; a link that carries rules opens at the desk. */
export function initialVisit(opensAtDesk: boolean): VisitState {
  return opensAtDesk
    ? { seat: 'desk', walkClock: GATE_TIME, catches: 0, gatePassed: true }
    : { seat: 'walk', walkClock: WALK_START, catches: 0, gatePassed: false };
}

export function visitReducer(s: VisitState, a: VisitAction): VisitState {
  switch (a.type) {
    case 'walk':
      return s.seat === 'walk' ? { ...s, walkClock: Math.min(WALK_STOP, s.walkClock + a.dt * WALK_RATE) } : s;
    case 'gate':
      return s.gatePassed ? s : { ...s, gatePassed: true, walkClock: Math.max(s.walkClock, GATE_TIME) };
    case 'caught':
      return { ...s, catches: s.catches + 1 };
    case 'takeDesk':
      return { ...s, seat: 'desk', gatePassed: true };
    case 'again':
      return initialVisit(false);
    case 'rulesChanged':
      return s;
  }
}

/** Where the shift's clock starts: at the gate scan, or later if the walk went on. */
export function shiftStartClock(s: VisitState): number {
  return Math.max(s.walkClock, GATE_TIME);
}
