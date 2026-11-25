# Design: the tasteskill deal, applied to the whole site

Date: 2026-11-25 · Status: for owner approval

## Why

The owner asked for tasteskill's full process, including the deal it makes instead of choosing by taste, and chose
to apply it to the whole site, the simulator included (2026-11-25). The page already passes the gate; this is about
running the skill as designed, not fixing a failure.

## The deal (tasteskill 2.5.1, plugin; recorded in `.taste-skill/history.json`)

| Part | Dealt | Was |
|---|---|---|
| Palette | `white-link-blue`: ground #ffffff, surface #f4f4f4, ink #111111, muted #6b6b6b, accent and action #1a4be0; inverse band #111111 / #1e1e1e / #ffffff | dark cobalt world (#0E1F66 to #1C3AB5), white text |
| Type | Instrument Sans (display 500, tracking -2.8% / -3.6% at hero size, width 96%) + DM Mono for figures | Atkinson Hyperlegible Next |
| Hero | `centred`: h1 centred over the lead and buttons, the product window below it | collage (text left, picture right) |
| Moments | `marquee-row` (a slow row of words, pause button) and `liquid-type` (a headline that ripples under the pointer) | counter-rolls (removed today), iris-opens |
| Nav / footer / close | nav-centre · footer-columns · close-word | as dealt before |
| Rhythm / buttons / mark | dark-band · pill · initial | dark sections everywhere · solid · stack |

Why the palette fits: a white page with one ink blue reads as a form being filled in and signed, which is what the
simulator is (a policy set by a committee), and it keeps blue, the colour the owner already approved, as the accent.

## What changes

1. **Tokens, not markup by hand.** The scene family stops meaning "dark cobalt". New semantic tokens carry the
   chrome: `--ground`, `--surface`, `--ink`, `--ink-muted`, `--action`, `--line`. Every `text-white`, `bg-white/NN`,
   `border-white/NN` in components becomes its ink equivalent (`text-ink`, `bg-ink/NN`, ...). The `sheet` family
   (paper) merges into ground and surface.
2. **One dark band** (the dealt rhythm): the closing section ("Decide.") and the footer use the inverse tokens. No
   other section is dark.
3. **Status colours stay status colours.** Alarm orange (#FF5B2E) keeps meaning harm, low score, a flag; relief green
   keeps meaning gain. Both are rechecked for contrast on white (relief as a fill only, never as text). Buttons and
   links move from orange to the dealt action blue, so orange means one thing only: harm. The stamp ink (violet
   #6A3E9E) goes: tasteskill bans violet; stamps take the ink colour.
4. **The 3D campus keeps its own look** (owner, 2026-11-25: "don't replace", it is still to be improved on its own
   terms). Its colours are split from the chrome: the world keeps today's values under its own `world-*` token names
   (`palette.ts` reads those), so the repaint cannot touch it. In the white console the campus reads as the product's
   screen, a cobalt window on a white page. Improving the campus is a separate piece of work after this one.
5. **Landing page** rebuilt to the dealt hero, nav, close and moments. The marquee row carries real words from the
   model (the seven decisions' names); liquid-type sits on the close word.
6. **Fonts** load from the npm font packages (`@fontsource-variable/instrument-sans`, `@fontsource/dm-mono`), not
   Google's servers: the site promises no third-party requests (first spec, Non-goals).

## Said out loud (the owner's rule 9)

- Atkinson Hyperlegible was chosen for low-vision readers, which suited an equity project. Instrument Sans is
  readable but not designed for that. Cost if wrong: the accessibility argument in the video loses one example.
- The owner approved the cobalt world on 2026-11-24. This replaces it, on the owner's instruction today.

## Order of work

1. Tokens and fonts (global.css, Base layout), with the 3D world's tokens split off unchanged; 2. site chrome (nav,
footer, text pages); 3. simulator console around the campus; 4. landing page to the deal; 5. tasteskill's full check: copy-lint, consistency, check.mjs at
five widths, perf, shots at 1440 / 1024 / 820 / 768 / 390, the gate; 6. tests green, then commit and deploy on the
owner's word.

## Builder's calls (marked as such)

- Token names in item 1; which headline gets liquid-type (the close word).
