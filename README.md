# Faces on Campus: an ethics simulator

Final project of group **DUCKS** for **IS 201 Computer Ethics** (UP Open University). Scenario 01: **facial recognition for university attendance and security**, set at a fictional public (state) university in the Philippines.

Visitors make seven decisions a university committee would face (consent, camera coverage, data retention, human review, data storage, purpose, governance). A transparent rule-based model updates seven indicators: Equity & Social Justice; Technology Governance & Responsible Innovation; Computing & Sustainability; Privacy & Digital Rights; Surveillance & Autonomy; Cybersecurity; and Effectiveness. Every rule states its evidence, how its weight was set, the course concepts it applies, and its assumptions and limits. **All values are hypothetical**: the simulator illustrates trade-offs, it does not predict outcomes.

**Live site:** _add the GitHub Pages link here once Pages is enabled_ (it will look like `https://<user>.github.io/<repo>/`).

Plain HTML, CSS and JavaScript (ES modules). No framework, no build step, no dependencies, as the course brief requires.

## Where things are

| What | Where |
|---|---|
| The four pages | `index.html`, `simulator.html`, `model.html`, `references.html` |
| **The model**: indicators, options, rules, interactions, warnings, presets | `js/model.js` |
| Sources (APA 7) with their verification status | `js/references.js` |
| Members and their contributions | `js/team.js` |
| The calculation (baseline 50 + effects, clamped 0–100) | `js/engine.js` |
| Page scripts | `js/simulator.js`, `js/model-page.js`, `js/references-page.js`, `js/home.js` |
| Styles | `css/site.css` |
| Tests | `test/*.test.js` |
| Evidence log, course concepts, requirements | `knowledge-base/` |
| Submission checklist walk-through, video outline | `docs/` |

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
  concepts: ['…'],   // IS 201 concepts it applies, e.g. 'T3 Proportionality'
  assumptions: '…',
  limitations: '…',
  owner: 'unassigned', // your full name, once you can defend this rule on video
},
```

- Text can be rewritten freely. Use a curly `’` for apostrophes inside `'…'` strings.
- Effect sizes must be ±5, ±10 or ±20 (interactions may also use ±15).
- Changing a number changes the preset scores pinned in `test/model.test.js`: update them in the same commit and explain why in the rule's `why`.
- The simulator, the model page and the contributions table all read this file, so there is nothing else to update.

## Check it

```sh
npm test              # or: node --test "test/*.test.js"   (Node 22+, nothing to install)
npm run check-links   # requests every reference URL (needs internet)
```

The tests check the brief's minimums, the effect scale, that every interaction uses a distinct pair of decisions and can fire, that each indicator is moved by at least three decisions, that every citation exists and every reference is cited, that none of the 1,458 combinations wins on every indicator, the preset scores, and that the pages' links all resolve. GitHub Actions runs them on every push.

## Publish on GitHub Pages

1. The repository must be **public** (the brief requires it).
2. Settings → Pages → Build and deployment → Source: **Deploy from a branch** → Branch: the branch with this site, folder **/ (root)** → Save.
3. Wait a minute, open the link GitHub shows, and check all four pages in a fresh private window.
4. Put the link at the top of this README.
