# Console redesign: the simulator as a fictional surveillance system

Status: approved in conversation 2026-11-24 (owner). Builds on `PRODUCT.md` and the existing simulator spec `2026-11-23-campus-surveillance-simulator-design.md`, whose model is unchanged.

## Intent and why

The owner found the current home screen "too plain, looks like a form, too much text, feels generic, hard to follow", and expected "a prototype of a system" with the research as supporting material. The brief requires a rule-based simulator, not a working facial recognition system. This redesign reconciles both. The home screen presents itself as the **admin console of a fictional campus face-recognition product**: the seven decisions are its settings, a **simulated campus day** shows what those settings do to specific people, and the six indicators become the day's **audit**. Underneath, it is the same rule-based model.

The primary viewer is the instructor grading against the rubric (PRODUCT.md). They must be able to operate it unaided, see that outcomes come from **combinations** of decisions, and trace every effect to a rule with evidence.

## Goals

- A home screen that reads as a system you operate, not a questionnaire.
- Consequences shown as **events happening to people** first, and indicators as the summary.
- Every event is produced by an explicit rule over the settings, cites the model rule(s) and sources it illustrates, and is identical every time for the same settings.
- Indicators keep updating instantly on every change (brief requirement), with pin/compare, share links and presets kept.
- Strong on video: the same day run under two configurations looks clearly different.

## Non-goals

- No real face recognition, camera access, photos of people or biometric data of any kind.
- No change to the model's numbers, interactions, flags, presets or references (`src/model/model.ts`, `references.ts`). Event rules are a new layer that reads the config. They never change scores.
- No visual-direction decision here. The look is chosen in Figma (step 2) and recorded there.
- Supporting pages (Overview, Ethics, Model, References, Team) are restyled later (step 9), not redesigned here.

## Anti-goals (would be failure even if it works)

- Events that are scripted for drama and do not follow from a rule, or that state numbers the evidence does not support.
- A day that differs between runs. The grader and the video must see the same thing.
- Any configuration presented as "correct". Privacy-friendly settings must show costs too (lower effectiveness), and invasive ones must show their gains.
- The console reading as a real vendor product or as official university material. It is labelled fictional.
- A wall of text returning in log form. Entries are one line, and detail is behind a click.

## Constraints

- Static site, Astro + React, no database; state in the URL (`src/model/url.ts`).
- Semantic tokens only, one font, lucide icons, shadcn primitives. Tokens will change when the Figma direction lands.
- Hypothetical and illustrative content is labelled where it appears.
- Accessible: keyboard operable, events announced politely to screen readers, reduced motion fully supported, usable at phone width.
- Due Dec 12, 2026 (safe date).

## Approaches considered

| Approach | Trade-off | Outcome |
|---|---|---|
| **A. Fixed roster, rule-driven events** | Reproducible and traceable; less "surprising" | **Chosen by owner** |
| B. Random events from rates tied to settings | Feels alive; every run differs; harder to trace; video and grader diverge | Rejected |
| C. One card per fired model rule, no roster | Simplest and honest; reads as a list, not a day | Rejected (but its traceability is kept: every event cites rules) |

## What was decided

### 1. Screen structure

```
┌─ <Product name> Console · fictional demo ───────────────────────────┐
│ SETTINGS (7)           │ MONDAY · campus log           │ AUDIT      │
│ each decision as a     │ [▶ Play the day] [Skip]       │ 6 live     │
│ setting row            │ 07:12 Gate 1  Ana R.  ✔       │ indicators │
│                        │ 07:31 Gate 2  Ben T.  FALSE   │ pin/compare│
│ Presets: load a real   │        MATCH  ⓘ               │ share link │
│ case's configuration   │ 08:05 IS 201  Carla D. ABSENT │ flags      │
│                        │ …                             │            │
└────────────────────────┴───────────────────────────────┴────────────┘
```

- **Settings panel:** the seven variables, styled as product settings. Effect chips stay available, but are secondary.
- **Campus log (centre):** the day for the current settings.
- **Audit (right):** the six indicators (live), pin/compare, share link, and active flags as "compliance warnings".
- **Phone:** settings, then log, then audit stacked, with a sticky compact score strip (as today).
- The existing rule list and flags remain reachable (below the console or via the Model page). The ⓘ on each event deep-links to the relevant rule anchor (`ruleAnchor`).

### 2. The day is always shown, and playing it is a replay (owner approved the concept; behaviour is my call)

- On load, the log already shows the full day for the current settings, so the grader is never looking at an empty screen.
- **Play the day** replays it with entries landing in time order (about 20–30 s). **Skip** shows everything at once. Reduced motion means no animation at all.
- **Changing a setting updates the log instantly.** Entries that appear because of the change are marked *new*. Entries that disappeared are shown struck through, for a few seconds or until the next change. This makes "this decision changed what happened to these people" visible, which is the core of the rubric.

### 3. The roster

- About 30 **fictional** people: students, faculty, a guard, a visitor. They have Filipino first names plus a last initial, and are illustrated as initials or abstract avatars, never faces or photos. A visible note says "Fictional people".
- Each person carries only the traits the evidence ties to outcomes:
  - wears a face mask or covering (NIST 8311)
  - is a minor (NY ITS 2023; NIST 8280 on age)
  - is in a demographic group with higher false-match rates (NIST 8280; Buolamwini & Gebru 2018)
  - opted out or did not consent
  - role: student, faculty, staff or visitor
- Most of the roster appears only as counts ("27 others verified"). Around 8 named people carry the events.

### 4. Event rules (new data, beside the model)

An **event rule** is data: `{ id, moment, when: Condition, who: roster selector, outcome: 'harm' | 'help' | 'neutral', stamp, line, detail, cites: rule anchors and reference keys }`. It uses the model's existing `Condition` and `matches()`. `when` covers one or more settings, so events also illustrate interactions.

Moments: 07:00 gate entry · 08:00 / 10:00 / 13:00 classes · 12:00 lunch · 16:00 security sweep · 23:00 overnight data handling.

Draft catalogue (the builder may refine the wording; conditions and citations are binding in spirit):

| # | When | What happens | Outcome | Cites |
|---|---|---|---|---|
| E1 | always | Most people verified at the gate (1:1: tap ID and look; 1:N: identified walking past) | neutral | matching options |
| E2 | 1:N & review none | Ben (masked) false-matched at Gate 2; stands | harm | I1, nist8311, nist8280 |
| E3 | 1:N & review spot | Ben false-matched; a spot check clears him late | harm (lesser) | I1 |
| E4 | 1:N & review all-appeal | Ben false-matched; guard checks and clears him in minutes | help | review option, I1 |
| E5 | any matching & review none | Carla (higher-error group) wrongly marked absent in IS 201; stays on record | harm | review none, nist8280 |
| E6 | review all-appeal | Carla appeals the wrong absence and it is corrected | help | all-appeal option, acm2018 |
| E7 | 1:N & participation opt-out or consent | Dani, who opted out or refused, is scanned and identified anyway | harm | I2 |
| E8 | 1:1 & participation opt-out | Dani uses an ID card instead; no face record | help | opt-out option |
| E9 | participation mandatory | Eli objects but has no alternative | harm | mandatory option, flag no-alternative |
| E10 | 1:N | A minor visiting campus is misidentified | harm | nyIts2023, nist8280 |
| E11 | purpose watchlist | A visitor triggers a watchlist alert; it is a false alarm and guards are diverted | harm | watchlist option |
| E12 | purpose analytics | "Engagement scores" are logged for the 10:00 class | harm | analytics option, flag emotion |
| E13 | purpose watchlist or analytics & consent | Consent given for attendance is used for the new purpose | harm | I3 |
| E14 | processing cloud & retention indefinite | Overnight, the vendor reports a breach attempt on the face archive | harm | I4, flag breach-duty |
| E15 | processing cloud & 1:N | All camera video streams off-site overnight | neutral/harm (qualitative) | I5 |
| E16 | retention delete | Today's face records deleted at midnight | help | delete option |
| E17 | governance black-box & review none | A student asks why they were flagged; nobody can explain | harm | I6, flag no-pia |
| E18 | governance audit | An independent auditor reviews today's error log | help | audit option |
| E19 | purpose attendance & low-intrusion settings | Roll call took no class time | help | effectiveness gain |

Effectiveness gains of invasive settings are also illustrated, so no configuration looks simply right. For example, under 1:N and watchlist, attendance for a 200-seat lecture is taken in seconds.

### 5. Honesty rules for events

- Events state no rates or counts beyond those already in the model text. Crowd counts like "27 others" are roster sizes, not error rates.
- Each event's detail says it is **illustrative**: it shows what the cited rule describes happening to one fictional person, not a prediction of frequency.
- Each event links to its rule and sources.

### 6. Product name

The console needs a fictional product name that is clearly not a real vendor (my call, to be confirmed in Figma). The working name is "CampusID". Check that it is not a real product before shipping, and change it if it is.

## Tests the build must carry

- Every event rule's `cites` resolve to existing rule anchors or reference keys.
- Determinism: the same config always yields the same ordered event list.
- Every one of the 7 variables changes at least one event under some config, so no setting is decorative.
- Each preset produces at least one harm and at least one help or effectiveness event, so no preset is all good or all bad.
- No two named roster people share the same exact trait combination unless intended.
- The existing 60 tests stay green. The model is untouched.

## Left to the builder

- Exact copy of each event line and detail (plain, one line, no jargon), and the full roster names.
- Play timing and easing (Emil's animate and choreograph skills), the new/struck diff treatment, and announcement wording.
- Component breakdown and file layout under `src/components/` and `src/model/` (e.g. `src/model/day.ts` for the roster, event rules and `simulateDay(config)`).
- How the old rules and flags section is placed below the console.

## Calls made after the builder check (mine, 2026-11-24)

1. **Sequencing.** The data layer (`day.ts`, roster, event rules, tests) is built first and does not depend on the look. Console UI is built **after** the Figma direction is chosen (step 2), so no screen is styled twice.
2. **Diff baseline.** When nothing is pinned, *new* and *struck* entries compare against the previous setting change. When a configuration is pinned, they compare against the **pinned day**, so the log shows exactly how the current day differs from the pinned one. One baseline at a time. It is not stored in the URL; the existing `cmp=` param already restores the pin.
3. **Events never contradict the model's own text.** Event `when` conditions follow the option and rule wording in `model.ts`. Consequences:
   - Under on-device processing, camera-wide 1:N events (E7, E10) do not fire, because the model says on-device allows gate checks only. Gate events (E2–E4) still do.
   - E6 (appeal corrects the absence) requires retention ≠ delete. Under delete retention, the appeal cannot be checked against a record and the absence stands, which is the trade-off the model's delete option already describes.
   - E16 reads "deleted right after each match", matching the option text.
4. **Outcome types.** `outcome` is `'harm' | 'help' | 'gain' | 'neutral'`:
   - **help** is a benefit to a person (an appeal succeeds, an alternative is offered).
   - **gain** is a benefit to the institution (attendance in seconds, a faster security check).
   - The preset test becomes "each preset produces at least one harm and at least one help-or-gain". Security-max shows gains, which keeps "no configuration looks simply right" testable.

## Owner decision: describing the higher-error group (2026-11-24)

**Option A, chosen by the owner.**
- The trait is **never shown on the person**. Log lines and roster entries say what happened ("Carla D. wrongly marked absent") with no skin-tone or ethnicity label.
- The event's ⓘ detail names the evidence: NIST found higher false-match rates for some demographic groups, including darker-skinned women (Grother et al., 2019; Buolamwini & Gebru, 2018 on classification), and the fictional person stands in for people in such groups.
- The roster's trait field is internal data (e.g. `higherErrorGroup: true`). It is not rendered as a label.

## Open after this doc

- Visual direction: Figma, step 2.
- Product name confirmation: Figma, step 2.

## Visual direction (owner decision, 2026-11-24)

The owner reviewed four Figma directions (A Gate Logbook, B Campus Guide Map, C Security dashboard, D Campus under watch). They chose D, then asked for a bolder whole-page design, not only colour. The approved reference is the throwaway prototype (`src/components/proto/`, to be deleted after the build). It has:

- One committed colour world: a deep cobalt scene, white buildings, hot-orange camera cones, red markers for harms, and a white record sheet with violet stamps.
- A fictional Philippine campus in 3D (isometric), inspired by common campus patterns: an academic oval with a jeepney loop and stop, a sunken field, acacias, a main gate on an avenue with a guardhouse, and a clock tower. Not based on any real campus. The owner offered the UP Diliman map, and we declined it because it would imply that a real university does this, and because it is copyrighted.
- A huge headline for the current event, in a fixed-height area so the page never jumps.
- Cameras follow the settings: 1:N gives coverage everywhere, 1:1 gives gate readers only, and on-device gives card readers only.
- The view follows events while the day plays. Visitors can pan, zoom, rotate and reset.
