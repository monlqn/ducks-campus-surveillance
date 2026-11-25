// The 3D campus: a toy diorama of the same fictional campus, drawn with three.js. In the desk it is the map, seen
// from above at the old isometric angle; the visitor can drag to look around and scroll (with Ctrl) to zoom. Loaded
// only on the simulator (React.lazy); without WebGL the console keeps the flat SVG map.
import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import * as THREE from 'three';
import { BUILDINGS, PLACE, camerasFor } from '@/components/console/campus';
import type { Config, DayEvent } from '@/model/types';
import { Buildings, Cameras3D, Crowd, Ground, Trees, W } from './Campus3D';
import { readPalette, type Palette } from './palette';
import { You, type YouEvents } from './You';
import { tier } from './webgl';
import { sunFor } from './sky';
import { worldLabel, type Passerby } from './visit';

export interface WorldProps {
  config: Config;
  focus?: DayEvent;
  /** Move the view to the focused event. */
  follow: boolean;
  walk: number;
  clock?: number;
  view?: 'top' | 'follow';
  /** Seat 1: You walk the campus (view 'follow'). */
  you?: YouEvents & { reduced: boolean };
  /** The crowd keeps its own time (on foot, where no shift runs). */
  ambient?: boolean;
  /** Reduced motion: no camera glides, no pulsing. */
  reduced?: boolean;
  /** On foot: the tag a camera just put on You, drawn over You. */
  tag?: string | null;
  /** On foot: where You stand, shared with the page (the desk's view opens from there). */
  youPos?: React.MutableRefObject<[number, number]>;
  /** On foot: the named people out on campus right now. */
  people?: Passerby[];
  /** At the desk: where You last stood. The view opens there, then moves to what the desk shows. */
  start?: [number, number];
}

const OUTCOME_KEY = { harm: 'alarm', help: 'relief', gain: 'gain', neutral: 'sheet' } as const;
type OrbitControlsImpl = ComponentRef<typeof OrbitControls>;

/** Where the overview camera sits relative to what it looks at: high, from the south-east, like the flat map. */
const OVERVIEW = new THREE.Vector3(36, 44, 36);
const CLOSE = new THREE.Vector3(9, 10, 9);

/** Glides the camera's target to the focused place (and closer) when following; leaves it alone otherwise. */
function Follow({ to, on, controls, reduced }: { to: [number, number] | null; on: boolean; controls: React.RefObject<OrbitControlsImpl | null>; reduced?: boolean }) {
  const target = useMemo(() => new THREE.Vector3(), []);
  const want = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }, dt) => {
    const ctl = controls.current;
    if (!ctl || !on || !to) return;
    target.set(to[0], 0, to[1]);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 2.4);
    ctl.target.lerp(target, k);
    want.copy(ctl.target).add(CLOSE);
    camera.position.lerp(want, k);
    ctl.update();
  });
  return null;
}

/** The person an event is about: a taller figure on a ring in the outcome's colour, named in HTML. */
function Marker({ event, c, reduced }: { event: DayEvent; c: Palette; reduced?: boolean }) {
  const spot = PLACE[event.place];
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ring.current || reduced) return;
    const s = 1 + ((clock.elapsedTime * 0.7) % 1) * 0.8;
    ring.current.scale.set(s, s, s);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - ((clock.elapsedTime * 0.7) % 1));
  });
  if (!spot) return null;
  const [x, z] = W(spot);
  const color = c[OUTCOME_KEY[event.outcome]];
  return (
    <group position={[x, 0, z]}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.45, 0.6, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
        <ringGeometry args={[0.28, 0.4, 32]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {event.who[0] && (
        <>
          <mesh position={[0, 0.36, 0]} castShadow>
            <capsuleGeometry args={[0.14, 0.34, 4, 10]} />
            <meshStandardMaterial color={c.sheet} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.78, 0]} castShadow>
            <sphereGeometry args={[0.12, 14, 10]} />
            <meshStandardMaterial color={c['skin-1']} roughness={0.7} />
          </mesh>
          <Html position={[0, 1.15, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
            <span className="whitespace-nowrap rounded-md bg-world-sheet-ink/85 px-2 py-0.5 text-[13px] font-semibold text-white">{event.who[0].name}</span>
          </Html>
        </>
      )}
    </group>
  );
}

/** Named people out on campus while You walk: a figure at their place, and their name. No outcome, no ring. */
function Passersby({ people, c }: { people: Passerby[]; c: Palette }) {
  return (
    <group>
      {people.map((p, i) => {
        const spot = PLACE[p.place];
        if (!spot) return null;
        // spread along the path inside the gate, so two people at one place (and their names) never overlap
        const [x, z] = W([spot[0] + 1.2 + i * 1.1, spot[1] + (i % 2 ? 0.7 : -0.7)]);
        return (
          <group key={p.id} position={[x, 0, z]}>
            <mesh position={[0, 0.36, 0]} castShadow>
              <capsuleGeometry args={[0.14, 0.34, 4, 10]} />
              <meshStandardMaterial color={c.sheet} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.78, 0]} castShadow>
              <sphereGeometry args={[0.12, 14, 10]} />
              <meshStandardMaterial color={c['skin-3']} roughness={0.7} />
            </mesh>
            <Html position={[0, 1.15, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
              <span className="whitespace-nowrap rounded-md bg-world-sheet-ink/85 px-2 py-0.5 text-[13px] font-semibold text-white">{p.name}</span>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/** The bigger buildings' names, as HTML tags over their roofs. */
function Labels() {
  return (
    <group>
      {BUILDINGS.filter((b) => b.label === 1).map((b) => {
        const [x, z] = W([b.x + b.w / 2, b.y + b.d / 2]);
        return (
          <Html key={b.name} position={[x, b.h + 0.5, z]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <span className="whitespace-nowrap rounded-[5px] bg-world-sheet px-2 py-0.5 text-[12px] font-medium text-world-sheet-ink shadow-sm">{b.name}</span>
          </Html>
        );
      })}
    </group>
  );
}

export default function World({ config, focus, follow, walk, you, clock, ambient, reduced, tag, youPos: shared, people, start, view = 'top' }: WorldProps) {
  const [c, setC] = useState<Palette | null>(null);
  useEffect(() => setC(readPalette()), []);
  const quality = useMemo(() => tier(), []);
  const controls = useRef<OrbitControlsImpl | null>(null);
  const own = useRef<[number, number]>([...PLACE['Main gate']] as [number, number]);
  const youPos = shared ?? own;
  // Where the view opens: over where You last stood (from the walk), or the whole campus.
  const [opening] = useState(() => {
    if (!start) return { camera: OVERVIEW.toArray() as [number, number, number], target: [0, 0, 0] as [number, number, number] };
    const [x, z] = W(start);
    return { camera: [x + 8, 9.5, z + 8] as [number, number, number], target: [x, 0, z] as [number, number, number] };
  });
  const walkRef = useRef(walk);
  walkRef.current = walk;
  const cams = useMemo(() => camerasFor(config), [config]);
  const spot = focus ? PLACE[focus.place] : undefined;
  const to = spot && focus?.place !== 'Vendor cloud' ? W(spot) : null;
  // the light of the hour: the sun's angle, strength and warmth, night sky and lit windows
  const sun = useMemo(() => sunFor(clock === undefined ? undefined : Math.round(clock)), [clock === undefined ? -1 : Math.round(clock)]);
  const sunColor = useMemo(() => (c ? new THREE.Color(c.sheet).lerp(new THREE.Color(c.sunlight), sun.warmth * 0.8) : undefined), [c, sun.warmth]);
  const sky = useMemo(() => (c ? new THREE.Color(c.scene).lerp(new THREE.Color(c['scene-edge-dark']), sun.lights ? 0.85 : 0) : undefined), [c, sun.lights]);
  const label = worldLabel(you || view === 'follow' ? 'follow' : 'top', cams.length, focus?.place);

  return (
    <div role="img" aria-label={label} className="relative h-full w-full touch-none select-none">
      {c && (
        <Canvas
          shadows={quality === 'high'}
          dpr={[1, quality === 'high' ? 2 : 1.25]}
          camera={{ position: opening.camera, fov: 30, near: 0.5, far: 400 }}
          gl={{ antialias: true }}
        >
          <color attach="background" args={[sky!]} />
          <hemisphereLight args={[c.sheet, c['scene-deep'], 0.35 + sun.intensity * 0.3]} />
          <directionalLight
            position={sun.dir}
            color={sunColor}
            intensity={sun.intensity}
            castShadow={quality === 'high'}
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-36}
            shadow-camera-right={36}
            shadow-camera-top={30}
            shadow-camera-bottom={-30}
            shadow-bias={-0.0004}
          />
          <Ground c={c} />
          <Buildings c={c} lights={sun.lights} />
          <Trees c={c} />
          <Cameras3D cams={cams} c={c} track={you ? youPos : undefined} />
          <Crowd c={c} walk={walkRef} count={quality === 'high' ? 96 : 48} ambient={ambient} />
          {focus && !you && <Marker event={focus} c={c} reduced={reduced} />}
          <Labels />
          {you && people && <Passersby people={people} c={c} />}
          {you && <You c={c} cams={cams} pos={youPos} tag={tag ?? null} {...you} />}
          {!you && <OrbitControls
            ref={controls}
            makeDefault
            target={opening.target}
            enableDamping
            minDistance={10}
            maxDistance={90}
            maxPolarAngle={1.15}
            minPolarAngle={0.35}
            zoomToCursor
          />}
          {!you && <Follow to={to} on={follow} controls={controls} reduced={reduced} />}
        </Canvas>
      )}
    </div>
  );
}
