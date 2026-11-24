# Two Seats, 3D Campus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the simulator one 3D campus the visitor first walks as a watched student ("You") and then watches from
the operator's desk, where an alert about You waits.

**Architecture:** Pure logic first (model: You and the alert; `path.ts`: the walkable graph; `visit.ts`: the two-seat
state machine around the existing shift reducer; `sight.ts`: which camera sees a point). Then an R3F scene
(`src/components/world/`) built from `campus.ts` geometry, loaded with `React.lazy` only on the simulator, falling back
to the SVG `CampusScene` without WebGL. Per-frame motion lives in `useFrame` and refs, never React state.

**Tech Stack:** three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7, React 19, TypeScript, Astro 7, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-25-two-seats-3d-campus-design.md`

## Global Constraints

- No physics engine; no new dependencies beyond three, @react-three/fiber, @react-three/drei.
- Only the simulator loads three.js (`React.lazy` + dynamic import); the landing hero keeps the SVG `CampusScene`.
- Colours from the site's CSS custom properties, read at runtime (`getComputedStyle(document.documentElement)`);
  no new hex in components.
- Per-frame motion in `useFrame`/refs; React state may change at most on events (a catch, a seat switch), not per frame.
- Text the visitor reads (tags, alerts, the desk) is HTML over the canvas, never 3D text.
- No real faces, people, places or marks; no copying Bruno Simon's site, assets or look.
- Seat 1 never names who You were taken for: tag "Identified · 0.88" under 1:N, "Verified · card" under 1:1/on-card.
- The You alert: `id 'you'`, 07:15, Main gate, identity, truth `'false'`, score 0.88; pinned as the operator's call
  under spot and all-appeal (left out of the spot-check count); automatic under review None.
- Seat 1 clock: starts 07:10 outside the Main gate; the gate scan is at a fixed 07:15; the walk clock stops at 07:29;
  the shift starts at max(clock, 07:15).
- Reduced motion: walking becomes "tap a destination, appear there"; no camera glides, no swaying.
- WebGL unavailable → the SVG `CampusScene`; the desk works unchanged.
- Cut order if time runs short: could (data pulses, record stack, watchlist board, water, sway, dust) before should
  (3D feeds, sun/night) before must.
- Commits carry no Claude co-author or attribution line.

## Review Focus

1. Skipping to the desk before reaching the gate: the You alert still exists at 07:15 and is the first to wait (Task 2).
2. A rule change at the desk: the desk restarts at 07:15 with the walk counted done; it never drops the visitor back on
   foot or loses the You alert (Task 2).
3. Spot checks: adding the You alert must not change which other alerts are sampled (Task 1).
4. A link with rules opens at the desk, a bare visit opens on foot; "Play the shift again" goes back on foot (Task 2/7).
5. Keyboard: arrow keys/WASD walk only in seat 1 and never while focus is in a form control; at the desk C/R/D keep
   working (Task 5).

---

### Task 1: You and the alert about You (model)

**Files:** Modify `src/model/roster.ts`, `src/model/roster.test.ts`, `src/model/day.ts`; Test `src/model/you.test.ts`

**Interfaces:**
- Produces: roster person `{ id: 'you', name: 'You', role: 'student', named: true, traits: {} }`; events
  `you-scanned-none` / `you-scanned-spot` / `you-scanned-all` (07:15, Main gate, `who: ['you']`, `when` like Ben's plus
  the review value) sharing `YOU: AlertSpec` (`truth 'false'`, `score 0.88`, `kind 'identity'`);
  `callsNeeded` puts `'you'`'s event first in the list under spot and all, and samples the others as before.

- [ ] **Step 1: Failing tests** in `you.test.ts`: under the operator shift the day has exactly one alert with
  `alert.id === 'you'` at 07:15, Main gate, truth `'false'`, score 0.88; under `matching: 'one-to-one'` and under
  `processing: 'on-device'` there is none; under `review: 'spot'`, `callsNeeded` = `[youEventId, ...previousSpotSample]`
  where `previousSpotSample` is computed over the alerts excluding You (every second one from the first); under
  `review: 'none'` `callsNeeded` is `[]`; roster test's named cast includes `'you'` and the name regex allows "You".
- [ ] **Step 2: Run** `pnpm vitest run src/model` — Expected: FAIL.
- [ ] **Step 3: Implement.** Roster name test: allow exactly `You` besides "First L.". Three outcomes in the day's voice
  (confirm: held at the gate as someone else, misses the start of class; review: a guard checks your ID, cleared in
  minutes; dismiss: you walk on without knowing). Automatic lines per review setting like Ben's.
- [ ] **Step 4: Run** `pnpm vitest run` — Expected: PASS (update operator-shift alert-count expectations: 7 alerts, 2
  true; ratio test still ≤ 0.4).
- [ ] **Step 5: Commit** `feat(model): You, and the alert about You`

### Task 2: The visit: two seats around the shift

**Files:** Create `src/components/world/visit.ts`, `src/components/world/visit.test.ts`; Modify
`src/components/console/shift.ts` (allow a start clock)

**Interfaces:**
- Consumes: `shiftReducer`, `initialShift` (shift.ts).
- Produces:
  - `initialShift(step: boolean, clock = DAY_START)` (new optional clock).
  - `type Seat = 'walk' | 'desk'`; `interface VisitState { seat: Seat; walkClock: number; catches: number; gatePassed: boolean }`
  - `WALK_START = 7 * 60 + 10`, `GATE_TIME = 7 * 60 + 15`, `WALK_STOP = 7 * 60 + 29`
  - `initialVisit(opensAtDesk: boolean): VisitState`
  - `visitReducer(s: VisitState, a: { type: 'walk'; dt: number } | { type: 'gate' } | { type: 'caught' } |
    { type: 'takeDesk' } | { type: 'again' } | { type: 'rulesChanged' }): VisitState`
  - `shiftStartClock(s: VisitState): number` = `Math.max(s.walkClock, GATE_TIME)`

- [ ] **Step 1: Failing tests:** `initialVisit(false)` → seat walk, walkClock 07:10; walking advances walkClock and
  never past 07:29; `gate` sets gatePassed and walkClock ≥ 07:15; `caught` counts; `takeDesk` → seat desk and
  gatePassed true (skipping counts as passing the gate); `initialVisit(true)` → seat desk; `again` → seat walk at
  07:10 with catches 0; `rulesChanged` at the desk → stays desk (walk counted done); `shiftStartClock` of a visit
  whose walkClock is 07:12 → 07:15, of 07:20 → 07:20.
- [ ] **Step 2: Run** `pnpm vitest run src/components/world` — Expected: FAIL.
- [ ] **Step 3: Implement** both; the walk clock advances at 1 minute of day per second of walking (`dt` seconds).
- [ ] **Step 4: Run** `pnpm vitest run` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(world): the two-seat visit state`

### Task 3: The walkable graph and what a camera sees

**Files:** Create `src/components/world/path.ts`, `sight.ts`, tests beside them

**Interfaces:**
- Consumes: `ROUTES`, `SPOKES`, `PLACE`, `camerasFor`, `Cam` (campus.ts).
- Produces:
  - `interface Graph { nodes: Pt[]; edges: [number, number][] }`; `campusGraph(): Graph` (route and spoke points as
    nodes, merged within 0.3 units; consecutive points as edges)
  - `nearestNode(g: Graph, p: Pt): number`; `pathBetween(g: Graph, from: number, to: number): number[]` (Dijkstra)
  - `stepToward(p: Pt, target: Pt, dist: number): Pt`
  - `seenBy(p: Pt, cams: Cam[]): number | undefined` — index of the nearest camera whose cone contains p (the
    `cameraFor` rule: within `r + 0.4` and within `spread + 12°`, or closer than 1)

- [ ] **Step 1: Failing tests:** the graph is connected (BFS from the Main gate node reaches the IS 201 classroom and
  the Security office nodes); `pathBetween` from Main gate to IS 201 classroom starts and ends at those nodes and every
  hop is an edge; `seenBy` returns a camera for `PLACE['Main gate']` under the operator shift and under 1:1, and
  `undefined` for the field centre under 1:1.
- [ ] **Step 2: Run** — Expected: FAIL. **Step 3: Implement.** **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `feat(world): walkable campus graph and camera sight`

### Task 4: The 3D campus (static world)

**Files:** Create `src/components/world/World.tsx` (Canvas, lights, scene), `Ground.tsx`, `Buildings.tsx`, `Trees.tsx`,
`Cameras3D.tsx`, `Crowd.tsx` (instanced), `palette.ts` (`readPalette(): Record<string, string>` from CSS vars),
`webgl.ts` (`hasWebGL(): boolean`, `tier(): 'high' | 'low'`); Modify `Console.tsx` (lazy-load World as the map)

**Interfaces:**
- Consumes: campus.ts geometry (`BUILDINGS`, `OVAL`, `LAGOON`, `ACACIAS`, `ROUTES`, `ROUTE_LENGTHS`, `camerasFor`,
  `isoRaw` only for parity checks), `walk` from `useDay`.
- Produces: `World({ config, focus, follow, walk, clock, view }: { …CampusScene props; view: 'top' | 'follow' })`,
  grid units mapped as `x → x`, `y → z`, 1 unit = 1 metre-ish, buildings extruded by `h`.

- [ ] **Step 1: Failing tests** (pure helpers): `readPalette()` returns every key the world uses from a stubbed
  `getComputedStyle`; `hasWebGL()` is false when `canvas.getContext` returns null; `tier()` returns `'low'` when
  `hardwareConcurrency <= 4` or `devicePixelRatio > 2.5`. Console test: with `hasWebGL` false the SVG map is used
  (`img` named /cameras active/ present).
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** the static world in the toy-diorama style: rounded low-poly shapes (`RoundedBox` from
  drei), soft directional light with shadows on `high` tier only, a hemisphere light, the cobalt ground, lawn, oval
  road, lagoon, acacias (instanced), camera poles with heads, the crowd as one `InstancedMesh` per part updated in
  `useFrame` from `walk`. Console renders `World view="top"` in the map pane when WebGL is available (lazy, with the SVG
  map as the Suspense fallback).
- [ ] **Step 4: Run** `pnpm vitest run && pnpm astro check && pnpm astro build`; check the simulator chunk split
  (three.js not in the index page's scripts). **Look** at it in the owner's Chrome (1440) and Playwright (390): fix what
  you see.
- [ ] **Step 5: Commit** `feat(world): the 3D campus as the desk's map`

### Task 5: Seat 1, the watched

**Files:** Create `src/components/world/You.tsx` (avatar, controls, follow camera), `WalkHud.tsx` (HTML: arrival line,
freeze tag, Take the desk / Skip), Modify `World.tsx`, `Cameras3D.tsx` (heads track the nearest person), `Console.tsx`
(visit state; seat 1 shows the world full-bleed with the HUD; seat 2 the desk)

**Interfaces:**
- Consumes: `visitReducer` (Task 2), `campusGraph`, `pathBetween`, `stepToward`, `seenBy` (Task 3).
- Produces: `WalkHud({ tag, onTakeDesk, onSkip, nearOffice }: …)`; keyboard handler ignores events from form controls.

- [ ] **Step 1: Failing tests** (`WalkHud` and Console): first visit (bare URL) shows "Monday. You have IS 201 at
  08:00." and "Skip to the desk"; `?purpose=…` link opens at the desk with a "Walk the campus" control; the tag text
  is exactly "Identified · 0.88" under the operator shift and "Verified · card" under 1:1, and never contains a name;
  "Skip to the desk" shows the desk with the You alert waiting first; arrow keys do nothing while the setup select has
  focus; reduced motion: tapping a destination moves You there without a glide.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement.** You moves along the graph (keys choose the next edge at junctions; tap = `nearestNode` +
  `pathBetween`); the follow camera trails behind and above; crossing the Main gate node dispatches `gate`; each new
  `seenBy` camera dispatches `caught` once and freezes motion for 600 ms with the tag over You; the Security office node
  shows "Take the desk".
- [ ] **Step 4: Run** tests and build; **look** at it (Chrome 1440, Playwright 390): walk to the office, get caught,
  take the desk.
- [ ] **Step 5: Commit** `feat(world): seat 1, the watched`

### Task 6: Seat 2 inside the world, and the verdict about both seats

**Files:** Modify `World.tsx` (feed render targets), `AlertCard.tsx`/`CameraFeed.tsx` (accept a live texture source),
`Verdict.tsx` (You row first, the walk line), `Console.tsx`

**Interfaces:**
- Produces: `Verdict` gains `walk?: { catches: number; recordTo: 'gate' | 'campus' | 'vendor' }`; the You alert row is
  listed first; the desk question for You reads "Is this the student who entered at 07:15?".

- [ ] **Step 1: Failing tests:** Verdict lists You first with "The match was wrong: it was you, and you are not who the
  system said."; the walk line reads "On the way in, cameras caught you {n} times; your record went to {the gate reader
  | the campus server | the vendor's cloud}."; the alert card for You asks the 07:15 question and names no one.
- [ ] **Step 2: Run** — Expected: FAIL. **Step 3: Implement** (feeds: one low-res render target per visible feed,
  rendered only while mounted, CSS scanlines over it). **Step 4: Run**; **look** at the desk with a live feed.
- [ ] **Step 5: Commit** `feat(world): the desk sees the world; the verdict covers both seats`

### Task 7: Sun and night (should), then the could list

**Files:** Modify `World.tsx`; Create `Sky.ts` (`sunFor(clock): { dir: [number, number, number]; intensity: number;
warmth: number; lights: boolean }`)

- [ ] **Step 1: Failing tests:** `sunFor(7*60)` low and warm; `sunFor(12*60)` high, neutral; `sunFor(21*60)`
  intensity ≤ 0.15 and `lights` true.
- [ ] **Step 2–4:** implement; window emissive and pole lamps on when `lights`; look at 07:00, 12:00, 21:00.
- [ ] **Step 5: Commit** `feat(world): the sun moves with the clock`
- [ ] **Step 6 (could, each its own commit, stop when time runs short):** data pulses along cables by processing;
  the record stack in Admin by retention; the watchlist board in the control room by purpose; lagoon shimmer; tree
  sway near You; footstep dust.
