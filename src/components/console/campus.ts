// The fictional campus the console shows. Pure geometry: no React, no colours.
// Inspired by common Philippine campus patterns (academic oval, jeepney loop, sunken field, acacias);
// deliberately not any real campus.
import type { Config } from '@/model/types';

export type Pt = [number, number];

/** Grid unit in screen pixels. */
export const S = 26;
/** Centre the campus rotates around. */
const CX = 12;
const CY = 9;

/** Rotate a grid point by r quarter turns around the campus centre. */
export function rotPt(x: number, y: number, r: number): Pt {
  let dx = x - CX;
  let dy = y - CY;
  for (let i = 0; i < ((r % 4) + 4) % 4; i++) [dx, dy] = [-dy, dx];
  return [CX + dx, CY + dy];
}

/** Isometric projection of an (already rotated) grid point; z lifts it up. */
export function isoRaw(x: number, y: number, z = 0): Pt {
  return [(x - y) * S * 0.866, (x + y) * S * 0.5 - z * S];
}

export const OVAL = { cx: 12, cy: 9, rx: 7.5, ry: 5.2 };

export function ellipse(rx: number, ry: number, n = 48): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [OVAL.cx + Math.cos(a) * rx, OVAL.cy + Math.sin(a) * ry];
  });
}

export interface Building {
  name: string;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  label?: boolean;
}

export const BUILDINGS: Building[] = [
  { name: 'Lecture hall', x: 3, y: 1.5, w: 4.5, d: 3, h: 2.2, label: true },
  { name: 'IS 201', x: 9.5, y: 0.8, w: 4, d: 2.6, h: 3.2, label: true },
  { name: 'Library', x: 16, y: 0.8, w: 4, d: 2.6, h: 2.6, label: true },
  { name: 'Admin', x: 21, y: 6, w: 2.6, d: 5, h: 2.4, label: true },
  { name: 'Clock tower', x: 21.4, y: 4.6, w: 1, d: 1, h: 6.5 },
  { name: 'Canteen', x: 16.5, y: 15, w: 4.5, d: 2.4, h: 1.4, label: true },
  { name: 'Gym', x: 8, y: 15.2, w: 5, d: 2.6, h: 2.8, label: true },
  { name: 'Security', x: 1.2, y: 11.5, w: 2.4, d: 1.8, h: 1.3, label: true },
  { name: 'Dorm', x: 1.2, y: 14.8, w: 4, d: 2.5, h: 3.4, label: true },
  { name: 'Guardhouse', x: -0.9, y: 7.4, w: 0.9, d: 0.9, h: 0.9 },
];

/** Roads from the oval to each building and gate. */
export const SPOKES: Pt[][] = [
  [[-3, 9], [4.6, 9]], [[5, 7.1], [5, 4.6]], [[11.5, 3.8], [11.5, 3.4]], [[17, 5], [17, 3.4]], [[19.5, 9], [21, 9]],
  [[18, 12.1], [18, 15]], [[10.5, 14.2], [10.5, 15.2]], [[2.4, 9], [2.4, 11.5]], [[3.6, 9], [3.6, 14.8]],
  [[12, -1.5], [12, 3.8]], [[14, 14.1], [14, 19.5]],
];

export const ACACIAS: Pt[] = [
  ...ellipse(OVAL.rx + 1.3, OVAL.ry + 1.2, 14).filter(([x]) => x > 5.4 || x < 4),
  [-1.5, 3], [-1.5, 14], [23.4, 15.5], [23.6, 1.2], [7.6, 1], [14.6, 1.5],
];

export const JEEPNEY_STOP: Pt = [4.8, 10.2];
export const VENDOR_CLOUD: Pt = [27, -5];

/** Where each event place sits on the campus. Every event place must be here (tested). */
export const PLACE: Record<string, Pt> = {
  'Main gate': [0, 9], 'Gate 2': [12, 0], 'Gate 3': [14, 18],
  'IS 201 classroom': [11.5, 3.6], 'Lecture hall': [5, 4.6], 'Canteen': [18, 14.8],
  'Security office': [2.4, 11.4], 'Registrar': [21.2, 8], 'Student affairs': [21.2, 9.2],
  'Data Protection Office': [21.2, 10.4], 'Campus servers': [22.3, 10.8], 'ID office': [21.2, 7],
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

/**
 * Cameras the settings imply. 1:N identification puts cameras across campus;
 * 1:1 verification needs only gate checkpoints; templates on the student's card allow gate card readers only.
 */
export function camerasFor(c: Config): Cam[] {
  const gates: Cam[] = [
    { x: 0.3, y: 8.6, dir: 0, r: 2, spread: 40 },
    { x: 12.4, y: 0.3, dir: 90, r: 2, spread: 40 },
    { x: 14.4, y: 17.7, dir: -90, r: 2, spread: 40 },
  ];
  if (c.processing === 'on-device') return gates.map((g) => ({ ...g, r: 0.9, spread: 25 }));
  if (c.matching === 'one-to-one') return gates.map((g) => ({ ...g, r: 1.4, spread: 28 }));
  return [
    ...gates.map((g) => ({ ...g, r: 4, spread: 48 })),
    { x: 5.2, y: 9.8, dir: -15, r: 3.6, spread: 45 },
    { x: 12, y: 4.3, dir: 90, r: 4.4, spread: 50 },
    { x: 12, y: 13.8, dir: -90, r: 4.4, spread: 50 },
    { x: 18.8, y: 9.4, dir: 180, r: 3.8, spread: 45 },
    { x: 5, y: 5.2, dir: -90, r: 2, spread: 40 },
    { x: 11.5, y: 4.1, dir: -90, r: 1.8, spread: 40 },
    { x: 18, y: 14.4, dir: 90, r: 2.2, spread: 45 },
    { x: 17, y: 4.2, dir: -90, r: 2, spread: 40 },
    { x: 10.5, y: 14.6, dir: 90, r: 2, spread: 40 },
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

const ovalLoop = ellipse(OVAL.rx, OVAL.ry, 36);
export const OVAL_ROUTE: Pt[] = [...ovalLoop, ovalLoop[0]];

/** Walking routes for the crowd. */
export const ROUTES: Pt[][] = [
  OVAL_ROUTE,
  [...OVAL_ROUTE].reverse(),
  [[-3, 9], [4.6, 9], [5, 7.1], [5, 4.6]],
  [[12, -1.5], [12, 3.8]],
  [[4.6, 9], [3.6, 9], [3.6, 14.8]],
  [[19.5, 9], [21, 9]],
  [[18, 12.1], [18, 15]],
  [[14, 19.5], [14, 14.1]],
];

/** Position a fraction f (wraps) of the way along a route. */
export function along(route: Pt[], f: number): Pt {
  const seg = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
  let d = (((f % 1) + 1) % 1) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const t = seg[i] === 0 ? 0 : d / seg[i];
      const a = route[i];
      const b = route[i + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    d -= seg[i];
  }
  return route[route.length - 1];
}
