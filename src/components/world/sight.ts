// Which camera sees a point: inside its cone's reach and angle, or standing right next to it. The same rule as
// cameraFor in campus.ts, for any point rather than a named place. Pure.
import type { Cam, Pt } from '@/components/console/campus';

export function seenBy(p: Pt, cams: Cam[]): number | undefined {
  let best: { i: number; d: number } | undefined;
  cams.forEach((c, i) => {
    const d = Math.hypot(p[0] - c.x, p[1] - c.y);
    const off = Math.abs((((Math.atan2(p[1] - c.y, p[0] - c.x) * 180) / Math.PI - c.dir + 540) % 360) - 180);
    const sees = d <= c.r + 0.4 && (d < 1 || off <= c.spread + 12);
    if (sees && (!best || d < best.d)) best = { i, d };
  });
  return best?.i;
}
