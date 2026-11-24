// The fictional campus, seen from above. Cameras follow the settings; the view follows the current event.
// Visitors can drag to pan, use the map toolbar to zoom, rotate in quarter turns, follow events or reset.
// The drawing is a generic Philippine campus (an academic oval, covered walkways, acacias, a flagpole on the field, a
// covered court, a jeepney stop); deliberately no real campus, landmark or mark. Geometry lives in campus.ts.
import { Crosshair, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import type { Config, DayEvent } from '@/model/types';
import {
  ACACIAS, BUILDINGS, JEEPNEY_STOP, OVAL, OVAL_ROUTE, PLACE, ROUTES, S, SPOKES, VENDOR_CLOUD,
  along, camerasFor, conePoints, ellipse, isoRaw, rotPt, type Pt,
} from './campus';

const VB = { x: -620, y: -200, w: 1320, h: 860 };
const MIN_ZOOM = 0.7;
const MAX_ZOOM = 3;
const START_ZOOM = 1.2;
/** Rest position sits a little lower than centre, so the campus clears the toolbar. */
const REST_OFFSET_Y = 30;

/** Spokes that carry a covered walkway (lecture hall, library, canteen). */
const COVERED = [1, 3, 5];
/** The flagpole stands on the field, near the IS 201 spoke. */
const FLAGPOLE: Pt = [12.6, 5.3];
/** The covered court beside the gym: x, y, width, depth. */
const COURT = { x: 6.1, y: 18.1, w: 2.2, d: 1.5, roof: 1.4 };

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
}

const markerFill = { harm: 'fill-alarm', help: 'fill-relief', gain: 'fill-gain', neutral: 'fill-gain' } as const;

export function CampusScene({ config, focus, follow: followWanted, walk, controls = true, initialZoom }: Props) {
  const [rot, setRot] = useState(0);
  const [zoom, setZoom] = useState(initialZoom ?? START_ZOOM);
  const [pan, setPan] = useState<Pt>([0, 0]);
  const [follow, setFollow] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [narrow, setNarrow] = useState(false);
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
      setZoom(1.9);
      setNarrow(true);
    }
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
  const spot = focus ? PLACE[focus.place] : undefined;
  const marker = spot ? iso(spot[0], spot[1]) : undefined;

  const centre: Pt = [VB.x + VB.w / 2, VB.y + VB.h / 2];
  const following = follow && followWanted && !!marker && focus?.place !== 'Vendor cloud';
  const s = following ? 1.7 : zoom;
  const target: Pt = following ? (marker as Pt) : [centre[0] - pan[0], centre[1] - pan[1]];
  const transform = `translate(${centre[0] - target[0] * s}px, ${centre[1] - target[1] * s + (following ? 40 : narrow ? -30 : REST_OFFSET_Y)}px) scale(${s})`;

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

  const slab = [[-4, -2.5], [25, -2.5], [25, 20.5], [-4, 20.5]].map(([x, y]) => rotPt(x, y, rot));
  const x0 = Math.min(...slab.map((p) => p[0]));
  const x1 = Math.max(...slab.map((p) => p[0]));
  const y0 = Math.min(...slab.map((p) => p[1]));
  const y1 = Math.max(...slab.map((p) => p[1]));
  const jeep = iso(...along(OVAL_ROUTE, walk * 0.9));

  const label = `Fictional campus seen from above: ${cams.length} cameras active${focus ? `; showing ${focus.place}` : ''}.`;
  const tool = 'grid size-9 place-items-center rounded-full text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-alarm';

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
        <g style={{ transform, transition: dragging ? 'none' : 'transform .9s cubic-bezier(.3,.7,.2,1)' }} className="motion-reduce:[transition:none!important]">
          {/* ground slab with grid */}
          <polygon points={raw([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])} className="fill-scene-deep" />
          <polygon points={raw([[x0, y1], [x1, y1], [x1, y1, -0.6], [x0, y1, -0.6]])} className="fill-scene-edge" />
          <polygon points={raw([[x1, y0], [x1, y1], [x1, y1, -0.6], [x1, y0, -0.6]])} className="fill-scene-edge-dark" />
          {Array.from({ length: Math.ceil(x1 - x0) }, (_, i) => (
            <polyline key={'gx' + i} points={raw([[x0 + i, y0], [x0 + i, y1]])} className="fill-none stroke-scene-grid" />
          ))}
          {Array.from({ length: Math.ceil(y1 - y0) }, (_, i) => (
            <polyline key={'gy' + i} points={raw([[x0, y0 + i], [x1, y0 + i]])} className="fill-none stroke-scene-grid" />
          ))}

          {/* avenue and the campus line */}
          <polygon points={pts([[-3.6, -2.5], [-1.6, -2.5], [-1.6, 20.5], [-3.6, 20.5]])} className="fill-avenue" />
          <polyline points={pts([[-2.6, -2.5], [-2.6, 20.5]])} strokeDasharray="8 8" className="fill-none stroke-road-line opacity-60" strokeWidth="1.5" />
          <polygon points={pts([[0, -0.6], [24, -0.6], [24, 19], [0, 19]])} strokeDasharray="6 6" className="fill-none stroke-gain opacity-55" strokeWidth="1.5" />

          {/* sunken field inside the academic oval, the road around it, the spokes */}
          <path d={ring(OVAL.rx - 0.6, OVAL.ry - 0.6)} className="fill-lawn-deep" />
          <path d={ring(5, 3.3)} className="fill-lawn" />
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
                <ellipse cx={bx} cy={by} rx="9" ry="4" className="fill-scene-edge/50" />
                <line x1={bx} y1={by} x2={tx} y2={ty} strokeWidth="2.5" className="stroke-sheet" />
                <rect x={tx + 1} y={ty} width="22" height="13" rx="1.5" className="fill-sheet" />
              </g>
            );
          })()}

          {/* the jeepney stop */}
          {(() => {
            const [sx, sy] = iso(...JEEPNEY_STOP);
            return (
              <g>
                <rect x={sx - 2} y={sy - 26} width="4" height="26" className="fill-sheet" />
                <rect x={sx - 40} y={sy - 44} width="80" height="19" rx="4" className="fill-sheet" />
                <text x={sx} y={sy - 30.5} className="fill-sheet-ink text-[11px] font-medium" textAnchor="middle">Jeepney stop</text>
              </g>
            );
          })()}

          {/* acacias: wide, low canopies */}
          {ACACIAS.map(([x, y], i) => {
            const [sx, sy] = iso(x, y);
            return (
              <g key={'t' + i}>
                <rect x={sx - 1.6} y={sy - 18} width="3.2" height="18" className="fill-scene-edge" />
                <ellipse cx={sx} cy={sy - 20} rx="30" ry="11" className="fill-canopy" />
                <ellipse cx={sx - 7} cy={sy - 24} rx="17" ry="6" className="fill-canopy-lit" />
                <ellipse cx={sx + 10} cy={sy - 22} rx="9" ry="4" className="fill-canopy-lit opacity-70" />
              </g>
            );
          })}

          {/* the jeepney on the oval */}
          <g>
            <rect x={jeep[0] - 14} y={jeep[1] - 15} width="28" height="13" rx="3" className="fill-sheet" />
            <rect x={jeep[0] - 14} y={jeep[1] - 9} width="28" height="3" className="fill-alarm" />
            <rect x={jeep[0] - 10} y={jeep[1] - 18} width="20" height="4" rx="2" className="fill-gain" />
          </g>

          {/* people walking */}
          {Array.from({ length: 46 }, (_, i) => {
            const [x, y] = along(ROUTES[i % ROUTES.length], i * 0.131 + walk * (0.5 + (i % 5) * 0.1));
            const [sx, sy] = iso(x + ((i % 3) - 1) * 0.2, y + ((i % 4) - 1.5) * 0.14);
            return <circle key={'h' + i} cx={sx} cy={sy - 3} r="3.4" className="fill-sheet" />;
          })}

          {/* covered walkways: a roof on posts along three spokes */}
          {COVERED.map((k) => {
            const sp = SPOKES[k];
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
                    <g key={f} className="fill-scene-deep/35">
                      <polygon points={raw([[x + 0.25, y + d, z1], [x + w - 0.25, y + d, z1], [x + w - 0.25, y + d, z2], [x + 0.25, y + d, z2]])} />
                      <polygon points={raw([[x + w, y + 0.25, z1], [x + w, y + d - 0.25, z1], [x + w, y + d - 0.25, z2], [x + w, y + 0.25, z2]])} />
                    </g>
                  );
                })}
                {big && <polygon points={raw([[x + w / 2 - 0.3, y + d], [x + w / 2 + 0.3, y + d], [x + w / 2 + 0.3, y + d, 0.5], [x + w / 2 - 0.3, y + d, 0.5]])} className="fill-scene-edge" />}
                <polygon points={raw([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]])} className="fill-roof" />
                {big && <polygon points={raw([[x + 0.2, y + 0.2, h], [x + w - 0.2, y + 0.2, h], [x + w - 0.2, y + d - 0.2, h], [x + 0.2, y + d - 0.2, h]])} className="fill-wall-left/35" />}
                {b.name === 'Canteen' && (
                  <polygon points={ptz([[b.x + 0.2, b.y + b.d, 0.95], [b.x + b.w - 0.2, b.y + b.d, 0.95], [b.x + b.w - 0.2, b.y + b.d + 0.55, 0.72], [b.x + 0.2, b.y + b.d + 0.55, 0.72]])} strokeWidth="1.5" className="fill-roof stroke-wall-right" />
                )}
                {b.name === 'Clock tower' && <circle cx={lx} cy={ly + 22} r="6" className="fill-sheet-ink" />}
              </g>
            );
          })}

          {/* place names on paper tags */}
          {boxes.filter((b) => b.label).map((b) => {
            const [lx, ly] = isoRaw(b.rx + b.rw / 2, b.ry + b.rd / 2, b.h);
            const tw = b.name.length * 6.6 + 16;
            return (
              <g key={'l' + b.name}>
                <rect x={lx - tw / 2} y={ly - 10} width={tw} height="20" rx="5" className="fill-sheet" />
                <text x={lx} y={ly + 4} textAnchor="middle" className="fill-sheet-ink text-[12px] font-medium">{b.name}</text>
              </g>
            );
          })}

          {/* cameras on poles, outlined so they read on any ground */}
          {cams.map((c, i) => {
            const [sx, sy] = iso(c.x, c.y, 0.8);
            return (
              <g key={'k' + i}>
                <line x1={sx} y1={sy} x2={sx} y2={sy + 0.8 * S} strokeWidth="2" className="stroke-sheet-ink" />
                <rect x={sx - 8} y={sy - 6} width="16" height="10" rx="2.5" strokeWidth="1.5" className="fill-sheet-ink stroke-sheet" />
                <circle cx={sx + 4} cy={sy - 1} r="2.6" className="fill-alarm" />
              </g>
            );
          })}

          {/* the vendor's cloud, off campus */}
          {(() => {
            const [sx, sy] = iso(...VENDOR_CLOUD);
            return (
              <g className={config.processing === 'cloud' ? '' : 'opacity-30'}>
                <rect x={sx - 62} y={sy - 18} width="124" height="34" rx="17" className="fill-sheet" />
                <text x={sx} y={sy + 4} textAnchor="middle" className="fill-sheet-ink text-[13px] font-medium">Vendor cloud</text>
              </g>
            );
          })()}

          {/* the focused event */}
          {marker && focus && (
            <g key={focus.id + rot}>
              <circle cx={marker[0]} cy={marker[1]} r="26" className={cn(markerFill[focus.outcome], 'opacity-25 [transform-box:fill-box] [transform-origin:center] motion-safe:animate-[marker-pulse_1.4s_ease-out_infinite]')} />
              <circle cx={marker[0]} cy={marker[1]} r="9" strokeWidth="3" className={cn(markerFill[focus.outcome], 'stroke-white')} />
              {focus.who[0] && (
                <text x={marker[0] + 16} y={marker[1] - 14} className="fill-white stroke-sheet-ink text-[15px] font-semibold [paint-order:stroke] [stroke-width:4px]">
                  {focus.who[0].name}
                </text>
              )}
            </g>
          )}
        </g>
      </svg>

      {controls && (
        <div role="toolbar" aria-label="Map" onKeyDown={onToolbarKey} className="absolute bottom-3 left-3 flex items-center gap-0.5 rounded-full bg-scene-edge/85 p-1 shadow-[0_8px_24px_rgb(5_12_50/0.35)] backdrop-blur">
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
          <button type="button" aria-label="Follow events" title="Follow events" aria-pressed={follow} onClick={() => setFollow((f) => !f)} className={cn(tool, 'aria-pressed:bg-white aria-pressed:text-scene-edge aria-pressed:hover:bg-white')}>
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
