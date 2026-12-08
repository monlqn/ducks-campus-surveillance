# Design: "How the model works" redesign (2026-12-08)

## Intent
The model page is where a grader checks 60% of the grade: "ethical reasoning and course concepts" (30%) and "quality and justification of the model" (30%) (knowledge-base/requirements.md, Grading). Today it is ten sections that all look alike (a tick, a heading, text or a table), 55,000px tall on a 390px phone, two thirds of it the 20 decision rules (21,600px) and 8 interactions (11,600px) printed in full. A decision and the interactions it takes part in sit 11,000px apart. Redesign it as Home was redesigned: a structure of its own, ordered around the questions a grader asks, readable on a phone, with every rule, number and source unchanged.

## Goals
- A grader can answer, in this order: how is a score made; what does each decision do (and with what); which decisions interact; what does it warn about; why these rules (course concepts, the four lenses); what can it not do.
- Each rule shows its IF/THEN at a glance and folds its BECAUSE (reasoning, evidence, weight, concepts, assumptions, limitations, owner) until opened.
- Every chapter has its own layout; no two alike.
- Phone height falls from about 55,000px to under 15,000px at 390px with everything folded.

## Non-goals
- No change to js/model.js (rules, effects, rationale text, evidence), js/engine.js or the simulator's scores.
- No change to the References or Simulator pages beyond what keeps their links working.
- No new text claims: chapter intros are rewritten from today's intros, not extended with new facts.

## Anti-goals (failure even if it works)
- A deep link lands on a closed row. The Simulator ("Full rule", the rule table) and the References page link to `model.html#<variable>-<option>` (e.g. `#consent-optin`) and `model.html#I1`…`#I8`: the target row must open and scroll into view, below the header, on load and on a hash change.
- Justification hidden from search: Chrome's find-in-page must still find text inside folded rows (native `<details>` does this; a JS-hidden `display:none` panel does not).
- The page reads as a second simulator (sliders, live controls) rather than an explanation.
- The defects the owner's notes name: an eyebrow label above a heading, a coloured border-left on a box, cards nested inside cards.

## Constraints
Plain HTML, CSS, ES modules; no build step; no external scripts or styles; relative links only (AGENTS.md). Rule text lives in js/model.js and is rendered by js/model-page.js; never copied into model.html (AGENTS.md). The four-lenses and limitations prose already lives in model.html and stays there. Shared header, banner and footer as on the other pages (test/site.test.js). Tokens from css/site.css only. Due 2026-12-20; the video still has to be recorded.

## Approaches (owner chose B)
- A. Keep the ten sections in order, give each its own layout, fold rules and interactions. Safest; keeps section numbers; decisions and their interactions stay far apart. Not chosen.
- **B. Order around the grader's questions (chosen).** Six chapters, below. Rules keep their anchors; section numbers and the contents box change.
- C. An explorer (decision list left, its rules right). Compact, but hides most of the page, weak on phones and in print, reads as a second simulator. Dropped.
- Rule detail: folded by default (owner chose folded over all-open).

## The design

**Page head.** Title "How the model works" and today's lede, no eyebrow line. Under it, the six chapters as a numbered row of links (wraps to two columns on phones), not a bordered box.

**Desktop chapter rail.** At 75rem and up, a sticky rail at the left lists the six chapters and, under chapter 2, the seven decisions; the one in view is marked (scroll position, `aria-current`). Content takes the remaining columns. Under 75rem the rail is not shown; the chapter row in the page head does the job.

**1. How a score is made.** Three parts, side by side on desktop, stacked on phones:
- The formula set large in the page font as a line of terms: `50` + `the seven chosen options` + `every interaction that fires`, then `kept between 0 and 100`. Beneath it, the five principles (Baseline 50, Option effects, Interactions, Clamp, No total score) as five short labelled items in a row (stacked on phones), today's words.
- The worked example as a ledger, the same look as Home's "Equity, rule by rule" card: Equity under the Balanced preset, starting point 50, one line per rule that moves it (each a link to that rule's row), the total set large. Generated from the model, as today.
- How the weights were set: the four sizes drawn as four bars of increasing length (5, 10, 15, 20) with their meaning beside each; the automated checks as a checklist, led by the figure "1,458 combinations, none best on all seven" set large.
- The seven indicators: a compact two-column list (code, name, what it measures, which course area), the codes being the same EQU…EFF used on the simulator's phone bar.

**2. What each decision does.** Seven groups, one per decision, in model order. A group opens with the decision's number (the numbered disc the simulator uses), its name and its question. Then one folded row per option (`<details id="<variable>-<option>">`):
- Closed, the row shows the option name and an effect strip: seven fixed cells under the codes EQU GOV SUS PRI AUT SEC EFF, each showing its signed effect (+10, −5) coloured up or down, or empty. One header row of codes per group, so the cells line up down the group and a grader can scan a column ("what raises Privacy?"). Each cell carries the full indicator name for screen readers.
- Open, the row shows: BECAUSE (the reasoning), Evidence (citation links), Weight (how it was set), Course concepts (as tags), Assumptions, Limitations, Owner. Two columns on desktop (reasoning and weight left; evidence, concepts, assumptions, limitations right), one on phones.
- The group ends with "Works together with": one line per interaction this decision is part of, its number, title and the other decision, each a link that opens that interaction's row in chapter 3.

**3. Which decisions interact.** A 7×7 grid of the decisions (lower half only, one cell per pair), with the eight pairs that interact filled and numbered I1–I8; every other cell empty. This shows at a glance that each interaction uses a different pair (a brief requirement). A filled cell links to its row. Below the grid, the eight interactions as folded rows (`<details id="I1">`…), closed showing number, title and the two decisions; open showing each branch (its condition and its effect strip, same cells as chapter 2) and the full rationale in the chapter 2 layout.

**4. Warnings and presets.** Two blocks side by side on desktop:
- Warnings: seven rows, each the condition, the title and the body, evidence small; with today's line that warnings change no score. Not folded (they are short).
- Presets: the five presets as a table, seven score columns under the codes, scores calculated live and banded (low, middle, high colours as on the simulator), each preset name linking to it in the simulator.

**5. Why these rules.** The course-reasoning chapter, given room:
- The four trade-offs (Coverage against autonomy; Human oversight against privacy and cost; Measuring fairness against collecting sensitive data; Control against sustainability) as four blocks in a 2×2 grid, each lens point set as a row with the lens name (Consequences, Duties and rights, Justice, Virtue, The cost) in a narrow label column on the left and the argument on the right.
- The three closing arguments (Consent is not a way out; Legal is not the same as ethical; Professional responsibility) as three columns.
- The course-concepts index: each concept with the rules that apply it as links (to rule rows), as a two-column list rather than a table.

**6. What the model cannot do.** A full-width deep-lake band (as Home's guiding question): the four groups (What the model simplifies; Where the evidence comes from; Whose perspectives it may miss; What is hypothetical) in a 2×2 grid, "What is hypothetical" last and set larger as the page's closing statement.

**Folding behaviour.** Native `<details>`/`<summary>`. On load and on `hashchange`, if the target is a `<details>` (or inside one), open it, then scroll it into view below the header. "Open all" and "Close all" controls at the top of chapters 2 and 3. Opening is instant under `prefers-reduced-motion`; otherwise a short height transition at most. Summaries are 44px tall or more to tap.

**Anchors kept.** Every `<variable>-<option>` and `I1`–`I8` id, `var-<variable>` on each decision group, `flag-<id>` on each warning. The old section ids (`calc-h`, `rules-h`…) are not linked from anywhere in the repo and may change.

**Print.** All `<details>` print open (the rail and the open/close controls are hidden).

## Left to the builder
Exact sizes, spacing and breakpoints; the effect-cell colours (from the existing up/down and band tokens); how the rail's scroll position is tracked (IntersectionObserver is fine); whether chapter 5's prose is restructured in model.html by hand (it must stay word-for-word); test shape (a static check of model.html's chapter order and ids, and of model-page.js output where it can run without a DOM; the rest checked visually).

## Settled after the builder check
- **Nothing on today's page is dropped.** Removing text counts as a change too. Each option's `detail` sentence shows in the closed row, in muted ink under the option name: it is what the option means in practice, and a grader needs it to read the effects. The indicator list keeps `who` ("who it affects most") as its last column. Each preset keeps `inspiredBy` under its name, which marks Lockport-style as a foreign case with assumed settings. Chapter 3's intro keeps "branches are checked in order; at most one fires" and "in addition to each option's own effects".
- **Interactions show their IF/THEN closed too.** A closed interaction row shows each branch's effect strip (I2 and I4 have two branches, the rest one), so all eight show their effects without opening anything. That replaces today's interaction summary table.
- **Every effect strip carries its own row of codes**, including each branch in chapter 3. A row reached by a deep link (from the Simulator's "Full rule") is then labelled when seen on its own. In chapter 2, a decision's rows share one code row (from the group header) when the group is read in place.
- **The 15,000px phone height is a direction, not pass/fail.** The plan measures the height at 390px and reports it. Chapters 5 and 6 stay open, because they are the reasoning a grader marks. If the page comes out far over the target, the course-concepts index is the first candidate to fold.
- **Eyebrow labels:** removed on this page now. The Simulator and References pages lose theirs in their own redesign passes, which come next; they are not touched here.

## Calls made by Claude (check these)
- The seven indicators move into chapter 1 (what is scored) rather than having a chapter of their own.
- The interaction rules live in chapter 3 only (an id can exist once); chapter 2 links to them rather than repeating them.
- Warnings stay open, not folded: seven short rows.
- The desktop rail appears at 75rem, the simulator's three-column breakpoint.
- Phone target: under 15,000px at 390px, everything folded.
