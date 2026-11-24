// The campus as a toy diorama: the ground, roads, lagoon, buildings, acacias, cameras and the crowd, built from the
// same geometry as the flat map (campus.ts). Grid (x, y) maps to three (x, z), centred on the academic oval; one grid
// unit is one world unit. Per-frame motion (the crowd) is written to instance matrices in useFrame, never React state.
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  ACACIAS, BOUNDS, BUILDINGS, LAGOON, OVAL, ROUTE_LENGTHS, ROUTE_SEGS, ROUTES, SPOKES, alongInto, type Cam, type Pt,
} from '@/components/console/campus';
import type { Palette } from './palette';

/** Grid point to world (x, z). */
export const W = (p: Pt): [number, number] => [p[0] - OVAL.cx, p[1] - OVAL.cy];

const ellipseShape = (rx: number, ry: number, hole?: [number, number]) => {
  const s = new THREE.Shape();
  s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  if (hole) {
    const h = new THREE.Path();
    h.absellipse(0, 0, hole[0], hole[1], 0, Math.PI * 2, true, 0);
    s.holes.push(h);
  }
  return s;
};

/** A flat shape lying on the ground at height y. */
function Flat({ shape, y, color, at = [0, 0] }: { shape: THREE.Shape; y: number; color: string; at?: [number, number] }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[at[0], y, at[1]]} receiveShadow>
      <shapeGeometry args={[shape, 48]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  );
}

// The static parts are memoised: the world re-renders with the clock, these must not rebuild their geometry.
export const Ground = memo(function Ground({ c }: { c: Palette }) {
  const B = BOUNDS;
  const [x0, z0] = W([B.x0 - 4.5, B.y0 - 2.5]);
  const [x1, z1] = W([B.x1 + 1.5, B.y1 + 2]);
  const roads = useMemo(
    () =>
      SPOKES.flatMap((line) =>
        line.slice(1).map((b, i) => {
          const [ax, az] = W(line[i]);
          const [bx, bz] = W(b);
          return { x: (ax + bx) / 2, z: (az + bz) / 2, len: Math.hypot(bx - ax, bz - az) + 0.5, rot: -Math.atan2(bz - az, bx - ax) };
        }),
      ),
    [],
  );
  const [lx, lz] = W([LAGOON.cx, LAGOON.cy]);
  const shapes = useMemo(
    () => ({
      field: ellipseShape(OVAL.rx - 0.5, OVAL.ry - 0.5),
      lawn: ellipseShape(OVAL.rx * 0.68, OVAL.ry * 0.62),
      road: ellipseShape(OVAL.rx + 0.5, OVAL.ry + 0.5, [OVAL.rx - 0.5, OVAL.ry - 0.5]),
      rim: ellipseShape(LAGOON.rx + 0.35, LAGOON.ry + 0.3),
      water: ellipseShape(LAGOON.rx, LAGOON.ry),
    }),
    [],
  );
  return (
    <group>
      {/* the slab the campus stands on, with its edge */}
      <mesh position={[(x0 + x1) / 2, -0.3, (z0 + z1) / 2]} receiveShadow>
        <boxGeometry args={[x1 - x0, 0.6, z1 - z0]} />
        <meshStandardMaterial color={c['scene-deep']} roughness={1} />
      </mesh>
      {/* the public avenue outside the fence */}
      <mesh position={[W([B.x0 - 2.7, 0])[0], 0.01, (z0 + z1) / 2]} receiveShadow>
        <boxGeometry args={[2.2, 0.02, z1 - z0]} />
        <meshStandardMaterial color={c.avenue} roughness={1} />
      </mesh>
      {/* the sunken field, the oval road around it, the roads */}
      <Flat shape={shapes.field} y={0.015} color={c['lawn-deep']} />
      <Flat shape={shapes.lawn} y={0.025} color={c.lawn} />
      <Flat shape={shapes.road} y={0.02} color={c.road} />
      {roads.map((r, i) => (
        <mesh key={i} position={[r.x, 0.018, r.z]} rotation={[0, r.rot, 0]} receiveShadow>
          <boxGeometry args={[r.len, 0.02, 0.55]} />
          <meshStandardMaterial color={c.road} roughness={1} />
        </mesh>
      ))}
      {/* the lagoon, a lighter shallow rim and the water */}
      <Flat shape={shapes.rim} y={0.012} color={c['water-lit']} at={[lx, lz]} />
      <Flat shape={shapes.water} y={0.02} color={c.water} at={[lx, lz]} />
    </group>
  );
});

/** Windows glow warm with `lights` (after dusk). */
export const Buildings = memo(function Buildings({ c, lights = false }: { c: Palette; lights?: boolean }) {
  return (
    <group>
      {BUILDINGS.map((b) => {
        const [x, z] = W([b.x + b.w / 2, b.y + b.d / 2]);
        const big = b.w >= 2 && b.d >= 1.5;
        const floors = big ? Math.max(1, Math.floor(b.h / 0.8)) : 0;
        return (
          <group key={b.name} position={[x, 0, z]}>
            <RoundedBox args={[b.w, b.h, b.d]} radius={0.12} smoothness={3} position={[0, b.h / 2, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={c['wall-left']} roughness={0.85} />
            </RoundedBox>
            {/* the roof slab with its parapet */}
            <RoundedBox args={[b.w + 0.08, 0.14, b.d + 0.08]} radius={0.05} smoothness={2} position={[0, b.h + 0.04, 0]} castShadow>
              <meshStandardMaterial color={c.roof} roughness={0.8} />
            </RoundedBox>
            {/* a band of windows per floor, on the two faces the camera sees */}
            {Array.from({ length: floors }, (_, f) => {
              const y = 0.45 + (f * (b.h - 0.6)) / floors;
              return (
                <group key={f}>
                  <mesh position={[0, y, b.d / 2 + 0.01]}>
                    <boxGeometry args={[b.w - 0.5, 0.24, 0.02]} />
                    <meshStandardMaterial color={c['scene-deep']} roughness={0.4} emissive={c.sunlight} emissiveIntensity={lights ? 0.9 : 0} />
                  </mesh>
                  <mesh position={[b.w / 2 + 0.01, y, 0]}>
                    <boxGeometry args={[0.02, 0.24, b.d - 0.5]} />
                    <meshStandardMaterial color={c['scene-deep']} roughness={0.4} emissive={c.sunlight} emissiveIntensity={lights ? 0.9 : 0} />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
});

const dummy = new THREE.Object3D();

export const Trees = memo(function Trees({ c }: { c: Palette }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const crown = useRef<THREE.InstancedMesh>(null);
  const top = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    ACACIAS.forEach((p, i) => {
      const [x, z] = W(p);
      const s = 0.7 + ((i * 37) % 10) / 40;
      dummy.position.set(x, 0.35, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunk.current!.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.85, z);
      dummy.scale.set(1.25 * s, 0.45 * s, 1.25 * s);
      dummy.updateMatrix();
      crown.current!.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x - 0.18, 1.05, z - 0.12);
      dummy.scale.set(0.75 * s, 0.3 * s, 0.75 * s);
      dummy.updateMatrix();
      top.current!.setMatrixAt(i, dummy.matrix);
    });
    for (const m of [trunk, crown, top]) m.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group>
      <instancedMesh ref={trunk} args={[undefined, undefined, ACACIAS.length]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 0.7, 6]} />
        <meshStandardMaterial color={c['scene-edge']} roughness={1} />
      </instancedMesh>
      <instancedMesh ref={crown} args={[undefined, undefined, ACACIAS.length]} castShadow>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color={c.canopy} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={top} args={[undefined, undefined, ACACIAS.length]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={c['canopy-lit']} roughness={0.9} />
      </instancedMesh>
    </group>
  );
});

/**
 * Each camera: a pole, a head facing its direction, and its coverage as a soft fan on the ground. With `track`, a head
 * turns to follow the tracked person while they are within its reach, then turns back.
 */
export function Cameras3D({ cams, c, track }: { cams: Cam[]; c: Palette; track?: { current: Pt } }) {
  const heads = useRef<(THREE.Group | null)[]>([]);
  useFrame((_, dt) => {
    if (!track) return;
    const k = 1 - Math.exp(-dt * 6);
    cams.forEach((cam, i) => {
      const h = heads.current[i];
      if (!h) return;
      const dx = track.current[0] - cam.x;
      const dy = track.current[1] - cam.y;
      const close = Math.hypot(dx, dy) <= cam.r + 2;
      const want = -(close ? Math.atan2(dy, dx) : (cam.dir * Math.PI) / 180);
      let d = want - h.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      h.rotation.y += d * k;
    });
  });
  return (
    <group>
      {cams.map((cam, i) => {
        const [x, z] = W([cam.x, cam.y]);
        const dir = (cam.dir * Math.PI) / 180;
        const spread = (cam.spread * Math.PI) / 180;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
              <circleGeometry args={[cam.r, 24, -dir - spread, spread * 2]} />
              <meshBasicMaterial color={c.alarm} transparent opacity={0.16} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.035, 0.035, 0.9, 6]} />
              <meshStandardMaterial color={c['sheet-ink']} />
            </mesh>
            <group ref={(g) => { heads.current[i] = g; }} position={[0, 0.92, 0]} rotation={[0, -dir, 0]} name="camera-head">
              <RoundedBox args={[0.34, 0.18, 0.2]} radius={0.05} smoothness={2} castShadow>
                <meshStandardMaterial color={c['sheet-ink']} roughness={0.5} />
              </RoundedBox>
              <mesh position={[0.18, 0, 0]}>
                <sphereGeometry args={[0.05, 10, 8]} />
                <meshStandardMaterial color={c.alarm} emissive={c.alarm} emissiveIntensity={0.8} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/**
 * The crowd: two instanced meshes (bodies and heads) moved every frame along the walking routes. `ambient`: the crowd
 * keeps its own time (on foot, where no shift is running); otherwise it follows the shift's walk.
 */
export function Crowd({ c, walk, count, ambient = false }: { c: Palette; walk: { current: number }; count: number; ambient?: boolean }) {
  const own = useRef(0);
  const body = useRef<THREE.InstancedMesh>(null);
  const head = useRef<THREE.InstancedMesh>(null);
  const at = useMemo<[number, number]>(() => [0, 0], []);
  useLayoutEffect(() => {
    const shirts = [c.sheet, c.sheet, c.sheet, c['wall-left'], c.relief, c.sheet, c['canopy-lit'], c['water-lit']];
    const skins = [c['skin-1'], c['skin-2'], c['skin-3']];
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      body.current!.setColorAt(i, col.set(shirts[i % shirts.length]));
      head.current!.setColorAt(i, col.set(skins[(i * 2 + (i >> 3)) % skins.length]));
    }
    body.current!.instanceColor!.needsUpdate = true;
    head.current!.instanceColor!.needsUpdate = true;
  }, [count, c]);
  // Every frame, for every person: no arrays made here (a phone would collect them as garbage, and stutter).
  useFrame((_, dt) => {
    if (ambient) own.current += Math.min(dt, 0.1) * 0.04;
    const w = ambient ? own.current : walk.current;
    for (let i = 0; i < count; i++) {
      const r = i % ROUTES.length;
      const f = i * 0.131 + w * (0.5 + (i % 5) * 0.1);
      alongInto(at, ROUTES[r], ROUTE_SEGS[r], f);
      const x = at[0] + ((i % 3) - 1) * 0.2 - OVAL.cx;
      const z = at[1] + ((i % 4) - 1.5) * 0.14 - OVAL.cy;
      const bob = Math.abs(Math.sin(((f * ROUTE_LENGTHS[r]) / 0.45) * Math.PI)) * 0.03;
      dummy.position.set(x, 0.24 + bob, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      body.current!.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.52 + bob, z);
      dummy.updateMatrix();
      head.current!.setMatrixAt(i, dummy.matrix);
    }
    body.current!.instanceMatrix.needsUpdate = true;
    head.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={body} args={[undefined, undefined, count]} castShadow>
        <capsuleGeometry args={[0.09, 0.22, 4, 8]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={head} args={[undefined, undefined, count]} castShadow>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
}
