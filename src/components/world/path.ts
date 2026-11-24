// The walkable campus: a graph of the roads and paths in campus.ts. You walk along its edges in seat 1.
// Points closer than MERGE are one node; a node that lies on another road's edge is joined to that edge's ends, so a
// spoke meets the oval loop and a side road meets the avenue. Pure: no React, no three.js.
import { OVAL_ROUTE, ROUTES, SPOKES, type Pt } from '@/components/console/campus';

export interface Graph {
  nodes: Pt[];
  edges: [number, number][];
}

const MERGE = 0.3;
const TOUCH = 0.35;

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function segDist(p: Pt, a: Pt, b: Pt): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  return dist(p, [a[0] + dx * t, a[1] + dy * t]);
}

let cached: Graph | undefined;

/** The campus graph (built once). */
export function campusGraph(): Graph {
  if (cached) return cached;
  const nodes: Pt[] = [];
  const edges: [number, number][] = [];
  const key = new Set<string>();
  const node = (p: Pt) => {
    const i = nodes.findIndex((n) => dist(n, p) < MERGE);
    if (i >= 0) return i;
    nodes.push(p);
    return nodes.length - 1;
  };
  const edge = (a: number, b: number) => {
    if (a === b) return;
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (key.has(k)) return;
    key.add(k);
    edges.push([a, b]);
  };
  for (const line of [OVAL_ROUTE, ...SPOKES, ...ROUTES]) for (let i = 1; i < line.length; i++) edge(node(line[i - 1]), node(line[i]));
  // join nodes that sit on another edge (a spoke's end on the oval, a side road on the avenue)
  for (const [i, p] of nodes.entries()) {
    for (const [a, b] of [...edges]) {
      if (a === i || b === i) continue;
      if (segDist(p, nodes[a], nodes[b]) < TOUCH) {
        edge(i, a);
        edge(i, b);
      }
    }
  }
  cached = { nodes, edges };
  return cached;
}

export function nearestNode(g: Graph, p: Pt): number {
  let best = 0;
  for (let i = 1; i < g.nodes.length; i++) if (dist(g.nodes[i], p) < dist(g.nodes[best], p)) best = i;
  return best;
}

/** The shortest walk between two nodes, as node indices from `from` to `to` (Dijkstra). */
export function pathBetween(g: Graph, from: number, to: number): number[] {
  const n = g.nodes.length;
  const d = new Array<number>(n).fill(Infinity);
  const prev = new Array<number>(n).fill(-1);
  const done = new Array<boolean>(n).fill(false);
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b] of g.edges) {
    const w = dist(g.nodes[a], g.nodes[b]);
    adj[a].push([b, w]);
    adj[b].push([a, w]);
  }
  d[from] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0 || u === to) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (d[u] + w < d[v]) { d[v] = d[u] + w; prev[v] = u; }
  }
  if (d[to] === Infinity) return [from];
  const out = [to];
  while (out[0] !== from) out.unshift(prev[out[0]]);
  return out;
}

/** A point moved `step` toward `target`, stopping on it. */
export function stepToward(p: Pt, target: Pt, step: number): Pt {
  const d = dist(p, target);
  if (d <= step) return [target[0], target[1]];
  return [+(p[0] + ((target[0] - p[0]) * step) / d).toFixed(6), +(p[1] + ((target[1] - p[1]) * step) / d).toFixed(6)];
}
