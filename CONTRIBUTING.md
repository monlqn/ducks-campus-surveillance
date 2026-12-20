# How to work on this site (group DUCKS)

You do not need to be a programmer to contribute. Most of the work is reading, checking sources, and rewriting text in your own words. Everything can be edited on github.com.

## 1. Pick your part

Each member reviews part of the site, rewrites it in their own words, checks its sources, and presents it in the video.

| Part | Where | Presented by |
|---|---|---|
| Introduction: the scenario and its context | `index.html` | Joshua Urag |
| Stakeholders and ethical concerns | `index.html`, `model.html` (People) | Blessed Valencia |
| The model: indicators, calculation, weights, rules, interactions | `js/model.js`, `model.html` | Rheimon Laquian |
| The website and the simulator | `simulator.html`, `js/simulator.js` | Charmaine Legaspi |
| Ethical insights, limitations and conclusion | `model.html`, `references.html` | Marizen Simon |

The five decisions are Consent, Coverage, Human Review, Data Storage and Data Retention; the interactions are I1–I5 and the warnings live in `flags`, all in `js/model.js`.

## 2. Your name and contributions

1. Your **full name** and what you did are in `js/team.js` (`parts`). Each line reads `'Label: what you did'`; the References page shows them as cards.
2. The same names are in the `<ul id="members">` list in `index.html`. A test checks that the two match, so change both together.
3. In `js/model.js`, `owner` on each rule can hold the full name of the member who reviewed it. This is a record for the group; the site does not show it.

## 3. Edit text on github.com

1. Open the file on GitHub and click the pencil icon.
2. Change the text. In `js/model.js`, only change what is between the quotes, and use a curly `’` for apostrophes.
3. Click "Commit changes" with a short message, such as "Rewrite the consent rules in my own words".
4. The Actions tab shows whether the tests still pass. If a test fails, the message says what to fix.

## 4. Add a source

1. Open the source yourself and read the part you are citing.
2. Add it to `knowledge-base/evidence.md`: the claim, a short exact quote, the URL, the date and your name.
3. Add an entry to `js/references.js` with `cite`, the full APA 7 `apa`, the `url`, and a `status` (`'VERIFIED'`, `'VERIFIED (secondary)'` or `'Course lesson'`).
4. Cite it in a rule's `evidence`, or in a page as `<a href="./references.html#ref-KEY" data-ref="KEY">Author, Year</a>`. A test fails if a reference is listed but never cited.

Never invent a citation, a page number or a URL.

## 5. Change a number

Effect sizes change every score, so agree with the group first. Allowed sizes are 5 Minor, 10 Moderate, 15 Strong and 20 Major (the `SCALE` at the top of `js/model.js`). Run `npm test` (or watch the Actions tab): the preset scores in `test/model.test.js` must be updated on purpose, and the reason written into the rule's `why` and `weight`.
