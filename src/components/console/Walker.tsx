// One person on the campus map, drawn flat like the buildings: a shadow, two legs, a backpack, a shirt, a head and
// hair. Most wear the white school uniform. Fictional figures: no faces, no real people.
import { cn } from '@/lib/utils';

/** Shirts, weighted towards the white uniform. */
const SHIRTS = ['fill-world-sheet', 'fill-world-sheet', 'fill-world-sheet', 'fill-wall-left', 'fill-relief', 'fill-world-sheet', 'fill-canopy-lit', 'fill-water-lit'];
const SKIN = ['fill-skin-1', 'fill-skin-2', 'fill-skin-3'];

/**
 * Leg angle in degrees for a stride phase (0..1 is one full stride: left forward, then right forward).
 * Driven by the distance actually walked, so the feet keep pace with the ground and never slide.
 */
export function legSwing(step: number): number {
  return 28 * Math.sin(step * Math.PI * 2);
}

interface Props {
  /** Feet position in view-box units. */
  x: number;
  y: number;
  /** Stride phase; grows with distance walked. */
  step: number;
  /** 1 walks screen-right, -1 screen-left. */
  facing: 1 | -1;
  /** Picks shirt and skin, so a crowd is not all one person. */
  look: number;
  /** 1 for the crowd; larger for the person an event is about. */
  size?: number;
  className?: string;
}

/** A steady look per person id, so Ben is always Ben, on the map and on a camera feed. */
export const lookOf = (id: string) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0);

/** The shirt and skin a look picks. */
export function looks(look: number): { shirt: string; skin: string } {
  return { shirt: SHIRTS[look % SHIRTS.length], skin: SKIN[(look * 2 + (look >> 3)) % SKIN.length] };
}

export function Walker({ x, y, step, facing, look, size = 1, className }: Props) {
  const a = legSwing(step);
  const bob = Math.abs(Math.sin(step * Math.PI * 2)) * 0.7;
  const { shirt, skin } = looks(look);
  return (
    <g data-part="figure" transform={`translate(${x} ${y}) scale(${facing * size} ${size})`} className={className}>
      <ellipse cx={0} cy={0} rx={4.2} ry={1.6} className="fill-world-scene-edge/55" />
      {[1, -1].map((side) => (
        <rect key={side} data-part="leg" x={-0.9} y={0} width={1.8} height={6.6} rx={0.9} transform={`translate(${side * 1.1} -6.6) rotate(${side * a})`} className="fill-world-sheet-ink" />
      ))}
      <g transform={`translate(0 ${-bob})`}>
        <rect data-part="bag" x={-4.7} y={-13} width={2.6} height={5.2} rx={1} className="fill-avenue" />
        <rect data-part="body" x={-3} y={-13.6} width={6} height={7.6} rx={2.2} className={shirt} />
        <circle data-part="head" cx={0.3} cy={-16.4} r={2.7} className={cn(skin)} />
        <ellipse cx={-0.5} cy={-17.7} rx={2.8} ry={1.9} className="fill-hair" />
      </g>
    </g>
  );
}
