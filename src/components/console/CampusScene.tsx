// The fictional campus, seen from above. Cameras follow the settings; the view follows the current event.
// Visitors can drag to pan, use the map toolbar to zoom, rotate in quarter turns, follow events or reset.
// The drawing is a sprawling, generic Philippine state-university campus (a long academic oval ringed by colleges, an
// entry avenue, covered walkways, acacias, a flagpole on the field, a lagoon, dorms, a market, a jeepney stop);
// deliberately no real campus, landmark or mark. Geometry lives in campus.ts.
import { Crosshair, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { prefersReducedMotion } from './useDay';
import { cn } from '@/lib/utils';
import type { Config, DayEvent } from '@/model/types';
import {
  ACACIAS, BOUNDS, ROUTE_LENGTHS, BUILDINGS, COURT, COVERED, FLAGPOLE, JEEPNEY_STOP, LAGOON, OVAL, OVAL_ROUTE, PLACE, ROUTES, S, SPOKES,
  VENDOR_CLOUD, along, cameraFor, camerasFor, daylight, conePoints, ellipse, isoRaw, rotPt, type Pt,
} from './campus';
import { CameraFeed } from './CameraFeed';
import { Walker, lookOf } from './Walker';

// The view box is centred on the oval, which every rotation keeps in place, and is wide enough for the whole campus.
const [OX, OY] = isoRaw(OVAL.cx, OVAL.cy);
const VB = { x: OX - 960, y: OY - 600, w: 1920, h: 1160 };
const MIN_ZOOM = 0.8;
const MAX_ZOOM = 5;
const START_ZOOM = 1.05;
/** Zoom while following an event: close enough to read the place. */
const FOLLOW_ZOOM = 3;
/** Zoom on a phone at rest: the whole campus would be too small to read there. */
const NARROW_ZOOM = 2.2;
/** From this zoom on, the smaller buildings are named too. */
const ALL_NAMES_AT = 1.8;
/** Rest position sits a little lower than centre, so the campus clears the toolbar. */
const REST_OFFSET_Y = 30;
/** How long the camera takes to glide to a new view. */
const CAMERA_MS = 900;
/** People in the crowd, and one stride in grid units. */
const CROWD = 96;
const STRIDE = 0.45;

interface Props {
  config: Config;
  focus?: DayEvent;
  /** Move the view to the focused event. */
  follow: boolean;
  walk: number;
  /** Show the map toolbar (off when the scene is a picture, as on the landing page). */
  controls?: boolean;
  /** Starting zoom; defaults to a whole-campus view. */
  initialZoom?: number;
  /** The time on the console's clock, for the light of the hour; none shows plain daylight. */
  clock?: number;
  /** Show the corner camera feed (off while the alert card shows its own). */
  feed?: boolean;
}

const markerFill = { harm: 'fill-alarm', help: 'fill-relief', gain: 'fill-gain', neutral: 'fill-gain' } as const;

export function CampusScene({ config, focus, follow: followWanted, walk, controls = true, initialZoom, clock, feed = true }: Props) {
  const [rot, setRot] = useState(0);
  const [zoom, setZoom] = useState(initialZoom ?? START_ZOOM);
  const [pan, setPan] = useState<Pt>([0, 0]);
  const [follow, setFollow] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [narrow, setNarrow] = useState(false);
  /** View-box units per screen pixel at zoom 1, so tags can keep one size on screen. */
  const [perPx, setPerPx] = useState(1);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; pan: Pt } | null>(null);

  const iso = (x: number, y: number, z = 0): Pt => {
    const [rx, ry] = rotPt(x, y, rot);
    return isoRaw(rx, ry, z);
  };
  const pts = (list: Pt[], z = 0) => list.map((p) => iso(p[0], p[1], z).join(',')).join(' ');
  /** Points that each carry their own height. */
  const ptz = (list: [number, number, number][]) => list.map(([x, y, z]) => iso(x, y, z).join(',')).join(' ');
  const raw = (list: [number, number, number?][]) => list.map(([x, y, z]) => isoRaw(x, y, z ?? 0).join(',')).join(' ');
  const ring = (rx: number, ry: number) => 'M' + ellipse(rx, ry).map((p) => iso(p[0], p[1]).join(',')).join(' L') + ' Z';

  // Narrow screens start closer in: the whole campus would be too small to read.
  useEffect(() => {
    const w = svgRef.current?.clientWidth ?? 0;
    if (w > 0 && w < 640 && initialZoom === undefined) {
      setZoom(NARROW_ZOOM);
      setNarrow(true);
    }
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      // "meet" fits the view box by whichever side binds
      const { clientWidth: w, clientHeight: h } = el;
      if (w > 0 && h > 0) setPerPx(Math.max(VB.w / w, VB.h / h));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    // A plain wheel scrolls the page; Ctrl/Cmd + wheel (or a trackpad pinch) zooms the map.
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setFollow(false);
      setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z * (e.deltaY < 0 ? 1.12 : 0.89))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const cams = camerasFor(config);
  const light = daylight(clock);
  // The feed shows only an event about a person, at a place a camera (or the gate's card reader) can see.
  const seenBy = focus?.who[0] ? cameraFor(config, focus.place) : undefined;
  const spot = focus ? PLACE[focus.place] : undefined;
  const marker = spot ? iso(spot[0], spot[1]) : undefined;

  const centre: Pt = [VB.x + VB.w / 2, VB.y + VB.h / 2];
  const following = follow && followWanted && !!marker && focus?.place !== 'Vendor cloud';
  const s = following ? FOLLOW_ZOOM : zoom;
  const target: Pt = following ? (marker as Pt) : [centre[0] - pan[0], centre[1] - pan[1]];
  const camX = centre[0] - target[0] * s;
  const camY = centre[1] - target[1] * s + (following ? 40 : narrow ? -30 : REST_OFFSET_Y);

  // The camera glides with our own easing loop writing the SVG transform attribute. Not a CSS transform/transition:
  // a CSS transform on this group restyles all ~1,600 elements under it on every frame of the glide.
  const camRef = useRef<SVGGElement>(null);
  const labelRef = useRef<SVGGElement>(null);
  const camNow = useRef<{ x: number; y: number; s: number } | null>(null);
  useLayoutEffect(() => {
    const el = camRef.current;
    if (!el) return;
    const write = (c: { x: number; y: number; s: number }) => {
      camNow.current = c;
      const t = `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) scale(${c.s.toFixed(4)})`;
      el.setAttribute('transform', t);
      labelRef.current?.setAttribute('transform', t);
    };
    const to = { x: camX, y: camY, s };
    const from = camNow.current;
    const instant = !from || dragging || typeof requestAnimationFrame === 'undefined' || prefersReducedMotion();
    if (instant) return write(to);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / CAMERA_MS);
      const e = 1 - Math.pow(1 - t, 3.2); // a strong ease-out: quick to leave, gentle to settle
      write({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, s: from.s + (to.s - from.s) * e });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [camX, camY, s, dragging]);

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, pan };
    setDragging(true);
    setFollow(false);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !svgRef.current) return;
    const k = VB.w / (svgRef.current.clientWidth || VB.w) / zoom;
    setPan([drag.current.pan[0] + (e.clientX - drag.current.x) * k, drag.current.pan[1] + (e.clientY - drag.current.y) * k]);
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
  };

  // Toolbar keyboard: arrows move between its buttons (the ARIA toolbar pattern).
  const onToolbarKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button')];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : null;
    if (next === null || i < 0) return;
    e.preventDefault();
    buttons[(next + buttons.length) % buttons.length].focus();
  };

  // Buildings: rotate their footprint, then draw back to front.
  const boxes = BUILDINGS.map((b) => {
    const a = rotPt(b.x, b.y, rot);
    const c = rotPt(b.x + b.w, b.y + b.d, rot);
    const x = Math.min(a[0], c[0]);
    const y = Math.min(a[1], c[1]);
    return { ...b, rx: x, ry: y, rw: Math.abs(c[0] - a[0]), rd: Math.abs(c[1] - a[1]) };
  }).sort((p, q) => p.rx + p.ry + (p.rw + p.rd) / 2 - (q.rx + q.ry + (q.rw + q.rd) / 2));

  const B = BOUNDS;
  const slab = [[B.x0 - 4.5, B.y0 - 2.5], [B.x1 + 1.5, B.y0 - 2.5], [B.x1 + 1.5, B.y1 + 2], [B.x0 - 4.5, B.y1 + 2]].map(([x, y]) => rotPt(x, y, rot));
  const x0 = Math.min(...slab.map((p) => p[0]));
  const x1 = Math.max(...slab.map((p) => p[0]));
  const y0 = Math.min(...slab.map((p) => p[1]));
  const y1 = Math.max(...slab.map((p) => p[1]));
  const jeep = iso(...along(OVAL_ROUTE, walk * 0.9));

  /** Tags keep one size on screen while zoomed out, then grow with the map. */
  const k = Math.min(3.2, Math.max(1, perPx / s));
  const tag = (x: number, y: number) => `translate(${x} ${y}) scale(${k})`;
  /** People grow a little when zoomed out, like the tags, so a crowd still reads as people. */
  const crowdSize = Math.min(1.7, Math.max(1, k * 0.7));

  // The parts that do not move while the day plays are drawn once per view, not on every frame.
  const groundLayer = useMemo(() => (
    <>
          {/* ground slab with grid */}
          <polygon points={raw([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])} className="fill-world-scene-deep" />
          <polygon points={raw([[x0, y1], [x1, y1], [x1, y1, -0.6], [x0, y1, -0.6]])} className="fill-world-scene-edge" />
          <polygon points={raw([[x1, y0], [x1, y1], [x1, y1, -0.6], [x1, y0, -0.6]])} className="fill-world-scene-edge-dark" />
          {Array.from({ length: Math.ceil(x1 - x0) }, (_, i) => (
            <polyline key={'gx' + i} points={raw([[x0 + i, y0], [x0 + i, y1]])} className="fill-none stroke-world-scene-grid" />
          ))}
          {Array.from({ length: Math.ceil(y1 - y0) }, (_, i) => (
            <polyline key={'gy' + i} points={raw([[x0, y0 + i], [x1, y0 + i]])} className="fill-none stroke-world-scene-grid" />
          ))}

          {/* avenue and the campus line */}
          <polygon points={pts([[B.x0 - 3.8, B.y0 - 2.5], [B.x0 - 1.6, B.y0 - 2.5], [B.x0 - 1.6, B.y1 + 2], [B.x0 - 3.8, B.y1 + 2]])} className="fill-avenue" />
          <polyline points={pts([[B.x0 - 2.7, B.y0 - 2.5], [B.x0 - 2.7, B.y1 + 2]])} strokeDasharray="8 8" className="fill-none stroke-road-line opacity-60" strokeWidth="1.5" />
          <polygon points={pts([[B.x0, B.y0 - 0.6], [B.x1, B.y0 - 0.6], [B.x1, B.y1 + 0.6], [B.x0, B.y1 + 0.6]])} strokeDasharray="6 6" className="fill-none stroke-gain opacity-55" strokeWidth="1.5" />

          {/* the lagoon, with a lighter shallow edge and two ripples */}
          <polygon points={pts(ellipse(LAGOON.rx + 0.35, LAGOON.ry + 0.3, 40, LAGOON.cx, LAGOON.cy))} className="fill-water-lit" />
          <polygon points={pts(ellipse(LAGOON.rx, LAGOON.ry, 40, LAGOON.cx, LAGOON.cy))} className="fill-water" />
          <polyline points={pts([[LAGOON.cx - 1.6, LAGOON.cy - 0.4], [LAGOON.cx + 0.4, LAGOON.cy - 0.4]])} strokeLinecap="round" strokeWidth="2" className="fill-none stroke-water-lit opacity-70" />
          <polyline points={pts([[LAGOON.cx - 0.2, LAGOON.cy + 0.7], [LAGOON.cx + 1.8, LAGOON.cy + 0.7]])} strokeLinecap="round" strokeWidth="2" className="fill-none stroke-water-lit opacity-50" />

          {/* sunken field inside the academic oval, the road around it, the spokes */}
          <path d={ring(OVAL.rx - 0.6, OVAL.ry - 0.6)} className="fill-lawn-deep" />
          <path d={ring(OVAL.rx * 0.68, OVAL.ry * 0.62)} className="fill-lawn" />
          <path d={`${ring(OVAL.rx + 0.5, OVAL.ry + 0.5)} ${ring(OVAL.rx - 0.5, OVAL.ry - 0.5)}`} fillRule="evenodd" className="fill-road" />
          <path d={ring(OVAL.rx, OVAL.ry)} strokeDasharray="6 7" className="fill-none stroke-road-line opacity-70" strokeWidth="1.2" />
          {SPOKES.map((sp, i) => (
            <polyline key={'s' + i} points={pts(sp)} strokeWidth="14" strokeLinecap="round" className="fill-none stroke-road" />
          ))}

          {/* the covered court beside the gym: its floor */}
          <polygon points={pts([[COURT.x, COURT.y], [COURT.x + COURT.w, COURT.y], [COURT.x + COURT.w, COURT.y + COURT.d], [COURT.x, COURT.y + COURT.d]])} className="fill-road" />
          <polyline points={pts([[COURT.x + COURT.w / 2, COURT.y + 0.15], [COURT.x + COURT.w / 2, COURT.y + COURT.d - 0.15]])} className="fill-none stroke-road-line opacity-80" strokeWidth="1.2" />

          {/* camera coverage */}
          {cams.map((c, i) => (
            <polygon key={'c' + i} points={pts(conePoints(c))} className="fill-alarm-soft stroke-alarm" strokeOpacity="0.5" strokeWidth="1" />
          ))}

          {/* the flagpole on the field */}
          {(() => {
            const [bx, by] = iso(...FLAGPOLE);
            const [tx, ty] = iso(FLAGPOLE[0], FLAGPOLE[1], 2.6);
            return (
              <g>
                <ellipse cx={bx} cy={by} rx="9" ry="4" className="fill-world-scene-edge/50" />
                <line x1={bx} y1={by} x2={tx} y2={ty} strokeWidth="2.5" className="stroke-world-sheet" />
                <rect x={tx + 1} y={ty} width="22" height="13" rx="1.5" className="fill-world-sheet" />
              </g>
            );
          })()}

          {/* acacias: wide, low canopies */}
          {ACACIAS.map(([x, y], i) => {
            const [sx, sy] = iso(x, y);
            return (
              <g key={'t' + i}>
                <rect x={sx - 1.6} y={sy - 18} width="3.2" height="18" className="fill-world-scene-edge" />
                <ellipse cx={sx} cy={sy - 20} rx="30" ry="11" className="fill-canopy" />
                <ellipse cx={sx - 7} cy={sy - 24} rx="17" ry="6" className="fill-canopy-lit" />
                <ellipse cx={sx + 10} cy={sy - 22} rx="9" ry="4" className="fill-canopy-lit opacity-70" />
              </g>
            );
          })}
    </>
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [rot, config]);
  const topLayer = useMemo(() => (
    <>
          {/* covered walkways: a roof on posts along three spokes */}
          {COVERED.map((sp, k) => {
            const [a, b] = [sp[0], sp[sp.length - 1]];
            const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])));
            const posts = Array.from({ length: n + 1 }, (_, j) => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n] as Pt);
            return (
              <g key={'w' + k}>
                {posts.map(([px, py], j) => {
                  const [gx, gy] = iso(px, py);
                  const [hx, hy] = iso(px, py, 0.7);
                  return <line key={j} x1={gx} y1={gy} x2={hx} y2={hy} strokeWidth="2" className="stroke-wall-right" />;
                })}
                <polyline points={pts(sp, 0.7)} strokeWidth="11" strokeLinecap="round" className="fill-none stroke-roof" />
              </g>
            );
          })}

          {/* the covered court's roof, on four posts */}
          {(() => {
            const c = COURT;
            const corners: Pt[] = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.d], [c.x, c.y + c.d]];
            return (
              <g>
                {corners.map(([px, py], j) => {
                  const [gx, gy] = iso(px, py);
                  const [hx, hy] = iso(px, py, c.roof);
                  return <line key={j} x1={gx} y1={gy} x2={hx} y2={hy} strokeWidth="2.5" className="stroke-wall-right" />;
                })}
                <polygon points={pts(corners, c.roof)} className="fill-roof opacity-90" />
                <polyline points={pts([[c.x, c.y + c.d / 2], [c.x + c.w, c.y + c.d / 2]], c.roof + 0.25)} strokeWidth="3" className="fill-none stroke-wall-left" />
              </g>
            );
          })()}

          {/* buildings: walls with a window band per floor, an entrance, a roof with its parapet */}
          {boxes.map((b) => {
            const { rx: x, ry: y, rw: w, rd: d, h } = b;
            const [lx, ly] = isoRaw(x + w / 2, y + d / 2, h);
            const big = w >= 2 && d >= 1.5;
            const floors = big ? Math.max(1, Math.floor(h / 0.8)) : 0;
            const band = (f: number): [number, number] => {
              const z1 = 0.32 + (f * (h - 0.45)) / floors;
              return [z1, z1 + Math.min(0.28, (h - 0.45) / floors - 0.18)];
            };
            return (
              <g key={b.name}>
                <polygon points={raw([[x, y + d], [x + w, y + d], [x + w, y + d, h], [x, y + d, h]])} className="fill-wall-left" />
                <polygon points={raw([[x + w, y], [x + w, y + d], [x + w, y + d, h], [x + w, y, h]])} className="fill-wall-right" />
                {Array.from({ length: floors }, (_, f) => {
                  const [z1, z2] = band(f);
                  return (
                    <g key={f} className="fill-world-scene-deep/35">
                      <polygon points={raw([[x + 0.25, y + d, z1], [x + w - 0.25, y + d, z1], [x + w - 0.25, y + d, z2], [x + 0.25, y + d, z2]])} />
                      <polygon points={raw([[x + w, y + 0.25, z1], [x + w, y + d - 0.25, z1], [x + w, y + d - 0.25, z2], [x + w, y + 0.25, z2]])} />
                    </g>
                  );
                })}
                {big && <polygon points={raw([[x + w / 2 - 0.3, y + d], [x + w / 2 + 0.3, y + d], [x + w / 2 + 0.3, y + d, 0.5], [x + w / 2 - 0.3, y + d, 0.5]])} className="fill-world-scene-edge" />}
                <polygon points={raw([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]])} className="fill-roof" />
                {big && <polygon points={raw([[x + 0.2, y + 0.2, h], [x + w - 0.2, y + 0.2, h], [x + w - 0.2, y + d - 0.2, h], [x + 0.2, y + d - 0.2, h]])} className="fill-wall-left/35" />}
                {b.name === 'Canteen' && (
                  <polygon points={ptz([[b.x + 0.2, b.y + b.d, 0.95], [b.x + b.w - 0.2, b.y + b.d, 0.95], [b.x + b.w - 0.2, b.y + b.d + 0.55, 0.72], [b.x + 0.2, b.y + b.d + 0.55, 0.72]])} strokeWidth="1.5" className="fill-roof stroke-wall-right" />
                )}
                {b.name === 'Clock tower' && <circle cx={lx} cy={ly + 22} r="6" className="fill-world-sheet-ink" />}
              </g>
            );
          })}

          {/* cameras on poles, outlined so they read on any ground */}
          {cams.map((c, i) => {
            const [sx, sy] = iso(c.x, c.y, 0.8);
            return (
              <g key={'k' + i}>
                <line x1={sx} y1={sy} x2={sx} y2={sy + 0.8 * S} strokeWidth="2" className="stroke-world-sheet-ink" />
                <rect x={sx - 8} y={sy - 6} width="16" height="10" rx="2.5" strokeWidth="1.5" className="fill-world-sheet-ink stroke-world-sheet" />
                <circle cx={sx + 4} cy={sy - 1} r="2.6" className="fill-alarm" />
              </g>
            );
          })}

    </>
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [rot, config, k, s >= ALL_NAMES_AT]);

  // Names and tags sit above the evening light, so they stay readable at night.
  const labelsLayer = useMemo(() => (
    <>
          {/* the jeepney stop */}
          {(() => {
            const [sx, sy] = iso(...JEEPNEY_STOP);
            return (
              <g transform={tag(sx, sy)}>
                <rect x={-2} y={-26} width="4" height="26" className="fill-world-sheet" />
                <rect x={-40} y={-44} width="80" height="19" rx="4" className="fill-world-sheet" />
                <text x={0} y={-30.5} className="fill-world-sheet-ink text-[11px] font-medium" textAnchor="middle">Jeepney stop</text>
              </g>
            );
          })()}

          {/* place names on paper tags */}
          {boxes.filter((b) => b.label === 1 || (b.label === 2 && s >= ALL_NAMES_AT)).map((b) => {
            const [lx, ly] = isoRaw(b.rx + b.rw / 2, b.ry + b.rd / 2, b.h);
            const tw = b.name.length * 6.6 + 16;
            return (
              <g key={'l' + b.name} transform={tag(lx, ly)}>
                <rect x={-tw / 2} y={-10} width={tw} height="20" rx="5" className="fill-world-sheet" />
                <text x={0} y={4} textAnchor="middle" className="fill-world-sheet-ink text-[12px] font-medium">{b.name}</text>
              </g>
            );
          })}

          {/* the vendor's cloud, off campus */}
          {(() => {
            const [sx, sy] = iso(...VENDOR_CLOUD);
            return (
              <g transform={tag(sx, sy)} className={config.processing === 'cloud' ? '' : 'opacity-30'}>
                <rect x={-62} y={-18} width="124" height="34" rx="17" className="fill-world-sheet" />
                <text x={0} y={4} textAnchor="middle" className="fill-world-sheet-ink text-[13px] font-medium">Vendor cloud</text>
              </g>
            );
          })()}
    </>
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [rot, config, k, s >= ALL_NAMES_AT]);

  const label = `Fictional campus seen from above: ${cams.length} cameras active${focus ? `; showing ${focus.place}` : ''}.`;
  const tool = 'grid size-9 place-items-center rounded-full text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-action';

  return (
    <div className="relative h-full min-h-0">
      <svg
        ref={svgRef}
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={label}
        className={cn('block h-full w-full touch-none select-none pointer-coarse:touch-pan-y', dragging ? 'cursor-grabbing' : 'cursor-grab')}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <g ref={camRef} data-part="camera">
          {groundLayer}

          {/* the jeepney on the oval */}
          <g>
            <rect x={jeep[0] - 14} y={jeep[1] - 15} width="28" height="13" rx="3" className="fill-world-sheet" />
            <rect x={jeep[0] - 14} y={jeep[1] - 9} width="28" height="3" className="fill-alarm" />
            <rect x={jeep[0] - 10} y={jeep[1] - 18} width="20" height="4" rx="2" className="fill-gain" />
          </g>

          {/* people walking: each faces its way, and its legs keep pace with the ground it covers. Their order never
              changes: reordering moves DOM nodes, and every moved node is restyled from scratch, every frame. */}
          {Array.from({ length: CROWD }, (_, i) => {
            const r = i % ROUTES.length;
            const speed = 0.5 + (i % 5) * 0.1;
            const f = i * 0.131 + walk * speed;
            const [x, y] = along(ROUTES[r], f);
            const [nx, ny] = along(ROUTES[r], f + 0.002);
            const jx = ((i % 3) - 1) * 0.2;
            const jy = ((i % 4) - 1.5) * 0.14;
            const [sx, sy] = iso(x + jx, y + jy);
            const ahead = iso(nx + jx, ny + jy)[0];
            return { i, sx, sy, facing: (ahead >= sx ? 1 : -1) as 1 | -1, step: (f * ROUTE_LENGTHS[r]) / STRIDE };
          })
            .map((w) => <Walker key={"h" + w.i} x={w.sx} y={w.sy} step={w.step} facing={w.facing} look={w.i} size={crowdSize} />)}

          {topLayer}
        </g>

        {/* the light of the hour: warm at sunrise and sunset, dark at night. One rect each over the whole view, set
            by attribute (cheap), drawn in screen space so it never moves with the camera. */}
        <rect x={VB.x - VB.w} y={VB.y - VB.h} width={VB.w * 3} height={VB.h * 3} fillOpacity={light.warm} className="pointer-events-none fill-sunlight" />
        <rect x={VB.x - VB.w} y={VB.y - VB.h} width={VB.w * 3} height={VB.h * 3} fillOpacity={light.night} className="pointer-events-none fill-world-scene-edge-dark" />

        <g ref={labelRef} data-part="camera-labels">
          {labelsLayer}

          {/* the focused event: the person it is about, standing on a ring in the outcome's colour */}
          {marker && focus && (
            <g key={focus.id + rot}>
              <ellipse cx={marker[0]} cy={marker[1]} rx="30" ry="15" className={cn(markerFill[focus.outcome], 'opacity-25 [transform-box:fill-box] [transform-origin:center] motion-safe:animate-[marker-pulse_1.4s_ease-out_infinite]')} />
              <ellipse cx={marker[0]} cy={marker[1]} rx="14" ry="6.5" strokeWidth="3" className={cn(markerFill[focus.outcome], 'stroke-white')} />
              {focus.who[0] ? (
                <>
                  <g className="motion-safe:animate-[person-arrive_.45s_cubic-bezier(.2,.8,.2,1)_both]">
                    <Walker x={marker[0]} y={marker[1]} step={0} facing={1} look={lookOf(focus.who[0].id)} size={2.2} />
                  </g>
                  <text x={marker[0] + 16} y={marker[1] - 48} className="fill-white stroke-world-sheet-ink text-[15px] font-semibold [paint-order:stroke] [stroke-width:4px]">
                    {focus.who[0].name}
                  </text>
                </>
              ) : (
                <circle cx={marker[0]} cy={marker[1] - 4} r="7" strokeWidth="3" className={cn(markerFill[focus.outcome], 'stroke-white')} />
              )}
            </g>
          )}
        </g>
      </svg>

      {controls && feed && seenBy && focus && (
        <CameraFeed key={focus.id} event={focus} number={seenBy.number} reader={config.processing === 'on-device'} className="absolute right-3 top-3 z-10" />
      )}

      {controls && (
        <div role="toolbar" aria-label="Map" onKeyDown={onToolbarKey} className="absolute bottom-3 left-3 flex items-center gap-0.5 rounded-full bg-world-scene-edge/85 p-1 shadow-[0_8px_24px_rgb(5_12_50/0.35)] backdrop-blur">
          {[
            { label: 'Zoom in', icon: Plus, run: () => { setFollow(false); setZoom((z) => Math.min(MAX_ZOOM, z * 1.25)); } },
            { label: 'Zoom out', icon: Minus, run: () => { setFollow(false); setZoom((z) => Math.max(MIN_ZOOM, z / 1.25)); } },
            { label: 'Rotate the campus', icon: RotateCw, run: () => setRot((r) => (r + 1) % 4) },
          ].map(({ label: l, icon: Icon, run }) => (
            <button key={l} type="button" aria-label={l} title={l} onClick={run} className={tool}>
              <Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-white/20" />
          <button type="button" aria-label="Follow events" title="Follow events" aria-pressed={follow} onClick={() => setFollow((f) => !f)} className={cn(tool, 'aria-pressed:bg-white aria-pressed:text-world-scene-edge aria-pressed:hover:bg-white')}>
            <Crosshair className="size-4" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Reset view" title="Reset view" onClick={() => { setZoom(START_ZOOM); setPan([0, 0]); setRot(0); setFollow(true); }} className={tool}>
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
