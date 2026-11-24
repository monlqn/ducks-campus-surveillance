// The fictional campus, seen from above. Cameras follow the settings; the view follows the current event.
// Visitors can drag to pan, scroll or use the buttons to zoom, and rotate in quarter turns.
import { Minus, Plus, RotateCw, Crosshair, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
/** Rest position sits lower than centre, leaving room for the headline. */
const REST_OFFSET_Y = 60;

interface Props {
  config: Config;
  focus?: DayEvent;
  /** Move the view to the focused event. */
  follow: boolean;
  walk: number;
  /** Show the zoom, rotate and follow buttons (off when the scene is a picture, as on the landing page). */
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

          {/* avenue and main gate */}
          <polygon points={pts([[-3.6, -2.5], [-1.6, -2.5], [-1.6, 20.5], [-3.6, 20.5]])} className="fill-avenue" />
          <polyline points={pts([[-2.6, -2.5], [-2.6, 20.5]])} strokeDasharray="8 8" className="fill-none stroke-road-line opacity-60" strokeWidth="1.5" />
          <polygon points={pts([[0, -0.6], [24, -0.6], [24, 19], [0, 19]])} strokeDasharray="6 6" className="fill-none stroke-gain opacity-55" strokeWidth="1.5" />

          {/* sunken field inside the academic oval */}
          <path d={ring(OVAL.rx - 0.6, OVAL.ry - 0.6)} className="fill-lawn-deep" />
          <path d={ring(5, 3.3)} className="fill-lawn" />
          <path d={`${ring(OVAL.rx + 0.5, OVAL.ry + 0.5)} ${ring(OVAL.rx - 0.5, OVAL.ry - 0.5)}`} fillRule="evenodd" className="fill-road" />
          <path d={ring(OVAL.rx, OVAL.ry)} strokeDasharray="6 7" className="fill-none stroke-road-line opacity-70" strokeWidth="1.2" />
          {SPOKES.map((sp, i) => (
            <polyline key={'s' + i} points={pts(sp)} strokeWidth="14" strokeLinecap="round" className="fill-none stroke-road" />
          ))}

          {/* camera coverage */}
          {cams.map((c, i) => (
            <polygon key={'c' + i} points={pts(conePoints(c))} className="fill-alarm-soft stroke-alarm" strokeOpacity="0.45" strokeWidth="1" />
          ))}

          {/* jeepney stop */}
          {(() => {
            const [sx, sy] = iso(...JEEPNEY_STOP);
            return (
              <g>
                <rect x={sx - 2} y={sy - 26} width="4" height="26" className="fill-sheet" />
                <rect x={sx - 32} y={sy - 41} width="64" height="16" rx="3" className="fill-sheet" />
                <text x={sx} y={sy - 29} className="fill-sheet-ink text-[8px] font-extrabold tracking-[0.08em]" textAnchor="middle">JEEPNEY STOP</text>
              </g>
            );
          })()}

          {/* acacias */}
          {ACACIAS.map(([x, y], i) => {
            const [sx, sy] = iso(x, y);
            return (
              <g key={'t' + i}>
                <rect x={sx - 1.5} y={sy - 16} width="3" height="16" className="fill-scene-edge" />
                <ellipse cx={sx} cy={sy - 18} rx="24" ry="9" className="fill-canopy" />
                <ellipse cx={sx - 5} cy={sy - 21} rx="14" ry="5" className="fill-canopy-lit" />
              </g>
            );
          })}

          {/* jeepney on the oval */}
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

          {/* buildings */}
          {boxes.map((b) => {
            const { rx: x, ry: y, rw: w, rd: d, h } = b;
            const [lx, ly] = isoRaw(x + w / 2, y + d / 2, h);
            return (
              <g key={b.name}>
                <polygon points={raw([[x, y + d], [x + w, y + d], [x + w, y + d, h], [x, y + d, h]])} className="fill-wall-left" />
                <polygon points={raw([[x + w, y], [x + w, y + d], [x + w, y + d, h], [x + w, y, h]])} className="fill-wall-right" />
                <polygon points={raw([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]])} className="fill-roof" />
                {b.name === 'Clock tower' && <circle cx={lx} cy={ly + 22} r="6" className="fill-sheet-ink" />}
              </g>
            );
          })}
          {boxes.filter((b) => b.label).map((b) => {
            const [lx, ly] = isoRaw(b.rx + b.rw / 2, b.ry + b.rd / 2, b.h);
            return (
              <text key={'l' + b.name} x={lx} y={ly + 4} textAnchor="middle" className="fill-sheet-ink text-[10px] font-extrabold uppercase tracking-[0.06em]">
                {b.name}
              </text>
            );
          })}

          {/* cameras on poles */}
          {cams.map((c, i) => {
            const [sx, sy] = iso(c.x, c.y, 0.8);
            return (
              <g key={'k' + i}>
                <line x1={sx} y1={sy} x2={sx} y2={sy + 0.8 * S} strokeWidth="2" className="stroke-sheet-ink" />
                <rect x={sx - 7} y={sy - 5} width="14" height="9" rx="2" className="fill-sheet-ink" />
                <circle cx={sx + 4} cy={sy - 0.5} r="2.4" className="fill-alarm" />
              </g>
            );
          })}

          {/* the vendor's cloud, off campus */}
          {(() => {
            const [sx, sy] = iso(...VENDOR_CLOUD);
            return (
              <g className={config.processing === 'cloud' ? '' : 'opacity-30'}>
                <rect x={sx - 62} y={sy - 18} width="124" height="34" rx="17" className="fill-sheet" />
                <text x={sx} y={sy + 4} textAnchor="middle" className="fill-sheet-ink text-[13px] font-extrabold">Vendor cloud</text>
              </g>
            );
          })()}

          {/* the focused event */}
          {marker && focus && (
            <g key={focus.id + rot}>
              <circle cx={marker[0]} cy={marker[1]} r="26" className={cn(markerFill[focus.outcome], 'opacity-25 [transform-box:fill-box] [transform-origin:center] motion-safe:animate-[marker-pulse_1.4s_ease-out_infinite]')} />
              <circle cx={marker[0]} cy={marker[1]} r="9" strokeWidth="3" className={cn(markerFill[focus.outcome], 'stroke-white')} />
              {focus.who[0] && (
                <text x={marker[0] + 16} y={marker[1] - 14} className="fill-white stroke-sheet-ink text-[15px] font-extrabold [paint-order:stroke] [stroke-width:4px]">
                  {focus.who[0].name}
                </text>
              )}
            </g>
          )}
        </g>
      </svg>

      {controls && (
      <div role="group" aria-label="Map view" className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
        {[
          { label: 'Zoom in', icon: Plus, run: () => { setFollow(false); setZoom((z) => Math.min(MAX_ZOOM, z * 1.25)); } },
          { label: 'Zoom out', icon: Minus, run: () => { setFollow(false); setZoom((z) => Math.max(MIN_ZOOM, z / 1.25)); } },
          { label: 'Rotate the campus', icon: RotateCw, run: () => setRot((r) => (r + 1) % 4) },
        ].map(({ label: l, icon: Icon, run }) => (
          <button key={l} type="button" aria-label={l} title={l} onClick={run} className="grid size-9 place-items-center rounded-full border-[1.5px] border-white/35 bg-scene-edge/60 text-white backdrop-blur hover:border-white focus-visible:outline-3 focus-visible:outline-white">
            <Icon className="size-4" aria-hidden="true" />
          </button>
        ))}
        <button type="button" aria-pressed={follow} onClick={() => setFollow((f) => !f)} className="flex items-center gap-1.5 rounded-full border-[1.5px] border-white/35 bg-scene-edge/60 px-3 text-xs font-bold text-white backdrop-blur aria-pressed:bg-white aria-pressed:text-scene-edge focus-visible:outline-3 focus-visible:outline-white">
          <Crosshair className="size-3.5" aria-hidden="true" /> Follow events
        </button>
        <button type="button" onClick={() => { setZoom(START_ZOOM); setPan([0, 0]); setRot(0); setFollow(true); }} className="flex items-center gap-1.5 rounded-full border-[1.5px] border-white/35 bg-scene-edge/60 px-3 text-xs font-bold text-white backdrop-blur hover:border-white focus-visible:outline-3 focus-visible:outline-white">
          <RotateCcw className="size-3.5" aria-hidden="true" /> Reset view
        </button>
      </div>
      )}
    </div>
  );
}
