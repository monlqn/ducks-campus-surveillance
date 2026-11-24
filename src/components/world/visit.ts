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

/** A link marked `seat=walk` (Play again, or a reload on foot) walks again, with the rules it carries. */
export function opensOnFoot(search: string): boolean {
  return new URLSearchParams(search).get('seat') === 'walk';
}

export interface Passerby {
  id: string;
  name: string;
  place: string;
}

/** Minutes either side of a person's moment in the day that they are out on campus, while You walk. */
const AROUND = 10;

/**
 * The named people out on campus while You walk: those whose moment in the day is near the walk's clock, at the place
 * it happens. You are never among them (You are the figure walking), nor anyone in the vendor's cloud.
 */
export function peopleAround(day: { time: string; place: string; who: { id: string; name: string }[] }[], clock: number): Passerby[] {
  const out = new Map<string, Passerby>();
  for (const e of day) {
    const [h, m] = e.time.split(':').map(Number);
    if (Math.abs(h * 60 + m - clock) > AROUND || e.place === 'Vendor cloud') continue;
    for (const p of e.who) if (p.id !== 'you' && !out.has(p.id)) out.set(p.id, { id: p.id, name: p.name, place: e.place });
  }
  return [...out.values()];
}

/** What a screen reader hears for the 3D campus, in each seat. */
export function worldLabel(view: 'top' | 'follow', cameras: number, place?: string): string {
  return view === 'follow'
    ? `Fictional campus, on foot: you walk in from the Main gate. ${cameras} cameras are watching.`
    : `Fictional campus seen from above: ${cameras} cameras active${place ? `; showing ${place}` : ''}.`;
}
