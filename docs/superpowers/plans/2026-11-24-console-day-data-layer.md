# Console Part A: the simulated day (data layer) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a deterministic "simulated campus day": a fictional roster, event rules over the existing config, `simulateDay(config)`, and `diffDays(prev, next)`. No UI is included; the console UI gets its own plan after the Figma direction.

**Architecture:** Event rules are plain data beside the model, reusing `Condition` and `matches()` from `engine.ts`. `simulateDay` filters the rules by the config and returns events sorted by time. It never reads or changes scores. Citations point at existing rule anchors (`ruleAnchor` and interaction ids), flag ids and reference keys, and tests prove they resolve.

**Tech Stack:** TypeScript, Vitest 5 (existing). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-24-console-redesign-design.md` (with `PRODUCT.md`)

## Global Constraints

- Do not modify `src/model/model.ts`, `references.ts`, `engine.ts` or any existing test. The model is unchanged (spec §Non-goals).
- People are fictional: Filipino first name plus a last initial. No photo or face fields exist anywhere.
- The higher-error trait is internal data only. No event `line` may contain a skin-tone, race or ethnicity word. It may be named only in `detail`, citing the evidence (spec §Owner decision).
- Events never contradict model text (spec §Calls 3):
  - camera-wide events need `processing ≠ on-device`
  - the appeal-corrects event needs `retention ≠ delete`
  - delete wording is "right after each match"
- Events state no rates: no `%` in any `line` or `detail`, and crowd counts are roster sizes only (spec §5).
- `outcome` is `'harm' | 'help' | 'gain' | 'neutral'`. *help* is a benefit to a person; *gain* is a benefit to the institution (spec §Calls 4).
- Same config means the same ordered event list.
- Run the full suite with `pnpm test`. The existing 60 tests must stay green.

## Review Focus

1. A config where many rules fire at the same time slot: the order must still be stable (time, then catalogue order), not insertion-dependent. Pinned by `same-time events keep catalogue order`.
2. A config from a malformed share URL that `searchToConfig` repaired to defaults: `simulateDay` must still return a sensible day (at least one neutral gate event). Pinned by `defaults produce a full day`.
3. Copy drift: someone later edits a `line` to say "darker-skinned" or adds a percentage. Pinned by the copy-guard test in Task 2.
4. A `gain` event citing an option that does not actually raise Effectiveness (a dishonest gain). Pinned by `every gain cites an option with positive EF`.
5. A setting that never changes the day (a decorative variable). Pinned by `every variable changes the day somewhere` in Task 3.

---

### Task 1: Roster and day types

**Files:**
- Modify: `src/model/types.ts` (append the types below; change nothing else)
- Create: `src/model/roster.ts`
- Test: `src/model/roster.test.ts`

**Interfaces:**
- Produces:
```ts
export type Outcome = 'harm' | 'help' | 'gain' | 'neutral';
export type Role = 'student' | 'faculty' | 'staff' | 'visitor';
export interface Person {
  id: string;            // kebab, e.g. 'ben'
  name: string;          // 'Ben T.'
  role: Role;
  named: boolean;        // true = carries events; false = counted in the crowd only
  traits: { masked?: boolean; minor?: boolean; higherErrorGroup?: boolean; optedOut?: boolean };
}
export interface Cites { rules: string[]; flags?: string[]; refs?: string[] } // rules: option anchors ("review-none") or interaction ids ("I1")
export interface EventRule {
  id: string; time: string /* "HH:MM" 24h */; place: string;
  when: Condition; who: string[] /* person ids */; outcome: Outcome;
  stamp?: string /* short, e.g. "FALSE MATCH" */; line: string; detail: string; cites: Cites;
}
export interface DayEvent extends Omit<EventRule, 'who' | 'when'> { who: Person[] }
```
  `roster.ts` exports `roster: Person[]` and `crowdSize(): number` (count of `named: false`).

- [ ] **Step 1: Write the failing tests** in `roster.test.ts`:
  - `roster has 28–32 people`: `expect(roster.length).toBeGreaterThanOrEqual(28)` and `≤ 32`.
  - `ids are unique`.
  - `named cast`: the named people are exactly
    - `ana` (student, no traits)
    - `ben` (student, masked)
    - `carla` (student, higherErrorGroup)
    - `dani` (student, optedOut)
    - `eli` (student)
    - `gino` (visitor, minor)
    - `hector` (visitor)
    - `ines` (faculty)
  - `names are first name plus initial`: every `name` matches `/^[A-Z][a-z]+ [A-Z]\.$/`.
  - `no person carries more than one sensitive trait`: masked, minor, higherErrorGroup and optedOut are counted per named person, and the count is ≤ 1.
  - `crowdSize equals unnamed count`.
- [ ] **Step 2: Run** `pnpm vitest run src/model/roster.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the types in `types.ts` and the roster in `roster.ts`. Unnamed people are students and staff with no traits, named plainly (e.g. "Joy M.").
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(day): fictional roster and day types`.

### Task 2: Event rules and `simulateDay`

**Files:**
- Create: `src/model/day.ts`
- Test: `src/model/day.test.ts`

**Interfaces:**
- Consumes: `Config`, `Condition`, `EventRule`, `DayEvent`, `Person` (Task 1); `matches(when, config)`, `ruleAnchor(v, o)` from `engine.ts`; `model`; `references`; `roster`.
- Produces: `eventRules: EventRule[]`; `simulateDay(config: Config, rules?: EventRule[]): DayEvent[]`, which keeps the rules whose `when` matches, maps `who` ids to `Person`s, and sorts by `time` ascending (stable, so ties keep catalogue order).

**Catalogue (binding: id, time, when, outcome, cites. Wording of `line`, `detail`, `place` and `stamp` is the builder's; keep each `line` to one sentence):**

| id | time | when | who | outcome | cites.rules / flags / refs |
|---|---|---|---|---|---|
| gate-1to1 | 07:10 | matching: one-to-one | ana | neutral | matching-one-to-one |
| gate-1toN | 07:10 | matching: one-to-many | ana | neutral | matching-one-to-many |
| ben-stands | 07:30 | matching: one-to-many; review: none | ben | harm | I1, review-none / – / nist8311, nist8280 |
| ben-late | 07:30 | matching: one-to-many; review: spot | ben | harm | I1 / – / nist8311 |
| ben-cleared | 07:30 | matching: one-to-many; review: all-appeal | ben | help | review-all-appeal, I1 / – / nist8311 |
| carla-absent | 08:05 | review: none | carla | harm | review-none / no-oversight / nist8280, buolamwini2018 |
| carla-corrected | 08:05 | review: all-appeal; retention: semester, indefinite | carla | help | review-all-appeal / – / acm2018, nist8280 |
| carla-unprovable | 08:05 | review: all-appeal; retention: delete | carla | harm | retention-delete, review-all-appeal / – / nist8280 |
| dani-scanned | 07:20 | matching: one-to-many; participation: opt-out, consent; processing: cloud, campus | dani | harm | I2 / – / nyIts2023 |
| dani-card | 07:20 | matching: one-to-one; participation: opt-out | dani | help | participation-opt-out |
| eli-no-choice | 07:40 | participation: mandatory | eli | harm | participation-mandatory / no-alternative / npcCctv2024 |
| gino-misread | 12:15 | matching: one-to-many; processing: cloud, campus | gino | harm | matching-one-to-many / – / nyIts2023, nist8280 |
| hector-alert | 16:00 | purpose: watchlist | hector | harm | purpose-watchlist / – / nyIts2023 |
| ines-engagement | 10:00 | purpose: analytics | ines | harm | purpose-analytics / emotion / euAiAct2024 |
| consent-creep | 10:30 | purpose: watchlist, analytics; participation: consent | (none) | harm | I3 / consent-imbalance |
| breach-attempt | 23:00 | processing: cloud; retention: indefinite | (none) | harm | I4 / breach-duty, retention / biostar2019 |
| video-offsite | 23:30 | matching: one-to-many; processing: cloud | (none) | harm | I5 / – / iea2025 |
| deleted-after-match | 23:45 | retention: delete | (none) | help | retention-delete / – / dpa2012 |
| nobody-explains | 14:00 | governance: black-box; review: none | carla | harm | I6 / no-pia |
| auditor | 15:00 | governance: audit | (none) | help | governance-audit |
| gain-lecture | 13:00 | matching: one-to-many | ines | gain | matching-one-to-many |
| gain-gate-fast | 07:15 | matching: one-to-one | (none) | gain | matching-one-to-one |
| gain-full-roll | 08:00 | participation: mandatory | ines | gain | participation-mandatory |
| gain-no-checking | 09:00 | review: none | (none) | gain | review-none |
| gain-vendor | 06:00 | processing: cloud | (none) | gain | processing-cloud |
| gain-instant-alerts | 16:00 | purpose: watchlist | (none) | gain | purpose-watchlist |

Events with no named person use `who: []`. The `carla-absent` and `gino-misread` details name the evidence in plain words: NIST found higher false-match rates for some groups, including darker-skinned women, and for children. The person stands in for people in such groups.

- [ ] **Step 1: Write the failing tests** in `day.test.ts`:
  - `defaults produce a full day`: `simulateDay(model.defaults)` has length ≥ 4 and contains `gate-1to1`.
  - `deterministic`: two calls with the same config give deep-equal results.
  - `sorted by time`: the times are non-decreasing.
  - `same-time events keep catalogue order`: with `{ ...model.defaults, purpose: 'watchlist' }`, `hector-alert` comes before `gain-instant-alerts` (both 16:00).
  - `citations resolve`. Valid anchors are every `ruleAnchor(v.id, o.id)` plus every interaction id, and every rule cite must be in that set. Every flag cite must be in `model.flags` ids. Every ref cite must be a key of `references`.
  - `who resolves`: every `who` id exists in `roster`.
  - `every gain cites an option with positive EF`: each `gain` rule has ≥ 1 cite equal to an option anchor whose option `effects.EF > 0`.
  - `every harm cites a negative effect or a flag`: each `harm` rule cites an interaction, a flag, or an option with any effect < 0.
  - copy guard, `lines carry no group labels or rates`: no `line` matches `/skin|dark|race|ethnic|%/i`, and no `detail` matches `/%/`.
- [ ] **Step 2: Run** `pnpm vitest run src/model/day.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `eventRules` (the catalogue above) and `simulateDay` in `day.ts`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(day): event rules and simulateDay`.

### Task 3: Day acceptance (the spec's promises)

**Files:**
- Test: `src/model/day-acceptance.test.ts`
- Modify: `src/model/day.ts` (only if a test exposes a catalogue gap; any condition change needs a ledger ruling)

**Interfaces:**
- Consumes: `simulateDay`, `eventRules` (Task 2); `model.presets`, `model.variables`, `model.defaults`.

- [ ] **Step 1: Write the tests:**
  - `each preset has a harm and a help-or-gain`: for every preset, the outcomes include `harm` and one of `help` or `gain`.
  - `every variable changes the day somewhere`: for each variable and each base config in `[model.defaults, ...presets.map(p => p.config)]`, vary only that variable across its options. Across all bases, at least one pair must yield different event-id lists.
  - `on-device suppresses camera-wide events`: with `matching: 'one-to-many', processing: 'on-device'`, the ids exclude `dani-scanned`, `gino-misread` and `video-offsite`.
  - `delete makes the appeal unprovable`: with `review: 'all-appeal', retention: 'delete'`, the ids include `carla-unprovable` and exclude `carla-corrected`.
  - `privacy-friendly settings help someone`: the `privacy-first` preset includes ≥ 1 `help` event.
  - `invasive settings gain something`: the `security-max` preset includes ≥ 1 `gain` event.
- [ ] **Step 2: Run** `pnpm vitest run src/model/day-acceptance.test.ts`. Expected: PASS if the catalogue is right. Any FAIL is a catalogue gap. Fix it in `day.ts` within the Global Constraints, ledger the ruling, and rerun.
- [ ] **Step 3: Mutation check**: temporarily change `ben-stands.when.review` to `['spot']`, confirm `pnpm vitest run src/model` FAILs, then revert.
- [ ] **Step 4: Commit** `test(day): acceptance promises for the simulated day`.

### Task 4: `diffDays`

**Files:**
- Modify: `src/model/day.ts`
- Test: `src/model/day.test.ts` (append)

**Interfaces:**
- Produces: `diffDays(prev: DayEvent[], next: DayEvent[]): { added: string[]; removed: DayEvent[] }`. `added` holds ids in `next` but not `prev`, in `next` order. `removed` holds the events in `prev` but not `next`, in `prev` order. The UI uses `prev` = the previous config's day, or the pinned day when pinned (spec §Calls 2).

- [ ] **Step 1: Write the failing tests:**
  - `diff of identical days is empty`: `{ added: [], removed: [] }`.
  - `switching review none to all-appeal`: prev = `{ ...model.defaults, matching: 'one-to-many', review: 'none' }`, next = the same with `review: 'all-appeal'`; `added` contains `ben-cleared` and `carla-corrected`, and `removed` ids contain `ben-stands`, `carla-absent` and `gain-no-checking`.
- [ ] **Step 2: Run** `pnpm vitest run src/model/day.test.ts`. Expected: FAIL (`diffDays` not exported).
- [ ] **Step 3: Implement** `diffDays`.
- [ ] **Step 4: Run** `pnpm test` (the full suite). Expected: all pass, 60 + new.
- [ ] **Step 5: Commit** `feat(day): diffDays for new and removed entries`.
