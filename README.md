# Faces on Campus: an ethics simulator

Final project of group **DUCKS** for **IS 201 Computer Ethics** (UP Open University). Scenario 01: **facial recognition for university attendance and security**, set at a fictional public (state) university in the Philippines.

Visitors make five decisions a university committee would face: consent, coverage, human review, data storage and data retention (108 combinations). A transparent rule-based model updates eight indicators: Equity & Social Justice; Technology Governance & Responsible Innovation; Financial & Operational Sustainability; Computing & Environmental Sustainability; Privacy & Digital Rights; Surveillance & Autonomy; Cybersecurity; and Effectiveness. Five interactions fire when two decisions combine, and five legal and ethical warnings appear when a setup calls for them. Every rule states its evidence, how its weight was set, the course concepts it applies, and its assumptions and limits. **All values are hypothetical**: the simulator illustrates trade-offs, it does not predict outcomes.

**Live site:** https://monlqn.github.io/ducks-campus-surveillance/

Plain HTML, CSS and JavaScript (ES modules). No framework, no build step, no dependencies, as the course brief requires.

## Where things are

| What | Where |
|---|---|
| The four pages | `index.html`, `simulator.html`, `model.html`, `references.html` |
| **The model**: indicators, decisions and their options, interactions, warnings, presets | `js/model.js` |
| Sources (APA 7) with their verification status | `js/references.js` |
| Members and their contributions | `js/team.js` |
| The calculation (baseline 50 + effects, clamped 0–100) | `js/engine.js` |
| Page scripts | `js/home.js`, `js/simulator.js`, `js/model-page.js`, `js/references-page.js` |
| Shared header, footer and phone menu | `js/shell.js`, `js/nav.js` |
| Home's scroll walks (the gate film, the closing lake, theatre mode) and highlighted words | `js/home-walk.js`, `js/moments/word-highlight/` |
| Shared helpers | `js/dom.js`, `js/url.js` (setup in the address), `js/icons.js` (Lucide icons) |
| Images, the gate film, the presentation and its captions | `img/`, `video/` |
| Styles | `css/site.css` (shared), plus one file per page: `css/home.css`, `css/simulator.css`, `css/model.css`, `css/references.css` |
| Tests | `test/*.test.js` |
| Evidence log, course concepts, requirements | `knowledge-base/` |
| Design specs and plans | `docs/superpowers/` |

## Run it locally

Browsers do not load ES modules from `file://`, so serve the folder:

```sh
python3 -m http.server 8000
```

then open http://localhost:8000/.

## Edit the model

Open `js/model.js`. Each option and interaction has a `rationale`:

```js
rationale: {
  why: '…',          // why the rule exists: rewrite in your own words
  evidence: ['…'],   // keys from js/references.js
  weight: '…',       // how the size of each effect was chosen
  concepts: ['…'],   // IS 201 concepts it applies, e.g. 'T3 Necessity and proportionality'
  assumptions: '…',
  limitations: '…',
  owner: OWNER,
},
```

- Text can be rewritten freely. Use a curly `’` for apostrophes inside `'…'` strings.
- Effect sizes must be on the scale: ±5 Minor, ±10 Moderate, ±15 Strong, ±20 Major (defined in `SCALE` at the top of the file).
- Changing a number changes the preset scores pinned in `test/model.test.js`: update them in the same commit and explain why in the rule's `why`.
- The simulator, the model page and Home all read this file, so there is nothing else to update.

## Check it

```sh
npm test              # or: node --test "test/*.test.js"   (Node 22+, nothing to install)
npm run check-links   # requests every reference URL (needs internet)
```

The tests check:

- the model:
  - the brief's minimums
  - the effect scale
  - that every interaction uses its own pair of decisions and can fire
  - that each indicator is moved by at least three decisions
  - that every rule is fully justified
  - that none of the 108 combinations is best on every indicator
  - the preset scores
- the references: every citation exists and every reference is cited
- the site:
  - the colour contrast of every text pair
  - that the pages' links and assets all resolve

GitHub Actions runs them on every push.

## Publish on GitHub Pages

GitHub Pages serves `main` from the repository root, so **pushing to `main` publishes the site at once**. Make changes on a branch and merge them through a pull request once the tests pass.

1. The repository must be **public** (the brief requires it).
2. Settings → Pages → Build and deployment → Source: **Deploy from a branch** → Branch: `main`, folder **/ (root)**.
3. After a merge, wait a minute, then check all four pages in a fresh private window.
