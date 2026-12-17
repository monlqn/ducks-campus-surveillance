# Home as a landing page (design)

Date: 2026-12-17 · Owner: Rheimon · Status: for approval

## Why

Teammate Blessed finds Home "so spacey". Today it is 8.7 screens at 1440 px: eight parts, each stretched to a
full screen, with ~200 px empty bands between them, half-empty columns (the people-affected rows, the hero's
right side, the how-to card), and no pull toward the simulator until the last screen. Home is the site's
landing page: its job is to show what the project is in one screen and get people into the simulator, while
carrying the brief's required "scenario overview with context and affected stakeholders".

## Goals

- A first screen that says what this is and shows the product, with "Open the simulator" in it.
- Every part only as tall as its content: no full-screen stretching, no dead bands. Target about 5 screens at 1440.
- Home on the simulator's system: same header, banner, footer, tokens and card material as the other three pages
  (fixes the header jump between Home and the rest).
- Works at 1440, 1024, 768, 390 and 320 with no sideways scroll.

## Non-goals

- No change to any sentence the group wrote, to any citation, or to the members list. Layout only.
- No new content and no new pictures.

## Anti-goals

- A second, interactive simulator in the hero (removed on 15 Dec: it read scores differently from the real one).
- Decoration: dashes over headings, numbered menus, counts in menus, a duck mascot.

## Approaches considered

- **A. A landing that leads, every sentence kept (picked by the owner).** New order and density, same text.
- B. A plus merging and trimming the group's text. Shorter, but needs the team's OK on wording.
- C. Today's order, tighter spacing. Quick, still reads like a textbook, first screen still doesn't sell.

## The page, top to bottom

1. **Shell.** The simulator's header with "Home" current, and the simulator's banner (replaces Home's small
   inline note; same facts, already worded for the banner).
2. **Hero (one screen).** Left: the title, the pitch, "Open the simulator" and "How the model works". Right: one
   indicator traced rule by rule at the Balanced setup, drawn in the simulator's own meter language (grey track,
   the 50 line, green adds, orange takes away) and read off js/model.js. Still, not interactive, marked
   hypothetical. Under both, the three counts (5 decisions, 8 indicators, 36 sources) as one quiet strip.
   *My call:* this is the existing "Equity, rule by rule" card, moved up and redrawn. It is not a second
   simulator: nothing to click but its link into the real one.
3. **Why face data on campus matters.** The four facts as one row of four cards (their small figures kept),
   heading and text inside each card, no gap below.
4. **The scenario.** The scenario text and the Philippine setting side by side; the committee's five decisions
   and the timeline beneath as two compact panels.
5. **The people affected.** The three groups (On campus, Running the system, Beyond the gate) as three columns
   of compact cards: name, then Wants and Risks lines. No wide empty gap between name and text.
6. **Guiding question.** The dark band, shorter; the word-highlight moment kept.
7. **Our presentation.** The video slot and Group DUCKS (the members list) side by side.
8. **How to use the simulator.** The five steps beside a closing "Open the simulator".

Phone: one column; hero visual under the buttons; people cards one per row inside their group.

## Constraints (from the repo)

- Plain HTML/CSS/JS, no build, relative links, no external files; tests in test/home.test.js and
  test/site.test.js keep passing (members list, citations, banner text, "Group DUCKS").
- New styles in css/home.css (hp- prefix), loaded on index.html only; the old Home rules in site.css stay
  until the new page is approved, then are removed in a follow-up (ask first).
- Hover only on pointer devices, press feedback on controls, text 12 px minimum, menus with plain labels.

## Left to the builder

Exact widths, the card material per section, and the phone breakpoints, within the simulator's system.
