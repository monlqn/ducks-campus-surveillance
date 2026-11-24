# Operator console: you are the human in the loop

Date: 2026-11-24 · Status: draft for the owner's approval · Follows: `2026-11-24-simulator-v2-design.md`

## Intent and why

The owner's verdict on the simulator as built: "there's no console… it's like we're just watching a video." Today a
visitor sets seven rules in a drawer, presses Play and watches. Nothing during the day asks them to act.

The new simulator makes the visitor **the CampusID operator**. When the system flags someone, the day pauses and the
operator decides: **Confirm**, **Send for review** or **Dismiss**, with only what the system shows (a match score and a
drawn camera frame). Their calls change what happens to the person and **move the six scores**. At the end of the day
a verdict reveals which alerts were true. The course point becomes felt: being the human in the loop is hard, and the
machine's confidence is not the truth.

When the rules set **Human review: None**, the operator is **locked out**: alerts arrive, are actioned automatically,
and the buttons stay disabled with the reason shown. That is the "no human in the loop" lesson, felt.

## Goals

1. A desk layout that reads as a surveillance console: rules always visible, camera feed(s), an alert queue, the
   campus, the record and the audit, all on one screen at desktop sizes.
2. Alerts that pause the day and wait for the operator's decision (three buttons, keyboard shortcuts).
3. Operator decisions are **rules in the model**, with rationale and verified sources, shown on /model like every other
   rule, and they change the scores.
4. Some alerts are genuinely right (about one in four), so every button has a cost; the truth is hidden until the
   end-of-day verdict.
5. Review setting shapes the job: None = locked out; Spot checks = the operator decides on a sample (every second
   alert), the rest are auto-actioned; Every flag reviewed = the operator decides on every alert.

## Non-goals

- The 3D campus (three.js). It is the next project; this one keeps the SVG map behind the same props so the 3D scene
  can replace it later. three, @react-three/fiber and @react-three/drei are installed (owner approved) but unused here.
- Scoring the operator as a game (no points, streaks or "you win").
- Persisting decisions in the URL or across visits (a later step; pin/copy link keep sharing rules only).
- Phase A's committee story (proposal → decisions → verdict) beyond the end-of-day verdict described here.

## Anti-goals (failure even if it works)

- A game where one button always wins. If "always dismiss" or "always confirm" maximises every score, it failed.
- Decisions whose score effects have no cited rationale. Every effect is a model rule with evidence, like the rest.
- Real faces, photos, real people or real institutions' marks anywhere (standing constraint).
- An interface that hurries the operator with timers or alarms. The pressure comes from uncertainty, not a countdown.

## Constraints

- Rule-based and sourced: new rules go in `src/model/model.ts` with `Rationale` (why, evidence keys, assumptions,
  owner); new references go in `src/model/references.ts` and are verified before shipping (status VERIFIED).
- Scores stay "hypothetical, not predictions"; the audit copy already says so.
- Semantic tokens only; the console's cobalt world; alarm is a fill, never text on cobalt.
- Performance (learned this session): never reorder or CSS-transform large SVG subtrees per frame; drive per-frame
  motion through attributes; keep React state updates per frame to the day clock only.
- The day still runs without the operator (reduced motion: no autoplay; "Show whole day" still works, with any
  undecided alert auto-actioned per the review rule).

## Approaches considered

- **A. Operator console (chosen by the owner).** Desk layout; alerts pause the day; Confirm / Review / Dismiss change
  the outcome and the scores. Biggest change: new model rules and sources.
- B. Control-room layout on the current model: camera wall, alert stream, live rules; no decisions on people. Feels
  like a console but stays passive.
- C. The committee story planned earlier (proposal → seven decisions → Monday → verdict). More narrative, still
  watching during the day.

The owner picked A, with decisions that change the scores, locked out when review is None, and about one true alert
in four.

## The design

### Desk layout (≥1024px)

```
┌ ← Faces on Campus │ ● CampusID   Setup ▾   07:30 ▮▮ Play/Pause   Show whole day ┐
├──────────────┬─────────────────────────────────────────┬──────────────────────┤
│ RULES        │ ALERT (when one is open)                │ AUDIT  six scores     │
│ seven rows,  │  CAM 02 · Gate 2 · 07:30 [drawn frame]  │  your calls: n of m   │
│ always open  │  Ben T.? match 0.87 · watchlist none    │──────────────────────│
│ (current     │  [Confirm] [Send for review] [Dismiss]  │ RECORD               │
│  SettingsRail│─────────────────────────────────────────│  timeline, newest on │
│  rows)       │ CAMPUS MAP (current CampusScene)        │  top, your decisions │
│              │                                         │  marked              │
│              │ day track                               │                      │
└──────────────┴─────────────────────────────────────────┴──────────────────────┘
```

- The rules panel replaces the "Change the rules" drawer at desktop widths (the drawer stays below 1024px).
- The alert card sits above the map while an alert is open; otherwise the strip shows the latest camera feed (the
  existing `CameraFeed`) and the queue count ("2 alerts waiting").
- Phone (<640px): map and score strip as today; an open alert rises as a bottom sheet (vaul `Drawer`, already used)
  that cannot be swiped away while the day waits on it; the three buttons are full-width.

### Alerts

- An alert is an event that carries `alert` data. New optional field on `EventRule`:
  `alert?: { truth: 'true' | 'false'; score: number; kind: 'attendance' | 'identity' | 'watchlist';
  outcomes: Record<'confirm' | 'review' | 'dismiss', { line: string; outcome: Outcome; stamp?: string }> }`.
- Existing flags become alerts (all false today): Ben (identity), Carla (attendance), Gino (identity at the canteen),
  Hector (watchlist). Their review-variant events (`ben-stands` / `ben-late` / `ben-cleared`, Carla's three) remain the
  **automatic** outcomes used when the operator is locked out or the alert is not sampled.
- New true alerts, so a button can be wrong in both directions (owner's "about one in four"):
  - attendance, true: a fictional student skips IS 201 and is correctly marked absent;
  - watchlist, true: a fictional person under a campus ban (a real, lawful reason stated in the line) is correctly
    matched at Gate 3.
  The builder drafts both with the group's style ("First L." names, illustrative note) for the owner to approve.
- The day pauses (clock stops) when an alert the operator must decide arrives. The map follows the alert; the feed
  shows it. Decisions are one click or a key (C / R / D). Each decision writes an entry in the record marked "your
  call", with the outcome text for that decision.
- Locked out (review None): the alert card shows the auto-action ("Actioned automatically: no human review") with the
  buttons visibly disabled and the reason; the day does not pause.

### Scoring

- New model section `decisions`: one rule per (decision × truth), six rules, each with `effects` and a `Rationale`.
  Direction (values to be set with sources):
  - Confirm a false alert: EQ −, GV − (the error now has consequences; automation bias).
  - Confirm a true alert: CS +, EF + small.
  - Dismiss a false alert: EQ + small (an error caught), EF − tiny.
  - Dismiss a true alert: CS − (a real risk let through).
  - Send for review (either truth): EF − (time, staff), PR − tiny (more people see the match); outcome usually right.
- Totals: `evaluate(model, config)` stays unchanged for the rules; a new `applyDecisions(result, decisions, model)`
  adds the decision rules and lists them in `fired` (kind `'decision'`), so FiredRules and the audit show them with
  links to /model like any rule.
- The anti-goal check is a test: no single always-the-same strategy maximises every score across the presets.

### Sources to add (verify before shipping)

- Automation bias: humans over-accept automated recommendations (e.g. Skitka, Mosier & Burdick 1999; Parasuraman &
  Manzey 2010; Goddard, Roudsari & Wyatt 2012).
- Already in the model and reusable: NIST IR 8280 ("what matters then is the human response"), UNESCO 2021 human
  oversight, ACM 2018 redress, the passport-officer study cited by the spot-check event.

### End-of-day verdict

- When the day ends: a summary card over the map: each alert, what you decided, and the truth now revealed ("Ben was
  not the person on the list"), with the score change each call made.
- Reset: Play again replays the day with decisions cleared.

### What changes in code (indicative)

- `src/model/types.ts`: `alert` on `EventRule`; `DecisionRule`; `FiredRule.kind` gains `'decision'`.
- `src/model/model.ts`, `src/model/references.ts`: the six decision rules and new sources.
- `src/model/day.ts`: alert data on the four existing flags; two new true alerts; `applyDecisions`.
- `src/components/console/`: `Desk` layout in `Console.tsx`; `AlertCard.tsx` (uses `CameraFeed`); `useDay` gains pause
  for alerts and a decisions store; `Verdict.tsx`; `Record` marks "your call".
- /model page: a "Your decisions" section rendering the decision rules.

## Decided by the owner

- Approach A; decisions change the scores; locked out when review is None; about one true alert in four; three.js
  installed for the next project.
- **First visit opens on the "Operator shift" case, at 06:00, ready to start** (after the builder check). A fifth
  preset, `operator-shift`: 1:N cameras, watchlist purpose, every flag reviewed (other rules at the model defaults
  unless an alert needs otherwise). Its day has four or five alerts, one or two of them true. It is the simulator's
  starting config when the URL carries no rules; the model's `defaults` stay the scoring baseline and are unchanged.
  The four real cases stay in the setup menu. The day starts at 06:00 paused with a "Start shift" call to action
  (no autoplay), replacing today's "whole day shown" opening.

## Resolved after the builder check (the builder's calls, for the owner to check)

1. **Scores during the day:** decision effects are held until the end-of-day verdict (live changes would reveal the
   truth). The audit shows "n calls pending"; the verdict applies them and shows each one's change.
2. **Automatic actions fire no decision rules.** The review option already scores "no human in the loop"; counting
   auto-actions too would double it. Locked-out configs keep today's scores; shared links (rules only) show the
   same rule scores, plus nothing for decisions.
3. **One alert per person,** defined once (`alert` on its own rule, keyed by person and kind). The existing
   review-variant events stay the automatic outcomes. Carla gains a spot-check variant so she exists under every
   review setting. "Send for review" on Carla with retention `delete` resolves as the existing "appeal failed" story:
   there is nothing left to check.
4. **True alerts' conditions:** the watchlist true alert needs purpose watchlist or analytics plus 1:N; the
   attendance true alert needs 1:N. "One in four" holds on the Operator shift day; the anti-goal test runs on that
   day and on every preset with operator decisions.
5. **Rules changed mid-day restart the shift** at 06:00 with decisions cleared, and say so. Rules cannot change while
   an alert waits. Pin/compare compares rule scores only (decisions are per shift).
6. **Reduced motion:** a step mode with no animation: the day jumps alert to alert and waits for the operator.

## Left to the builder

- Exact effect values and copy, within the directions above, with sources.
- How spot-check sampling picks alerts (deterministic: every second alert in time order).
- Keyboard and focus details of the alert card; the phone sheet's height.
- Wording of the two new true alerts (for the owner to approve).
