// The fictional campus the console shows. Pure geometry: no React, no colours.
// A sprawling state-university layout drawn from common Philippine patterns: a long academic oval ringed by colleges,
// an entry avenue from the main gate, a sunken field with a flagpole, acacias along the oval, a lagoon, dorms and a
// market at the edges, and a jeepney loop. Deliberately not any real campus: no real map, landmark, name or mark.
import type { Config } from '@/model/types';

export type Pt = [number, number];

/** Grid unit in screen pixels. */
export const S = 26;

/** The academic oval: the road's centreline. Everything rotates around its centre. */
export const OVAL = { cx: 22, cy: 15, rx: 13, ry: 8 };

/** The campus line (the fence), in grid units. */
export const BOUNDS = { x0: 0, y0: 0, x1: 46, y1: 30 };

/** Rotate a grid point by r quarter turns around the oval's centre. */
export function rotPt(x: number, y: number, r: number): Pt {
  let dx = x - OVAL.cx;
  let dy = y - OVAL.cy;
  for (let i = 0; i < ((r % 4) + 4) % 4; i++) [dx, dy] = [-dy, dx];
  return [OVAL.cx + dx, OVAL.cy + dy];
}

/** Isometric projection of an (already rotated) grid point; z lifts it up. */
export function isoRaw(x: number, y: number, z = 0): Pt {
  return [(x - y) * S * 0.866, (x + y) * S * 0.5 - z * S];
}

export function ellipse(rx: number, ry: number, n = 64, cx = OVAL.cx, cy = OVAL.cy): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

/** A point on the oval at angle a (degrees; 0 = east, 90 = south in grid space), pushed `out` units off the road. */
export function onOval(a: number, out = 0): Pt {
  const r = (a * Math.PI) / 180;
  return [OVAL.cx + (OVAL.rx + out) * Math.cos(r), OVAL.cy + (OVAL.ry + out) * Math.sin(r)];
}

export interface Building {
  name: string;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  /** 1: named at every zoom; 2: named once the visitor zooms in. */
  label?: 1 | 2;
}

/**
 * A college on the oval: its front faces the road at angle a, `gap` units out, joined to the road by a spoke.
 * Returns the building and its spoke (road point, then front door).
 */
function college(name: string, a: number, w: number, d: number, h: number, label: 1 | 2, gap = 1.4): { b: Building; spoke: Pt[] } {
  const r = (a * Math.PI) / 180;
  const [ux, uy] = [Math.cos(r), Math.sin(r)];
  const front = onOval(a, gap);
  const reach = Math.min(Math.abs(ux) > 1e-6 ? w / 2 / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-6 ? d / 2 / Math.abs(uy) : Infinity);
  const [cx, cy] = [front[0] + ux * reach, front[1] + uy * reach];
  return { b: { name, x: cx - w / 2, y: cy - d / 2, w, d, h, label }, spoke: [onOval(a), front] };
}

// The colleges on the oval, clockwise from the north-west. Angles leave the north and south roads (270, 90) and the
// avenue's end (180) open.
const RING = {
  lecture: college('Lecture hall', 208, 4.5, 3, 2.2, 2, 2.2),
  is201: college('IS 201', 240, 4, 2.6, 3.2, 1),
  library: college('Library', 300, 4.4, 2.8, 2.6, 1, 2.2),
  engineering: college('Engineering', 330, 4, 3, 2.8, 2),
  admin: college('Admin', 0, 3, 6, 2.4, 1),
  canteen: college('Canteen', 30, 4.5, 2.4, 1.4, 1, 2.2),
  science: college('Science', 60, 4, 3, 3, 2),
  arts: college('Arts and letters', 120, 4.5, 2.8, 2.6, 2),
  gym: college('Gym', 150, 5, 2.8, 2.8, 1),
};

export const BUILDINGS: Building[] = [
  ...Object.values(RING).map((c) => c.b),
  { name: 'Clinic', x: 17.2, y: 3, w: 3, d: 2, h: 1.6, label: 2 },
  { name: 'Clock tower', x: 39.8, y: 14.5, w: 1, d: 1, h: 6.5 },
  { name: 'Security', x: 1.2, y: 11, w: 2.4, d: 1.8, h: 1.3, label: 2 },
  { name: 'Guardhouse', x: 0.2, y: 13.2, w: 0.9, d: 0.9, h: 0.9 },
  // the dorms, in the north-east corner
  { name: 'Dorms', x: 34.5, y: 0.8, w: 3.2, d: 2, h: 3.4, label: 1 },
  { name: 'Dorm 2', x: 38.5, y: 0.8, w: 3.2, d: 2, h: 3.4 },
  { name: 'Dorm 3', x: 38.5, y: 3.8, w: 3.2, d: 2, h: 3.4 },
  // the market stalls, in the south-west corner
  { name: 'Market', x: 0.8, y: 24.2, w: 1.5, d: 1.4, h: 0.9, label: 1 },
  { name: 'Stall 2', x: 3.6, y: 24.2, w: 1.5, d: 1.4, h: 0.9 },
  { name: 'Stall 3', x: 5.6, y: 24.2, w: 1.5, d: 1.4, h: 0.9 },
  { name: 'Stall 4', x: 7.6, y: 24.2, w: 1.5, d: 1.4, h: 0.9 },
];

/** The lagoon in the north-west: centre and radii. */
export const LAGOON = { cx: 6.5, cy: 3.4, rx: 4.2, ry: 2.2 };

const AVENUE: Pt[] = [[0, 15], [OVAL.cx - OVAL.rx, 15]];
const GATE2_ROAD: Pt[] = [[22, 0], [22, OVAL.cy - OVAL.ry]];
const GATE3_ROAD: Pt[] = [[22, OVAL.cy + OVAL.ry], [22, 30]];
const DORM_ROAD: Pt[] = [onOval(315), [36.1, 3.3], [41.8, 3.3]];
const MARKET_ROAD: Pt[] = [[3, 15], [3, 23.8]];

/** Roads: the entry avenue, the north and south gate roads, the dorm and market roads, then one spoke per college. */
export const SPOKES: Pt[][] = [
  AVENUE, GATE2_ROAD, GATE3_ROAD, DORM_ROAD, MARKET_ROAD,
  [[2.4, 15], [2.4, 12.8]], [[18.7, 5], [18.7, 7.26]],
  ...Object.values(RING).map((c) => c.spoke),
];

/** Spokes that carry a covered walkway: to the lecture hall, the library and the canteen. */
export const COVERED: Pt[][] = [RING.lecture.spoke, RING.library.spoke, RING.canteen.spoke];

/** The flagpole stands on the field, facing the avenue. */
export const FLAGPOLE: Pt = [11.6, 15];
/** The covered court beside the gym: x, y, width, depth, roof height. */
export const COURT = { x: 10.6, y: 19.4, w: 2.2, d: 1.5, roof: 1.4 };

const near = (a: number, list: number[], by: number) => list.some((b) => Math.abs(((a - b + 540) % 360) - 180) < by);

export const ACACIAS: Pt[] = [
  // a ring inside the oval, gapped where the flagpole looks down the avenue
  ...Array.from({ length: 34 }, (_, i) => (i * 360) / 34).filter((a) => !near(a, [180], 14)).map((a) => onOval(a, -1.3)),
  // both sides of the avenue
  ...[1.5, 4.5, 6.5, 8].flatMap((x): Pt[] => [[x, 13.4], [x, 16.6]]),
  // round the lagoon and the corners
  [1.4, 1.2], [11.6, 2], [11.2, 5.4], [1.2, 7.8], [44.6, 8], [44.4, 12.4], [44.6, 27.6], [32, 28.6], [16, 28.6], [10.4, 27.2], [26.4, 1.2], [31.4, 1],
];

export const JEEPNEY_STOP: Pt = [9.4, 13.2];
export const VENDOR_CLOUD: Pt = [30, -10];

/** Where each event place sits on the campus. Every event place must be here (tested). */
export const PLACE: Record<string, Pt> = {
  'Main gate': [0, 15], 'Gate 2': [22, 0], 'Gate 3': [22, 30],
  'IS 201 classroom': RING.is201.spoke[1], 'Lecture hall': RING.lecture.spoke[1], 'Canteen': RING.canteen.spoke[1],
  'Security office': [2.4, 12.9],
  // the admin building's offices, along its face to the oval
  'ID office': [36.2, 13], 'Registrar': [36.2, 14.2], 'Student affairs': [36.2, 15.6], 'Data Protection Office': [36.2, 17],
  'Campus servers': [40.6, 17.4],
  'Vendor cloud': VENDOR_CLOUD,
};

export interface Cam {
  x: number;
  y: number;
  /** Facing direction in degrees, grid space. */
  dir: number;
  /** Reach in grid units. */
  r: number;
  /** Half-angle of the cone in degrees. */
  spread: number;
}

/** A camera at a college's door, looking back down its spoke to the oval. */
const atDoor = (c: { spoke: Pt[] }, r = 2.4): Cam => {
  const [[ax, ay], [bx, by]] = c.spoke;
  return { x: bx, y: by, dir: (Math.atan2(ay - by, ax - bx) * 180) / Math.PI, r, spread: 42 };
};

/**
 * Cameras the settings imply. 1:N identification puts cameras across the whole campus;
 * 1:1 verification needs only gate checkpoints; templates on the student's card allow gate card readers only.
 */
export function camerasFor(c: Config): Cam[] {
  const gates: Cam[] = [
    { x: 0.3, y: 14.6, dir: 0, r: 2, spread: 40 },
    { x: 22.4, y: 0.3, dir: 90, r: 2, spread: 40 },
    { x: 22.4, y: 29.7, dir: -90, r: 2, spread: 40 },
  ];
  if (c.processing === 'on-device') return gates.map((g) => ({ ...g, r: 0.9, spread: 25 }));
  if (c.matching === 'one-to-one') return gates.map((g) => ({ ...g, r: 1.4, spread: 28 }));
  return [
    ...gates.map((g) => ({ ...g, r: 4, spread: 48 })),
    // the field, watched from all four sides of the oval
    { x: 9.8, y: 15.6, dir: -5, r: 4.6, spread: 46 },
    { x: 22, y: 7.6, dir: 90, r: 5, spread: 50 },
    { x: 22, y: 22.4, dir: -90, r: 5, spread: 50 },
    { x: 34.2, y: 15.4, dir: 180, r: 4.6, spread: 46 },
    // every college door
    ...[RING.lecture, RING.is201, RING.library, RING.engineering, RING.canteen, RING.science, RING.arts, RING.gym].map((k) => atDoor(k)),
    { x: 36, y: 14.4, dir: 180, r: 2.4, spread: 42 },
    // the avenue, the market, the dorms and the lagoon path
    { x: 5, y: 14.6, dir: 0, r: 3.4, spread: 40 },
    { x: 3.4, y: 22.8, dir: 90, r: 2.4, spread: 45 },
    { x: 36.4, y: 3.7, dir: 0, r: 2.6, spread: 40 },
    { x: 10.8, y: 6.4, dir: -150, r: 3, spread: 40 },
  ];
}

/** Grid points outlining a camera's cone. */
export function conePoints(c: Cam): Pt[] {
  const out: Pt[] = [[c.x, c.y]];
  for (let a = c.dir - c.spread; a <= c.dir + c.spread; a += 6) {
    const r = (a * Math.PI) / 180;
    out.push([c.x + Math.cos(r) * c.r, c.y + Math.sin(r) * c.r]);
  }
  return out;
}

const ovalLoop = ellipse(OVAL.rx, OVAL.ry, 48);
export const OVAL_ROUTE: Pt[] = [...ovalLoop, ovalLoop[0]];
const lagoonLoop = ellipse(LAGOON.rx + 0.7, LAGOON.ry + 0.6, 24, LAGOON.cx, LAGOON.cy);

/** Walking routes for the crowd. */
export const ROUTES: Pt[][] = [
  OVAL_ROUTE,
  [...OVAL_ROUTE].reverse(),
  AVENUE,
  [...AVENUE].reverse(),
  GATE2_ROAD,
  [...GATE3_ROAD].reverse(),
  DORM_ROAD,
  [...DORM_ROAD].reverse(),
  MARKET_ROAD,
  [...lagoonLoop, lagoonLoop[0]],
  ...Object.values(RING).map((c) => c.spoke),
];

/** Position a fraction f (wraps) of the way along a route. */
/** Each route's segment lengths, worked out once (the crowd reads them every frame). */
export const ROUTE_SEGS: number[][] = ROUTES.map((r) => r.slice(1).map((p, i) => Math.hypot(p[0] - r[i][0], p[1] - r[i][1])));

/** The point a fraction f (wrapping) of the way along a route, written into `out`: no allocation, for per-frame use. */
export function alongInto(out: [number, number], route: Pt[], seg: number[], f: number): [number, number] {
  let total = 0;
  for (const s of seg) total += s;
  let d = (((f % 1) + 1) % 1) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const t = seg[i] === 0 ? 0 : d / seg[i];
      out[0] = route[i][0] + (route[i + 1][0] - route[i][0]) * t;
      out[1] = route[i][1] + (route[i + 1][1] - route[i][1]) * t;
      return out;
    }
    d -= seg[i];
  }
  out[0] = route[route.length - 1][0];
  out[1] = route[route.length - 1][1];
  return out;
}

export function along(route: Pt[], f: number): Pt {
  const seg = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
  return alongInto([0, 0], route, seg, f);
}

/** Each walking route's length in grid units, so a walker's steps match the ground it covers. */
export const ROUTE_LENGTHS: number[] = ROUTES.map((r) => r.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0));

/**
 * The camera that sees a place under these rules, numbered as the console lists them (1 = first), or none. A camera
 * sees a place inside its cone's reach and angle; one standing right at the place sees it whichever way it faces.
 */
export function cameraFor(c: Config, place: string): { cam: Cam; number: number } | undefined {
  const p = PLACE[place];
  if (!p || place === 'Vendor cloud') return undefined;
  let best: { cam: Cam; number: number; d: number } | undefined;
  camerasFor(c).forEach((cam, i) => {
    const d = Math.hypot(p[0] - cam.x, p[1] - cam.y);
    const off = Math.abs((((Math.atan2(p[1] - cam.y, p[0] - cam.x) * 180) / Math.PI - cam.dir + 540) % 360) - 180);
    const sees = d <= cam.r + 0.4 && (d < 1 || off <= cam.spread + 12);
    if (sees && (!best || d < best.d)) best = { cam, number: i + 1, d };
  });
  return best && { cam: best.cam, number: best.number };
}

/**
 * The light over the campus at a clock time (minutes after midnight): `night` darkens it, `warm` tints it at sunrise
 * and sunset. No time (the whole day at a glance) is plain daylight.
 */
export function daylight(clock: number | undefined): { night: number; warm: number } {
  if (clock === undefined) return { night: 0, warm: 0 };
  const h = clock / 60;
  const ramp = (from: number, to: number) => Math.min(1, Math.max(0, (h - from) / (to - from)));
  const night = h < 7 ? 0.2 * (1 - ramp(6, 6.6)) : 0.45 * ramp(18.8, 20);
  const warm = h < 12 ? 0.14 * (1 - ramp(6, 7.6)) : 0.26 * ramp(16.4, 18) * (1 - ramp(18.6, 20));
  return { night: +night.toFixed(3), warm: +warm.toFixed(3) };
}
