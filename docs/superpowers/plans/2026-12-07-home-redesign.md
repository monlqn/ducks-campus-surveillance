# Home redesign ("the lake") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Home a lake-themed first screen, a distinct layout per section, the DUCKS logo G, and carry the new header, footer and colours to the other three pages.

**Architecture:** Static site, four HTML pages, one stylesheet (`css/site.css`) driven by `:root` tokens, ES-module page scripts. Home's markup is rewritten in the new section order; the stylesheet's tokens move from the bird to the lake; Home's section styles are replaced; shared header and footer change on all pages. Images come from Figma AI (logo G already made; the hero picture is generated in Task 3), never hand-typed SVG artwork.

**Tech Stack:** Plain HTML, CSS, JavaScript (ES modules); `node --test` (Node 22+); Python with Pillow for one-time image exports; taste-skill `shoot.mjs` for screenshots.

**Spec:** `docs/superpowers/specs/2026-12-07-home-redesign-design.md`

## Global Constraints

- No build step, no framework; GitHub Pages serves `main` at the repo root.
- No external scripts or stylesheets (test/site.test.js), so system fonts only; every `href`/`src` is relative and starts with `./`.
- Every page keeps: the four nav links, `aria-current="page"`, the "All scores are hypothetical" banner, the text "Group DUCKS", `<html lang="en">`, the viewport meta.
- Home keeps `<ul id="members">` with one plain `<li>name</li>` per member of `js/team.js`, and every citation it has today.
- No duck mascot or duck art on the pages; the duck appears only in the logo. Duck-named tokens (cinnamon, bill, speculum) leave the stylesheet.
- Text contrast at least 4.5:1 everywhere, including text over the hero picture.
- Motion only in the hero (ripples, camera light); both stop under `prefers-reduced-motion: reduce`.
- Every AI-made image is declared in references.html, "Declaration of AI use" → "Tools".
- Commits carry no Claude co-author trailer. Pushing to `main` publishes the site: push only with the owner's OK.

## Review Focus

- Real full names replace the placeholders: a long name (e.g. 40 characters) must wrap inside its card, never overflow → Task 4 test + Task 5 visual check with a 40-character name.
- A 360 px phone: fact cards, two columns, stakeholder groups and the five steps stack with no sideways scrolling → Task 5 visual check at 360 and 390.
- Hero text over the bright sky or water at any crop: still 4.5:1 → Task 3 veil, Task 5 check at 1440, 1024, 390.
- Reduced motion: ripples and the camera light stop, the picture stays → Task 3 test (CSS rule present) + visual check with `--reduced`.
- The video slot when the YouTube iframe replaces the placeholder: stays 16:9 beside the team → Task 5 check with a temporary iframe.

---

### Task 1: Logo G on every page, old duck files out, AI use declared

**Files:**
- Create: `img/ducks-logo-512.png`, `img/ducks-logo-180.png`, `img/ducks-logo-32.png`
- Modify: `index.html`, `simulator.html`, `model.html`, `references.html` (head icons and `.brand` in the header), `references.html` AI section
- Delete: `favicon.svg`, `img/philippine-duck.svg` (Home's hero-plate figure goes with it; Task 4 rewrites that area anyway, so in this task just remove the `<figure class="hero-plate">`)
- Test: `test/brand.test.js`

**Interfaces:**
- Produces: header markup used by Task 6 styling, on all four pages:
  `<a class="brand" href="./index.html"><img class="brand-logo" src="./img/ducks-logo-180.png" alt="" width="40" height="40"><span class="brand-word">DUCKS</span><span class="brand-product">Faces on Campus</span></a>`
- Produces: head icons on all four pages: `<link rel="icon" href="./img/ducks-logo-32.png" type="image/png">` and `<link rel="apple-touch-icon" href="./img/ducks-logo-180.png">`

- [ ] **Step 1: Write the failing test** `test/brand.test.js`
  - `every page uses logo G for the tab icon and the header`: for each page, includes `href="./img/ducks-logo-32.png"`, `rel="apple-touch-icon"`, `class="brand-logo"`, `class="brand-word">DUCKS<`.
  - `the old duck art is gone`: no page contains `favicon.svg` or `philippine-duck`; `existsSync('favicon.svg')` and `existsSync('img/philippine-duck.svg')` are false.
  - `the logo files exist at their sizes`: read each PNG's IHDR (bytes 16–23) and assert width = height = 512, 180, 32.
  - `the AI declaration names the logo`: references.html's AI section contains `Figma` and `logo`.
- [ ] **Step 2: Run** `node --test test/brand.test.js` → FAIL (files and markup missing).
- [ ] **Step 3: Export the PNGs.** From the cut-out master `C:\Users\User\AppData\Local\Temp\claude\s\381969314653\scratchpad\logos\figma\G-badge.png` (transparent circle; if missing, download Figma node 4:3 from file AAQJyTg4hHRd6TxYgSCIER and mask a circle at radius = ring peak + 14 px), resize with Pillow LANCZOS to 512, 180, 32; optimise (`optimize=True`). Keep the 512 under 250 KB.
- [ ] **Step 4: Update the four pages** with the head icons and header markup above; delete the two old files; remove the hero-plate figure from index.html.
- [ ] **Step 5: Add to references.html "Tools"**: `<li><strong>Figma AI</strong> (image generation, gpt-image-2.5-flare), December 2026: generated the DUCKS logo from the group's description of the Philippine duck; the group chose it from several versions and cropped it.</li>`
- [ ] **Step 6: Run** `node --test test/*.test.js` → all pass.
- [ ] **Step 7: Commit** `feat: DUCKS logo G on every page; old duck art removed`

### Task 2: Lake palette in the stylesheet

**Files:**
- Modify: `css/site.css:1-80` (header comment and `:root`), every rule using a duck-named token (21 uses today)
- Test: `test/palette.test.js`

**Interfaces:**
- Produces tokens (names fixed, values the builder's, checked by the test): `--ground` (warm horizon cream), `--surface`, `--line`, `--line-strong`, `--ink`, `--ink-muted`, `--action`, `--action-hover`, `--action-soft`, `--on-action` (teal stays), `--lake` (mid lake blue-green, decoration), `--lake-deep` (dark lake for hero water, band, footer), `--lake-ink` (text on lake-deep), `--lake-muted` (secondary text on lake-deep), `--roof` (terracotta, decoration), `--roof-deep` (terracotta that carries text), `--scan` (the logo's teal glow, decoration), `--alarm` (camera light only). Meaning tokens `--harm*`, `--relief*`, `--mid*`, `--track`, `--inv*` keep their names.

- [ ] **Step 1: Write the failing test** `test/palette.test.js`: parse `:root` hex values from site.css; WCAG ratio ≥ 4.5 for: ink/ground, ink-muted/ground, ink/surface, action/ground, on-action/action, roof-deep/ground, lake-ink/lake-deep, lake-muted/lake-deep, harm/ground, relief/ground, mid/ground; and site.css contains none of `--cinnamon`, `--bill`, `--speculum`.
- [ ] **Step 2: Run** `node --test test/palette.test.js` → FAIL (lake tokens missing, duck tokens present).
- [ ] **Step 3: Rewrite the header comment and `:root`** for the lake (late-afternoon lake: deep blue-green water, warm horizon, terracotta roofs; the logo's teal scan line). Replace each duck-token use: cinnamon rules → `--roof`, cinnamon-deep text → `--roof-deep`, bill marks → `--lake`, speculum stripe → a plain `--lake-deep` rule.
- [ ] **Step 4: Run** all tests → pass.
- [ ] **Step 5: Look** at simulator.html at 1440 (taste-skill `shoot.mjs`): scores, bands and warnings still read correctly in the new colours. Write the verdict in the task report.
- [ ] **Step 6: Commit** `style: lake palette; duck-named tokens retired`

### Task 3: The hero picture and its motion

**Files:**
- Create: `img/hero-lake.jpg` (about 2400×1200, under 350 KB) and `img/hero-lake-900.jpg` (phones)
- Modify: `index.html` (hero block), `css/site.css` (new `/* ---- Home: hero ---- */` section), references.html AI "Tools" line
- Test: `test/home.test.js` (created here, extended in Task 4)

**Interfaces:**
- Produces hero markup for Task 4/5:
  `<section class="hero-lake" aria-labelledby="home-h"><picture><source media="(max-width: 40rem)" srcset="./img/hero-lake-900.jpg"><img class="hero-img" src="./img/hero-lake.jpg" alt="" width="2400" height="1200"></picture><div class="hero-ripples" aria-hidden="true"><span></span><span></span><span></span></div><span class="hero-camlight" aria-hidden="true"></span><div class="hero-copy">…eyebrow, <h1 id="home-h">Faces on Campus</h1>, lede, actions…</div></section>`
- `.hero-camlight` is positioned with `--cam-x` and `--cam-y` (percent of the picture) set inline on the section, so a new picture only needs two numbers.

- [ ] **Step 1: Generate the picture in Figma** (file AAQJyTg4hHRd6TxYgSCIER, `generate_image`, 2048×1024): a wide late-afternoon view across calm lake water to a far shore with a small fictional state-university campus (cream walls, terracotta roofs, one tower), a gate with a camera on a pole, a hazy mountain behind; quiet, painterly but realistic, empty sky and water on the left third for text, no people close up, no text, no real landmarks. Download at once (links expire in 7 days). Show the owner before using it; regenerate only on their word.
- [ ] **Step 2: Write the failing tests** in `test/home.test.js`: `the hero is the lake picture, decorative`: index.html contains `class="hero-img"`, `alt=""`, `./img/hero-lake.jpg`, `./img/hero-lake-900.jpg`, `width=` and `height=`; `hero motion stops for reduced motion`: site.css has a `prefers-reduced-motion: reduce` block mentioning `.hero-ripples` and `.hero-camlight` with `animation: none`.
- [ ] **Step 3: Run** `node --test test/home.test.js` → FAIL.
- [ ] **Step 4: Build the hero**: full width, `min-height: min(100svh, 56rem)`, picture `object-fit: cover` anchored right; a left-to-right `--lake-deep` veil under `.hero-copy` so copy text holds 4.5:1; ripple rings are thin `--lake-ink` ellipses on the water expanding and fading over 6–8 s, staggered; the camera light is a 6 px `--alarm` dot blinking (on 1.5 s, off 0.7 s) at `--cam-x/--cam-y`. Add the hero picture to the AI "Tools" line.
- [ ] **Step 5: Run** all tests → pass.
- [ ] **Step 6: Commit** `feat(home): lake hero picture with ripples and the gate camera's light`

### Task 4: Home markup in the new order

**Files:**
- Modify: `index.html` (`<main>` rewritten; head and shared header/footer from Task 1 kept), `js/home.js` only if a moved id breaks it
- Test: `test/home.test.js`

**Interfaces:**
- Consumes: hero markup (Task 3), header (Task 1).
- Produces section classes Task 5 styles, in this order inside `<main>`: `.hero-lake` → `section.home-presentation` (`#video-h`, `#group-h`, the `.video` slot unchanged, logo 512 at 96 px, `<ul id="members">`) → `section.home-why` (`#why-h`, `ol.facts` with four `li.fact`, each `<p class="fact-figure">` + sentence) → `section.home-context` (`#scenario-h`, `#setting-h`, two `div.col`) → `section.home-affected` (`#stakeholders-h`, three `div.stake-group` each with `h3` and `ul.stakes` of `li.stake` holding `h4` name, `p.want`, `p.risk`) → `section.home-question` (`#question-h`, `blockquote`) → `section.home-how` (`#how-h`, `ol.steps`, the main button).

- [ ] **Step 1: Write the failing tests** in `test/home.test.js`:
  - `Home sections come in the agreed order`: indexes of `home-h`, `video-h`, `group-h`, `why-h`, `scenario-h`, `setting-h`, `stakeholders-h`, `question-h`, `how-h` strictly increase.
  - `every citation Home had is still there`: data-ref set ⊇ {biostar2019, clearview2020, nist8280, nist8311, constitution1987, penney2016, swedishDpa2019, cnil2019, nyIts2023, dpa2012, npcCctv2024, ople1998, vivares2014, euAiAct2024}.
  - `all ten stakeholders appear once`: each of Students; Students the system misreads most; Student organisations; Faculty; Security guards and administrators; IT office and Data Protection Officer; The vendor; Parents; National Privacy Commission; CHED and DICT occurs in an `<h4>`.
  - `the four facts lead with their figures`: `fact-figure` texts are "Can’t be reset", "10–100×", "Free inquiry", "Sweden · France · New York".
  - `a long member name survives`: (unit) `members` list markup from team.js is plain text, no truncation attribute — the visual wrap is checked in Task 5.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Rewrite `<main>`** with today's words moved into the new structure (scenario paragraphs, the four "why" sentences with citations, the Philippine setting paragraph, the stakeholder rows as cards in groups: On campus = Students, misread students, Student organisations, Faculty; Running the system = guards and administrators, IT office and DPO, The vendor; Beyond the gate = Parents, NPC, CHED and DICT; guiding question; five how-to steps).
- [ ] **Step 4: Run** all tests → pass.
- [ ] **Step 5: Commit** `feat(home): new section order and structure`

### Task 5: Home section styles, looked at

**Files:**
- Modify: `css/site.css` (replace the `/* ---- Home ---- */` block, 555–663 today, and `.hero-plate`, members-as-cards, numbered steps; remove the per-heading cinnamon rule at 161)
- Test: visual (no new unit test; the suite must stay green)

**Interfaces:**
- Consumes: classes from Task 4, tokens from Task 2.

- [ ] **Step 1: Style each section so no two look alike**: presentation = video 2/3 + team 1/3 on `--surface`, logo 96 px, DUCKS wordmark large; why = four cards in a row (2×2 under 64rem, 1 column under 40rem), figure in display serif at about 2.5rem in `--roof-deep`; context = two columns with a `--line` rule between, measure ≤ 68ch; affected = three labelled groups, cards on `--ground` with want/risk as two short labelled lines; question = full-bleed `--lake-deep` band, question in serif at about 2.25–3rem in `--lake-ink`, the logo's `--scan` as one thin line above it; how = five steps in a row with large numerals, stacking under 56rem, button after. Section rhythm: generous vertical space, one accent per section.
- [ ] **Step 2: Shoot** index.html with taste-skill `shoot.mjs` at 1440×900, 1024×768, 390×844 and 360×740, plus `--reduced` at 1440; read every tile.
- [ ] **Step 3: Stress check** (temporarily, not committed): a 40-character member name and a YouTube iframe in the video slot; shoot 1440 and 390; confirm wrap and 16:9.
- [ ] **Step 4: Write the verdict** in the task report: "would this embarrass us in a pitch, yes or no, and why"; name the largest empty area and whether it is intended; list each state seen. Fix and reshoot until the answer is no.
- [ ] **Step 5: Run** `node --test test/*.test.js` → all pass.
- [ ] **Step 6: Commit** `style(home): a layout of its own for each section`

### Task 6: Shared header and footer on all four pages, then hand over

**Files:**
- Modify: `css/site.css` (`.site-header`, `.brand`, nav, `.banner`, `.site-footer`), footer markup on all four pages
- Test: `test/brand.test.js`

**Interfaces:**
- Consumes: header markup (Task 1), tokens (Task 2).

- [ ] **Step 1: Write the failing test** `the footer signs with the logo`: each page's `<footer class="site-footer">` contains `./img/ducks-logo-180.png` and `DUCKS`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Build**: header = logo 40 px + DUCKS wordmark (800 weight, 0.3em tracking) + "Faces on Campus" small; nav pills as today in the new colours; banner restyled in `--mid` soft colours; footer on `--lake-deep` with logo 48 px, DUCKS wordmark and today's two lines in `--lake-ink`/`--lake-muted`.
- [ ] **Step 4: Run** all tests → pass.
- [ ] **Step 5: Shoot all four pages** at 1440 and 390; read the tiles; verdict per page in the report.
- [ ] **Step 6: Commit** `style: DUCKS header and footer on every page`
- [ ] **Step 7: Ask the owner** before `git push origin main` (it publishes the site); after pushing, wait for the Pages build and check the four live URLs return 200.
