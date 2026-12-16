# How to work on this site (group DUCKS)

You do not need to be a programmer to contribute. Most of the work is reading, checking sources, and rewriting text in your own words. Everything can be edited on github.com.

## 1. Pick your part

Each member owns part of the site, reviews it, rewrites it in their own words, checks its sources, and presents it in the video.

| Part | Where | Owner |
|---|---|---|
| Home: scenario, why it matters, stakeholders | `index.html` | |
| Rules: Consent, Coverage, Purpose | `js/model.js` (those three variables) | |
| Rules: Retention, Human Review, Storage, Governance | `js/model.js` (those four variables) | |
| Interactions I1–I8 and the warnings | `js/model.js` (`interactions`, `flags`) | |
| Trade-offs, limitations, references, AI use | `model.html` (sections 9–10), `references.html`, `js/references.js` | |

## 2. Put your name in

1. In `js/team.js`, replace a placeholder with your **full name** and list what you did in `parts`.
2. In `index.html`, replace the same placeholder in the `<ul id="members">` list (a test checks the two match).
3. In `js/model.js`, set `owner` to your full name on every rule you reviewed and can defend on video. This is a record for the group; the site does not show it.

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

Effect sizes change every score, so agree with the group first. Allowed sizes are 5, 10 and 20 (interactions may also use 15). Run `npm test` (or watch the Actions tab): the preset scores in `test/model.test.js` must be updated on purpose, and the reason written into the rule's `why` and `weight`.
