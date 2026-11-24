# Simulator v2: the console, done properly (phase B), built as the Monday screen of phase A

Date: 2026-11-24 · Status: draft for owner approval · Follows: `2026-11-24-console-redesign-design.md` (Part A data layer and Part B console UI, both shipped)

## Intent and the why

The owner looked at `/simulator/` after the rest of the site was redesigned and said it "still looks so raw and AI generated". It is the one page still in the first prototype's voice: extra-bold and black type everywhere, all-caps tracked labels, three equal columns competing, about twenty coloured effect chips on screen at once, "Why? The rule behind this" repeated under every record entry, plain white boxes for the campus, and a section under the map in a third visual style (a plain list beside a brown warning box).

The point of the simulator, for the instructor who grades it: every rule a university sets for face recognition decides who is hurt and who is protected. The rule-based model and the simulated Monday already prove that. The experience does not yet tell it: everything is shown at once, as a monitoring dashboard.

Agreed sequence (owner, in conversation): **B then A**. B rebuilds the console as a designed product now. A later wraps it in a story (proposal, decisions, Monday, verdict). B must be built knowing A is coming, so nothing in B is thrown away: B's screen *is* A's step 3 and A's "change one rule" loop.

## Goals

1. The simulator reads as the same product as the landing page and the dossier pages: one type voice, one radius family, the same tokens, the same restraint.
2. One thing ranks first on screen: the campus and what happened on it. The record ranks second, the scores third, the settings are reachable but quiet.
3. Colour carries meaning only where it means something: harm (alarm), help (relief), the score bands (ScoreBar). Chips appear only where a choice is being made.
4. The campus looks like a designed, fictional Philippine campus, not a set of white boxes.
5. Everything that works today keeps working: URL sync, presets, pin and compare, copy link, play and show whole day, follow events, change marks (NEW and GONE), the "Why?" links into `/model/`, phone layout, reduced motion, the dev stress toggle, every existing test's behaviour.

## Non-goals

- No change to the model, the day rules, the roster or the scores (`src/model/*` untouched except tests if a fixture needs it).
- Phase A (proposal, decision steps, verdict screen) is not built here; it is outlined at the end so B leaves room for it.
- Not a new colour world: the cobalt site plan, alarm, relief and paper stay.

## Anti-goals (a failure even if it works)

- A dashboard grid of equal cards: the "AI-made" look this replaces.
- Chips or coloured text used as decoration; orange text on cobalt (2.9:1).
- Weight 700-900 or all-caps tracked labels anywhere in the console.
- Any real university mark, real campus layout, landmark or photograph of a person (standing constraint, `PRODUCT.md`).
- Losing a feature that works today to make the layout simpler.

## Constraints (standing)

- Semantic tokens only; one font; lucide icons; shadcn and Radix primitives extended by variants, never one-offs (`CLAUDE.md`).
- Headline weight 500 on the site; the console may use 600 for the event headline and numbers, never above.
- Never invoke the impeccable skill. Skills installed globally only.
- The stamp's colour (currently violet `--stamp`, which the taste skill bans) is the owner's call, deferred by them; B keeps the stamp's shape and colour token untouched and the decision open.
- No public repo or Pages publish without the owner's explicit yes.

## Approaches considered

- **A. Decide, then live with it.** A four-step story: the vendor's proposal, seven decisions in groups with the evidence beside each, Monday on the campus, the verdict (scores, four lenses, comparison with Lockport and Skellefteå), then a "change one rule" loop. Strongest for an ethics course; most new work.
- **B. The console, done properly.** The same single screen with real hierarchy: big campus, a quiet settings drawer, the record as a timeline, the scores as an instrument panel. Least new work; still a single screen, so it fixes the look, not the missing story.
- **C. The day as the spine.** A 06:00 to midnight timeline across the screen, each event a scene with the campus zoomed to it, settings in a toolbar. Vivid, but makes the decisions feel secondary.

**Chosen: B now, then A** (owner). B is designed as A's step 3 and its "change one rule" tool, so B's work is kept when A arrives.

## The design (phase B)

### Structure, desktop (1024px and wider)

```
┌ site header (unchanged) ─────────────────────────────────────────────────────────────┐
├ console bar ─────────────────────────────────────────────────────────────────────────┤
│ ● CampusID · fictional   Setup: Lockport ▾   [Change the rules]   ▶ Play the day   ⏭  │
├──────────────────────────────────────────────────────────┬───────────────────────────┤
│ Monday 07:30 · Gate 2                                    │ The record                │
│ Ben, wearing a face mask, is matched to someone else…    │ 07:30 ● Ben T.  stamp     │
│ ┌──────────────────────────────────────────────────────┐ │       line…               │
│ │                                                      │ │ 08:05 ● Carla D.          │
│ │                 the campus (largest area)            │ │ …                         │
│ │                                                      │ │                           │
│ └──────────────────────────────────────────────────────┘ │ selected: Read the rule → │
│ ─────●───●──●──── day track ───────────●────────         │                           │
│ 55 ▬▬  80 ▬▬▬  45 ▬▬  75 ▬▬▬  55 ▬▬  55 ▬▬   Pin · Copy  │                           │
└──────────────────────────────────────────────────────────┴───────────────────────────┘
 below: "What the rules did" and "Legal and policy notes" on the paper sheet (dossier style)
```

- **Console bar** (one row, under the site header): the CampusID mark and "fictional system"; the active setup as a quiet select ("Setup: Lockport", "Setup: your own"), listing the four cases; a secondary button **Change the rules** that opens the drawer; the primary **Play the day** (alarm fill, ink text) and **Show whole day**.
- **Main area, two columns** (about 8 of 12 and 4 of 12; the settings column is gone):
  - The **event headline** sits in its own band above the campus, no longer over the buildings. Weight 600, sentence case, the fitted sizes from the break-ui fix kept (measured fit, never clipped). The meta line above it ("Monday 07:30 · Gate 2") in muted ink.
  - The **campus** takes the rest of the column's height. Its controls (zoom, rotate, follow, reset) become one small grouped toolbar in the lower left corner with an icon each and tooltips, instead of five separate pills.
  - Under it, the **day track** (the outcome ticks stay) and the **instrument panel**: the six meters as in the current `Audit` (ink number, `ScoreBar`, short name and band word), then Pin and Copy link at the right as quiet text buttons.
  - The **record** in the right column, on paper, as a timeline: a time gutter, a vertical hairline with an outcome dot per entry (alarm for harm, relief for help, muted for gain and routine), the person in weight 600, the line, the stamp (shape and colour unchanged), NEW and GONE marks. "Why? The rule behind this" appears **only on the selected entry** (the entry in focus, exactly as `aria-current` works today: the clicked one, else the latest while playing, else the featured one once the day has ended; so the link moves with the headline during play, which is intended: it always explains what the headline shows. *Builder check, my call.*), named after the rule ("Read the rule: 1:N identification from cameras"), which also fixes the identical link names.
- **The settings drawer** ("Change the rules"): a sheet sliding in from the right, about 420px wide, over the record, with the campus still visible. Inside: the four cases as a 2x2 grid with the active case's note, then the three groups (What it's for, How it sees, Who answers for it) as rows. **Closed rows show the name and the chosen value only, no chips.** The open row shows the question and the option cards with their effect chips (the `EffectChips` primitive), which is the only place chips appear. Changing an option applies at once (as today); the record marks what changed. Escape and a close button dismiss it; focus moves into the drawer on open and back to the trigger on close. It is built on the Radix Dialog primitive (shadcn Sheet pattern), checked against its docs before writing.
- **A summary of the current rules** stays visible without opening the drawer: a single line under the console bar, the seven short values separated by thin dividers ("Attendance only · 1:1 at gate · Consent form · …"), each a button that opens the drawer at its row. This is what replaces the permanent settings column.

### Below the stage

"What the rules did" and "Legal and policy notes" move onto the paper sheet in the dossier treatment used on `/model/`: rule rows with the trigger, title and `EffectChips size="md"`, each linking to its `/model/#id`; notes as muted panels linking to `/model/#note-<id>`. Same headings and order as today.

### Type, radius, colour

- Weights: 400 body, 500 labels and headings, 600 for the event headline, score numbers and names in the record. No 700-900. No uppercase tracked labels: group labels become sentence case at 13px, muted.
- Radius: 20px outer panels (`--r-lg`), 12px inner panels and cards, pills only for buttons and chips.
- Colour: alarm only as a fill (buttons, harm dots, the low band, losses); relief for help and the high band; numbers and words in ink.

### The campus art

Still fictional, still isometric, still the same geometry and camera logic (`campus.ts` positions, `camerasFor`, `PLACE`, `ROUTES` unchanged so events land where they do today). Redrawn surfaces:

- Buildings get a roof line and a facade detail (window bands, an entrance), two tones of the existing wall tokens, so they read as buildings, not boxes.
- A Philippine campus vocabulary, all generic and invented: covered walkways between the main buildings, large acacia-style canopy trees by the oval, a flagpole on the quadrangle, a covered court by the gym, the jeepney stop by the gate, a canteen with a canopy. No real landmark, statue or mark.
- Labels: sentence case, 12px, weight 500, on small paper tags; place names unchanged (they are `PLACE` keys the events use).
- **The landing hero uses the same art** (it draws `CampusScene` with `controls={false}`): one product, one campus. The plan includes a visual pass of the hero at 1440 and 390: crop, the result card's placement, label readability at hero scale. *Builder check, my call, from goal 1.*
- Cameras: a clear camera glyph with its view cone in translucent alarm; the camera count per setup is unchanged.

### Phone (under 1024px)

Order: console bar (compact: setup select and Play), the rules summary (horizontally scrollable line), headline, campus (square), day track and the sticky score strip (as today), the record, then the sections below. The drawer becomes a **bottom sheet** (same content, full width, about 85% height, safe-area padding) that **follows the finger and closes when dragged down or flicked** (owner's choice). It is built with shadcn's Drawer, which adds one dependency, `vaul`; its docs are read before writing. The drawer's content is one component shared by the desktop sheet (Radix Dialog) and the phone sheet (vaul), so the two cannot drift. vaul runs its own spring on the phone; the desktop timings below apply to the desktop sheet. The touch rules from the mobile pass stay (vertical swipe scrolls the page over the campus).

### Motion

Drawer and sheet: slide 240ms ease-out in, 200ms out; reduced motion: no slide, fade only. The record's NEW highlight and the stamp's arrival stay as they are. No new looping motion.

### What stays exactly as it is

`useDay`, `simulateDay`, `diffDays`, `evaluate`, URL sync (`configToSearch`, `searchToConfig`, `searchToCompare`), pin and compare, copy link, follow events, the dev stress toggle and fixtures, `Headline`'s measured fit, `ScoreBar`, `EffectChips`, the live region that announces events once.

## Accessibility

- The drawer is a modal dialog with a title ("Change the rules"), focus trap, Escape to close, focus returned to its trigger. The rules-summary buttons say which rule they open ("Change matching mode, now 1:1 at gate").
- Record entries stay buttons with `aria-current` for the selected one; the single "Read the rule" link has a unique name.
- Meters keep `role="meter"` with the same `aria-valuetext` (tests rely on it).

## Testing

- Existing `Console.test.tsx` behaviour holds; tests that find controls in the old settings column are updated to open the drawer first.
- New tests: the drawer opens from "Change the rules" and from a summary item at the right row; Escape closes it and returns focus; closed rows show no effect chips; only the selected record entry has the rule link, and its name names the rule; choosing an option in the drawer updates the meters and marks the record.
- Visual check in the owner's Chrome at their window size and at 390x844 (Playwright, said first), every stress state (Demo, Worst case, Empty, One, Every rule), dark scheme.

## Left to the builder

Exact spacing, the drawer's internal scroll, icon choice per campus control (lucide), how the summary line truncates at mid widths (it must stay one line and scroll horizontally rather than wrap), the art's exact shapes within the rules above.

## Phase A, outlined (not built here)

1. **The proposal:** a full screen, the vendor's pitch for CampusID (fictional), what it promises and costs, written from the case evidence.
2. **Your decisions:** the seven questions in three groups, one group per step, each option with its effect chips and one line of evidence linking to its source.
3. **Monday:** this phase B screen, starting with the day playing.
4. **The verdict:** the six scores large, the four ethical lenses read against the choices, the comparison with Lockport and Skellefteå, then "Change one rule", which opens this phase's drawer and replays the day with the changes marked.

B leaves room for A by keeping the settings in a drawer (A's step 2 and its "change one rule" both use it) and keeping the scores compact (A's verdict shows them large).
