// You, in seat 1: a figure that walks the campus paths. Arrow keys or WASD walk (the step slides along the nearest
// path), a tap on the ground walks the shortest path there. The camera follows behind and above. Everything per frame
// lives in refs; the console hears only events (the gate, a camera catching You, the office door, walked time).
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PLACE, type Cam, type Pt } from '@/components/console/campus';
import { campusGraph, nearestNode, pathBetween, stepToward } from './path';
import { seenBy } from './sight';
import type { Palette } from './palette';
import { W } from './Campus3D';

export interface YouEvents {
  onGate: () => void;
  onCaught: (camera: number) => void;
  onNear: (near: boolean) => void;
  onWalk: (seconds: number) => void;
}

interface Props extends YouEvents {
  c: Palette;
  cams: Cam[];
  /** Shared with the cameras, so their heads can turn to You. */
  pos: React.MutableRefObject<Pt>;
  reduced: boolean;
}

const SPEED = 2.4;
const BEHIND = new THREE.Vector3(8, 9.5, 8);
/** Screen-up and screen-right on the ground, in grid units, for a camera looking from +x+z. */
const UP: Pt = [-Math.SQRT1_2, -Math.SQRT1_2];
const RIGHT: Pt = [Math.SQRT1_2, -Math.SQRT1_2];
const KEYS: Record<string, Pt> = {
  ArrowUp: UP, w: UP, W: UP,
  ArrowDown: [-UP[0], -UP[1]], s: [-UP[0], -UP[1]], S: [-UP[0], -UP[1]],
  ArrowRight: RIGHT, d: RIGHT, D: RIGHT,
  ArrowLeft: [-RIGHT[0], -RIGHT[1]], a: [-RIGHT[0], -RIGHT[1]], A: [-RIGHT[0], -RIGHT[1]],
};

/** The nearest point on any path to p. */
function snap(p: Pt): Pt {
  const g = campusGraph();
  let best: Pt = p;
  let bestD = Infinity;
  for (const [a, b] of g.edges) {
    const [ax, ay] = g.nodes[a];
    const [bx, by] = g.nodes[b];
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l2));
    const q: Pt = [ax + dx * t, ay + dy * t];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bestD) {
      bestD = d;
      best = q;
    }
  }
  return best;
}

export function You({ c, cams, pos, reduced, onGate, onCaught, onNear, onWalk }: Props) {
  const body = useRef<THREE.Group>(null);
  const held = useRef(new Set<string>());
  const route = useRef<Pt[]>([]);
  const seen = useRef(new Set<number>());
  const frozenUntil = useRef(0);
  const walked = useRef(0);
  const passed = useRef(false);
  const near = useRef(false);
  const ev = useRef({ onGate, onCaught, onNear, onWalk });
  ev.current = { onGate, onCaught, onNear, onWalk };
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const want = useMemo(() => new THREE.Vector3(), []);

  // Keys walk only here, and never while typing in a form control.
  useEffect(() => {
    const isField = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input, select, textarea, [contenteditable="true"]');
    const down = (e: KeyboardEvent) => {
      if (!(e.key in KEYS) || isField(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      held.current.add(e.key);
      route.current = [];
    };
    const up = (e: KeyboardEvent) => held.current.delete(e.key);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', () => held.current.clear());
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  /** A tap on the ground: walk the shortest path there (or appear there, with reduced motion). */
  const goTo = (p: Pt) => {
    const g = campusGraph();
    const nodes = pathBetween(g, nearestNode(g, pos.current), nearestNode(g, p)).map((i) => g.nodes[i]);
    if (reduced) {
      pos.current = nodes[nodes.length - 1];
      route.current = [];
    } else route.current = nodes;
  };

  useFrame((_, dt) => {
    const now = performance.now();
    let moved = 0;
    if (now >= frozenUntil.current) {
      const step = SPEED * Math.min(dt, 0.05);
      if (held.current.size) {
        let dx = 0;
        let dy = 0;
        for (const k of held.current) {
          dx += KEYS[k][0];
          dy += KEYS[k][1];
        }
        const l = Math.hypot(dx, dy);
        if (l > 0) {
          const next = snap([pos.current[0] + (dx / l) * step, pos.current[1] + (dy / l) * step]);
          moved = Math.hypot(next[0] - pos.current[0], next[1] - pos.current[1]);
          pos.current = next;
        }
      } else if (route.current.length) {
        const next = stepToward(pos.current, route.current[0], step);
        moved = Math.hypot(next[0] - pos.current[0], next[1] - pos.current[1]);
        pos.current = next;
        if (next[0] === route.current[0][0] && next[1] === route.current[0][1]) route.current.shift();
      }
    }

    // Events for the console: walked time, the gate, a camera that catches You (once each), the office door.
    if (moved > 0) {
      walked.current += dt;
      if (walked.current >= 0.5) {
        ev.current.onWalk(walked.current);
        walked.current = 0;
      }
    }
    if (!passed.current && pos.current[0] > PLACE['Main gate'][0] + 0.8) {
      passed.current = true;
      ev.current.onGate();
    }
    const cam = seenBy(pos.current, cams);
    if (cam !== undefined && !seen.current.has(cam)) {
      seen.current.add(cam);
      frozenUntil.current = now + 600;
      ev.current.onCaught(cam);
    }
    const office = PLACE['Security office'];
    const isNear = Math.hypot(pos.current[0] - office[0], pos.current[1] - office[1]) < 1.2;
    if (isNear !== near.current) {
      near.current = isNear;
      ev.current.onNear(isNear);
    }

    // The figure, and the camera trailing behind and above.
    const [x, z] = W(pos.current);
    if (body.current) {
      body.current.position.set(x, 0, z);
      body.current.position.y = moved > 0 ? Math.abs(Math.sin(now / 90)) * 0.05 : 0;
    }
    look.set(x, 0.4, z);
    want.copy(look).add(BEHIND);
    camera.position.lerp(want, reduced ? 1 : 1 - Math.exp(-dt * 3));
    camera.lookAt(look);
  });

  return (
    <group>
      {/* the ground catches taps */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} onPointerDown={(e) => {
        e.stopPropagation();
        goTo([e.point.x + 22, e.point.z + 15]);
      }}>
        <planeGeometry args={[80, 60]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={body}>
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.32, 0.42, 28]} />
          <meshBasicMaterial color={c.relief} />
        </mesh>
        <mesh position={[0, 0.4, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.36, 4, 12]} />
          <meshStandardMaterial color={c.relief} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.86, 0]} castShadow>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshStandardMaterial color={c['skin-2']} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <sphereGeometry args={[0.135, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={c.hair} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
