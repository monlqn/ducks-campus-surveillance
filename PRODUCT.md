# Product

## Platform

web

## Users

**Primary: the instructor grading the project** (IS 201 Computer Ethics, UP Open University). They open the GitHub Pages link, operate the simulator, and check it against the brief's checklist and rubric (ethical reasoning and course concepts 30%, model quality and justification 30%, functionality and usability 25%, presentation and demo 15%). Clarity and credibility outrank spectacle.

Secondary: viewers of the group's 10–12 minute YouTube walkthrough (screen recordings must read clearly), and the group members themselves, who edit content.

## Product Purpose

An interactive, rule-based ethics simulator for the scenario "Campus Surveillance: facial recognition for university attendance and security", set at a **fictional public (state) university in the Philippines**. Visitors make the decisions a university committee would face and see how combinations of decisions shift consequences for different stakeholders. It illustrates trade-offs; it does not predict outcomes.

Success: the grader can operate it without instruction, see that outcomes come from combinations of decisions (not a quiz or branching story), trace every effect to a stated rule with evidence, and find every item of the brief's checklist on the four pages.

## Positioning

A plain, credible decision tool, not a game. The visitor sits on the university's committee: seven decisions on the left, seven indicators on the right, and below them the warnings, who gains and who pays, and every active rule with its evidence. Philippine law and cases come first; foreign cases are comparisons.

(The earlier Astro version, with a fictional vendor console, a simulated campus day and a 3D campus, remains on `main`. It is not part of the submitted site, because the brief forbids build steps.)

## Operating Context

- Static site on **GitHub Pages from a public repository**: four HTML pages, one stylesheet, ES modules. No framework, no build step, no dependencies, no database, no accounts. State lives in the page address (share links).
- Single source of truth for the model: `js/model.js`; references in `js/references.js`; members in `js/team.js`. The simulator, the model page, the reference list and the contributions table are all generated from them.
- Group members of mixed technical skill edit text on github.com; `node --test` (run by GitHub Actions) checks the model and the pages.

## Capabilities and Constraints

- Seven decisions: consent, coverage, retention, human review, storage, purpose, governance (1,458 combinations).
- Seven indicators: Equity (EQ), Governance (GV), Sustainability (SU), Privacy (PR), Surveillance & Autonomy (SA), Cybersecurity (CS), Effectiveness (EF). Baseline 50, clamped 0–100, raw totals shown.
- Eight interactions on distinct pairs, seven legal/ethical warnings, five presets (Balanced, Typical PH state-university proposal, Lockport-style, Privacy-first, Security-max).
- No real faces or biometric data anywhere; no AI at run time; no visitor data collected.
- **Due December 20, 2026, 11:59:59 PM (GMT+8)** (confirmed on the brief, 2026-12-03).

## Brand Commitments

- Group name **DUCKS** appears somewhere on the site (e.g. credits or footer). No other required identity.
- Do not use UP Open University marks or colours; the site must not read as official university or real-vendor material. The "vendor console" is visibly fictional.

## Evidence on Hand

- References (APA 7) with verification status in `js/references.js`; course lessons cited as Pugoy (2026a–f). Topics 7–9 were not yet published (404) on 2026-12-03.
- Philippine sources, human-checked 2026-12-03: the 1987 Constitution, *Ople v. Torres* (1998), *Vivares v. St. Theresa's College* (2014), RA 10173, RA 11055, RA 10931, NPC circulars, the UP–DND accord termination (2021), DICT Cloud First (2020).
- Foreign comparisons: Lockport (NY), Skellefteå (Sweden), Nice/Marseille (France), UCLA, OAIC (Australia).
- No Philippine university deployment was found; do not imply one exists.
- Blocked, still to be added if a member downloads them: NPC Circulars 2023-04 (consent) and 2023-06 (security), the NPC AI guidelines (Dec 2024), NPC AO 2019-049, the DPA IRR (see `knowledge-base/evidence.md` §9).

## Product Principles

1. **Every outcome is traceable.** Any number or event the visitor sees links to the rule and source behind it.
2. **Combinations, not answers.** The design makes trade-offs visible; no configuration is presented as "correct".
3. **People, not just scores.** Each indicator names the people it affects most, and the simulator says who gains and who pays.
4. **Honest about being a model.** Hypothetical values are labelled where they appear, never hidden in a footnote.

## Accessibility & Inclusion

Keyboard operable (native radio groups and buttons); every score shown as a number and a word, never colour alone; changes announced to screen readers; works at phone width with a compact score strip; respects reduced motion. axe-core (WCAG 2.1 A/AA + best practice): no violations on any page (2026-12-03).
