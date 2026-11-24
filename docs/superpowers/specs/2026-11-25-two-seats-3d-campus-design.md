# Two seats in one world: the 3D campus

Date: 2026-11-25 · Status: draft for the owner's approval · Follows: `2026-11-24-operator-console-design.md`

## Intent and why

The owner wants the simulator to stop feeling flat, with Bruno Simon's portfolio as the inspiration: a toy-like 3D
world you move through, not a page you scroll. Asked what the 3D world should make a visitor remember about campus
surveillance, the owner chose **switching seats: two seats in one world**. The visitor is first **the watched** (a
student walking onto campus, scanned by cameras they cannot see behind) and then **the watcher** (the CampusID
operator at the desk built in the previous project). An alert at the desk is about the student they just were. The
verdict tells the truth about both seats.

The essence being taught: surveillance is a one-way window. The visitor stands on both sides of it.

## Goals

1. One 3D campus, in a toy-diorama style (chunky low-poly, soft shadows, the site's cobalt/white/green palette, small
   playful reactions), built from the existing campus geometry in `src/components/console/campus.ts`.
2. **Seat 1, the watched:** the visitor is a student called **You**. They move through the campus themselves (keyboard
   or tap-to-walk along the campus paths) on Monday morning: main gate, along the oval, to the IS 201 classroom, or into
   the Security office. Camera heads turn to follow them; when a camera's cone catches them, the moment freezes briefly
   and a tag appears over them ("Identified · 0.91").
3. **The switch:** walking into the Security office (the control room) and sitting down hands over to seat 2. A "Skip to
   the desk" control does the same without walking.
4. **Seat 2, the watcher:** the operator desk from the previous project, unchanged in behaviour. Its map becomes the 3D
   campus seen from above, and its camera feeds are rendered from each camera's real position in the 3D world.
5. **The alert about You:** among the shift's alerts is one about the student who entered at 07:15 (You). It is a
   **false** match (owner-approved direction: the system mistakes you for someone). The verdict reveals it.
6. **The system as objects shaped by the seven rules:**
   - cameras: gate readers only (1:1, on-card) or poles everywhere (1:N), heads that track the nearest person;
   - data path: a light pulse from a camera along a cable to the gate (on-device), to the server room in Admin
     (campus), or off campus to a distant data centre (cloud);
   - records: a stack in the server room that grows with each match; dissolves (delete), keeps (semester), never
     stops (indefinite);
   - watchlist: a board in the control room with featureless faces pinned to it, only when the purpose includes it.

## Non-goals

- Free roam with a physics engine, driving, collisions, knock-over props (approach 2; maybe later).
- Real faces, photos, real people, real places or marks (standing constraint); no real UP Diliman map.
- Recreating Bruno Simon's site, car, assets, look or music. Inspiration only: our campus, our art.
- Changing the operator desk's rules, scoring or verdict (the previous project's spec stands).
- The landing page hero (keeps the SVG drawing for now: about 250 KB less on the front page).

## Anti-goals

- A game that hides the ethics: walking must lead to the point (being watched), not to a hunt for collectibles.
- A copy of Bruno Simon's portfolio in looks or mechanics.
- A world that stutters on a mid-range phone or in a browser with heavy extensions (lesson from this project: per-frame
  motion lives in the render loop, never in React state or DOM).
- Text that cannot be read: alerts, tags and the desk stay HTML over the canvas, not text drawn in 3D.

## Constraints

- three, @react-three/fiber 9.8, @react-three/drei 10.7 are installed and approved. No physics engine.
- Only the simulator page loads three.js (code-split); the rest of the site stays as it is.
- Colours come from the site's semantic tokens (read the CSS custom properties at runtime), never new hex in components.
- Reduced motion: no camera glides or swaying; the walk becomes "tap a destination, appear there"; the freeze-frame
  is a still tag.
- A low tier for weak devices (detected by `navigator.hardwareConcurrency`, device pixel ratio, or a failed frame
  budget): no shadows, fewer walkers, feeds at lower resolution. WebGL unavailable: the current SVG map is the fallback.
- Deadline: the course project is due 2026-12-19.

## Approaches considered

1. **One world, two views (chosen).** One 3D scene; seat 1 uses a follow camera behind You with keyboard or
   tap-to-walk along a path graph; seat 2 uses the same scene from above as the desk's map, plus feed cameras. Fits
   phones and the deadline.
2. Full free roam with physics (driving, collisions, props). Most like the inspiration; several times the work;
   phone controls risky against the deadline.
3. A guided cinematic through the morning, then the desk. Cheapest; "watching a video" again, which the owner rejected.

## The design

### Flow of a visit

1. Arrive (06:55): the camera settles behind You at the main gate. A short line: "Monday. You have IS 201 at 08:00."
2. Walk (06:55 → ~07:15): the clock moves with the walk. Earlier events (Ana, Dani) happen around You and enter the
   record. Under 1:N, cameras catch You on the way; under 1:1, only the gate reader.
3. The switch: at the Security office door, "Take the desk" (or the Skip control at any time). The camera moves into
   the control room; the desk UI (the existing console) fades in over the canvas.
4. The shift runs from where the walk left the clock. The alert about You (07:15, Main gate, identity, false, score
   0.88) is the first to wait.
5. Verdict as before; its first line is about You.

### Movement (seat 1)

- A path graph built from `campus.ts` routes and spokes (the walkable network). You move along it: arrow keys/WASD
  choose the next edge at junctions; tap or click a spot snaps to the nearest node and walks there.
- Walk speed, a little bob, footstep dust puffs (instanced, pooled). Trees sway as You pass (shader or per-frame
  rotation on a few nearby trees only).

### The world

- Ground: the campus slab, lawn, oval road, lagoon (gentle animated water), avenue.
- Buildings: extruded boxes with window bands, roofs, the clock tower; the Security office with a lit window and a
  readable interior (screens, desk, chair, watchlist board when on).
- People: instanced figures (body, head, bag) walking the existing routes; named people appear at their event times.
- Light: a sun that moves with the clock (warm low light at 07:00 and 17:00, night with lit windows and pole lamps).
- Cameras: pole + head; the head rotates toward the nearest person in its cone; a soft cone mesh shows coverage.

### Seat 2 inside the world

- The desk's map pane renders the same scene with an overhead orthographic-ish camera (the current isometric angle).
- Feeds: a small render target per visible feed, rendered only while shown, at low resolution with a scanline pass;
  the alert card's feed shows the real view from that camera.

### Model changes

- Roster: `you` — "You", role student, named, no traits.
- Day: `you-scanned` 07:15 Main gate, alert `{ id: 'you', truth: 'false', score: 0.88, kind: 'identity' }` with three
  outcomes in the existing voice; automatic variants per review setting like Ben's.
- Everything else in the model unchanged.

## Decided by the owner

- Switching seats is the essence; two seats in one world; You play yourself; approach 1 (one world, two views); the
  operator is a room in the world and the system is visible as objects; inspiration Bruno Simon without copying.

## Resolved after the builder check (the builder's calls, for the owner to check)

1. **When the You alert exists.** Like Ben: under 1:N matching with campus or cloud processing. Under 1:1 or
   on-card templates, the gate verifies You correctly and no alert is raised (seat 1 shows "Verified · card"). Under
   opt-out, the 1:N cameras still scan You (as with Dani). The You alert is **always the operator's own call** when
   review is spot or all-appeal: it is pinned and left out of the spot-check count, so every other alert's sampling is
   unchanged. With review None, it is actioned automatically like any other ("your own flag stands with no one to
   check").
2. **Fixed times.** You start outside the Main gate at 07:10; walking through the gate triggers the scan, at a fixed
   07:15. The model stays deterministic. In seat 1 the clock follows the walk but stops at 07:29, before Ben's alert
   at 07:30, so nothing the operator must decide passes during the walk. The shift starts at max(clock, 07:15). Skipping
   before the gate counts as walking through it.
3. **Lifecycle.** The switch is one-way per shift. "Play the shift again" starts again in seat 1. A rule change at the
   desk restarts the desk at 07:15 (the walk counts as done). A first visit (no rules in the URL) opens in seat 1. A
   link that carries rules opens at the desk, with a "Walk the campus" control to enter seat 1. Seat 1 uses the
   current rules.
4. **The verdict and the walk.** The verdict gains a first row for You (the alert's truth) and one line about the walk:
   how many cameras caught You and where the record went (gate, campus server, or vendor). The record stack in the
   server room counts the model's matches that day, including You.
5. **The cut line,** in order, each step leaving a whole experience:
   - **must:** the world, walking, camera heads that track, the freeze tag, the switch, the 3D map on the desk, the
     You alert, the WebGL-unavailable fallback;
   - **should:** feeds rendered from the 3D cameras, the sun and night;
   - **could:** data pulses, the record stack, the watchlist board, water, swaying trees, footstep dust.
6. **Seat 1 does not give the twist away.** The tag stays neutral: "Identified · 0.88" (the alert's score, no name) under
   1:N, and "Verified · card" under 1:1. The desk asks "Is this the student who entered at 07:15?", and only the verdict
   says it was You and that the match was wrong.

## Left to the builder

- Exact materials, shapes, timings, path-graph details, tier thresholds, feed resolution.
- How the HTML desk overlays the canvas on phones (sheet vs full screen).
- The wording of the arrival line and the You alert (for the owner to approve).
