// What a CCTV camera sees, rendered live from its own spot in the 3D campus: a small second view for the alert card.
// The flagged person stands at the place, faceless like everyone else. Low resolution on purpose (it is a camera feed),
// and only mounted while the alert card shows it.
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PLACE, type Cam } from '@/components/console/campus';
import { Buildings, Crowd, Ground, Trees, W } from './Campus3D';
import { readPalette, type Palette } from './palette';

interface Props {
  cam: Cam;
  /** Where the flagged person stands. */
  place: string;
  walk: number;
}

/** Points the default camera from the CCTV head toward the place it watches. */
function Aim({ cam, place }: { cam: Cam; place: string }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const [cx, cz] = W([cam.x, cam.y]);
    const p = PLACE[place] ?? [cam.x + Math.cos((cam.dir * Math.PI) / 180) * 2, cam.y + Math.sin((cam.dir * Math.PI) / 180) * 2];
    const [tx, tz] = W(p as [number, number]);
    camera.position.set(cx, 2.1, cz);
    camera.lookAt(tx, 0.5, tz);
  }, [cam, place, camera]);
  return null;
}

function Person({ place, c }: { place: string; c: Palette }) {
  const spot = PLACE[place];
  if (!spot) return null;
  const [x, z] = W(spot);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.36, 0]}>
        <capsuleGeometry args={[0.14, 0.34, 4, 10]} />
        <meshStandardMaterial color={c.sheet} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <sphereGeometry args={[0.12, 14, 10]} />
        <meshStandardMaterial color={c['skin-2']} roughness={0.7} />
      </mesh>
    </group>
  );
}

export default function LiveFeed({ cam, place, walk }: Props) {
  const [c, setC] = useState<Palette | null>(null);
  useEffect(() => setC(readPalette()), []);
  const walkRef = useRef(walk);
  walkRef.current = walk;
  const key = useMemo(() => `${cam.x},${cam.y},${place}`, [cam, place]);
  if (!c) return null;
  return (
    <div className="relative aspect-[248/132] w-full overflow-hidden bg-world-scene-edge-dark">
      <Canvas key={key} dpr={0.6} camera={{ fov: 55, near: 0.1, far: 80 }} gl={{ antialias: false }}>
        <color attach="background" args={[c['scene-edge']]} />
        <hemisphereLight args={[c.sheet, c['scene-deep'], 1.1]} />
        <directionalLight position={[-16, 22, 10]} intensity={1.2} />
        <Ground c={c} />
        <Buildings c={c} />
        <Trees c={c} />
        <Crowd c={c} walk={walkRef} count={24} />
        <Person place={place} c={c} />
        <Aim cam={cam} place={place} />
      </Canvas>
      {/* scanlines over the picture */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(255_255_255/0.05)_0_1px,transparent_1px_3px)]" />
    </div>
  );
}
