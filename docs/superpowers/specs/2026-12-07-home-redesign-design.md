# Design: Home redesign, "the lake" (2026-12-07)

> **Status (2026-12-08): built on `home-redesign`, not yet merged to `main`.** The build departed from this design in the ways listed under "As built"; where the two disagree, "As built" is what the site does. The rest of this document is the original design, kept as the record of the decision.

## As built (2026-12-08)
- **Hero: the live simulator, not the lake picture.** The AI lake picture (and its ripples and camera light) was built, then replaced in `5bf8f24`: the first screen is the title, lede, two actions and three figures (7 decisions, 7 indicators, 44 sources) on the left, and a working mini-simulator on the right (three of the seven decisions, all seven scores, the warnings, a link that opens the same setup in the simulator). On phones the mini-simulator shows the scores only. `img/hero-lake*.jpg` are deleted, so the AI-use declaration names only the logo.
- **Hypothetical notice on Home** sits inside the hero, above the title, instead of the shared banner strip; the other three pages keep the strip.
- **Header:** one nav on all four pages (flat links, short labels Model and Sources on phones). Home's header is fixed over the hero; the other three keep it in the flow with the banner strip under it.
- **Typeface: Quicksand**, self-hosted (`fonts/quicksand-latin.woff2`, OFL licence in `fonts/`), one variable file for headings, text and figures. This replaces "system fonts only": a local font file is not an external stylesheet, so test/site.test.js still holds. (Chivo and Chivo Mono were tried in between and removed in `ed5ab68`.)
- **Home order as built:** hero → Our presentation + Group DUCKS → Why face data on campus matters (four cards, each a small diagram over its figure) → The scenario (with "the committee decides seven things" panel) → The Philippine setting (with a 1987–2024 timeline), as its own section → The people affected (three groups as rows of wants and risks, collapsible on phones, then a live "who gains and who pays at the starting setup" panel) → Guiding question (deep-lake band, words light up as it scrolls in) → How to use the simulator (five steps beside an "Equity, rule by rule" worked example) → closing band "Find the setup you would defend." with the main button, running into the footer.
- **Rhythm:** each section is as tall as its content, with one even gap between sections (`86e882b`).
- **Motion:** the entrance and reveal on scroll and the guiding question's word highlight; the lake ripples and camera light left with the picture.

## Open after the build (seen 2026-12-08)
- ~~Simulator page at phone width: the bottom score bar's seven labels run into each other.~~ Fixed 2026-12-08: three-letter codes (EQU … EFF) with the full name on an `<abbr>`; seven columns fit at 320px.
- ~~The other three pages' nav is cut off at phone width.~~ Fixed 2026-12-08: one nav for all four pages (flat, no pill; short labels Model and Sources on phones; 44px tap height; first word on the logo's edge). Home keeps its fixed bar and in-hero notice; the others keep the banner strip.
- Home ends on two "Open the simulator" buttons one screen apart (end of How to use, and the closing band).
- Content, not design: members in `js/team.js` are still placeholders; the video slot still says "Video coming soon".
- Layouts for the other three pages remain the next pass (see Non-goals).

## Intent
Home looks plain and generic: one column, every section the same (tick, serif heading, text), the right half empty, and a duck drawing in a corner. Redesign Home so the first screen grabs attention and each section has its own layout, then carry the new styles to the other three pages. The group's name, DUCKS, signs the work; the mood comes from where ducks live, a lake: water, a far shore, a mountain in the haze, late-afternoon light. The setting is a fictional lakeshore state university (inspired by Los Baños, not UPOU itself).

## Goals
- A first screen that is a scene, not a text block: a lake-and-shore picture across the full width, the title and the two actions over it.
- Every section on Home has its own layout; no two look alike.
- DUCKS appears as a brand: the logo (below) with the DUCKS wordmark in the header, footer and team section.
- All of today's content, citations and required parts stay: hypothetical banner, video slot, members list, scenario, stakeholders, guiding question, how-to.

## Non-goals
- No change to the model, the engine or the simulator's logic.
- The other three pages get only the shared header, footer and colours in this pass; their layouts come later.
- No 3D. The scroll-driven lake (spike/lake.html) is parked.

## Anti-goals (failure even if it works)
- A duck mascot or cute duck art on the pages: the topic is surveillance and students' rights. The duck lives in the logo only.
- A scene that hurts reading: text over the picture must keep at least 4.5:1 contrast.
- Breaking test/site.test.js: shared nav, banner and "Group DUCKS" on every page; relative links only; no external scripts or styles; the `<ul id="members"><li>name</li>` list; every citation kept.

## Constraints
Plain HTML, CSS and JS; no build step; GitHub Pages from `main`; no external stylesheet allowed (originally "system fonts only"; superseded by the self-hosted Quicksand, see As built); due 2026-12-20.

## Approaches
- **A. Redesign Home on the current system (chosen).** New structure for Home, lake colours and a flat SVG scene, then the shared parts carry to the other pages. Fixes "every section the same".
- B. Restyle only (colours, fonts, spacing, same layouts). Fastest, but keeps every section as heading plus text: the complaint itself. Rejected.
- Rebuilding all four pages at once: rejected for time; the video still has to be recorded.

## The design
**Colours.** The palette moves from the bird to the lake: deep lake (dark blue-green) for the hero's water, the guiding-question band and the footer; teal for actions (today's teal stays); warm horizon (peach-cream) for the page ground and highlights; terracotta from the campus roofs as the one warm accent; the alarm red appears only on the camera's light. Existing token names that mean something (action, harm, relief, mid) keep their names; the duck-named ones (cinnamon, bill, speculum) are replaced.

**Header.** The logo, the DUCKS wordmark (bold, wide letter-spacing) and "Faces on Campus"; the nav as today; the hypothetical banner stays, restyled to fit.

**Home, top to bottom.** (Video moved to second place: graders come for it.)
1. **Hero, full width, about one screen.** A layered SVG: sky fading to a warm horizon, two mountain silhouettes in haze, the far shore with a campus (cream walls, terracotta roofs, a tower) and a gate with a camera pole whose small red light blinks, then water with slow ripple rings. Title "Faces on Campus", the lede, "Open the simulator" and "How the model works".
2. **Our presentation | Group DUCKS**, side by side: the video slot, and the logo, DUCKS wordmark and members list.
3. **Why it matters: four fact cards in a row**, each led by a large figure or phrase ("Can't be reset", "10–100×", "Free inquiry", "Sweden · France · New York") with today's sentence and citations below.
4. **The scenario | The Philippine setting**, two columns on desktop, stacked on phones.
5. **Who is affected: cards in three groups** (On campus; Running the system; Beyond the gate), each card naming what they want and what they risk. Same ten stakeholders, same words.
6. **Guiding question: a full-width deep-lake band** with the question set large.
7. **How to use the simulator: five numbered steps** in a row (stacked on phones), ending in the main button.

**Footer.** Deep lake, the logo and DUCKS wordmark, today's two lines.

**Motion.** Only in the hero: the ripples spread slowly and the camera light blinks. Both stop under prefers-reduced-motion.

## The logo (decided 2026-12-07)
**Logo G, "scan line"**: a round badge with a teal ring; inside, a faceted, softly lit Philippine duck head facing right (black crown and nape, black eye-stripe, glossy eye, cinnamon face and neck, bluish-grey bill), with a glowing teal scan line passing through the eye. It says "a face being read" and "this duck" at once.
- Source: generated with Figma AI (gpt-image-2.5-flare) in the "DUCKS brand" Figma file, node 4:3. The image came on black with a neon glow; it is cut along the outside of the ring into a transparent circle, so only the badge remains. Master: 1024 px PNG.
- Site assets from the cut-out: PNG at 512 px (header, footer, team), 180 px (apple-touch-icon) and 32 px (favicon). Replaces favicon.svg on all four pages; img/philippine-duck.svg and favicon.svg are deleted.
- Owner chose it "for now": keep it swappable (one file per size, one reference per page).
- **Declared on the AI Use page**: logo generated with Figma AI from the group's description of the bird, chosen and cropped by the group.
- Owner rejected: flat logos; the duck-on-water illustration as a logo ("won't look like a simulator or system logo"); the brackets tile (F) and the face-mesh tile; a calmer regenerated G.

## Left to the builder
Exact colour values (checked for contrast), type sizes, the SVG drawing, spacing, breakpoints, card styling, and whether the scene is inline SVG or a file (it must animate either way).

## Calls made by Claude (check these)
- Video placed second on Home (owner did not object).
- The logo PNGs are committed to img/; the 1024 px master stays in the Figma file.
