# Product

## Platform

web

## Users

**Primary: the instructor grading the project** (IS 201 Computer Ethics, UP Open University). They open the link, operate the simulator, and check it against the rubric: 5+ decision variables, 5+ indicators (Equity and Social Justice; Technology Governance and Responsible Innovation; Computing and Sustainability, plus others), 4+ justified interactions on distinct variable pairs, ethical explanations, model transparency, references, and clearly labelled hypothetical values. Clarity and credibility outrank spectacle.

Secondary: viewers of the group's 10–12 minute YouTube walkthrough (screen recordings must read clearly), and the group members themselves, who edit content.

## Product Purpose

An interactive, rule-based ethics simulator for the scenario "Campus Surveillance: facial recognition for university attendance and security". Visitors make the decisions a university would face and see how combinations of decisions shift consequences for different stakeholders. It illustrates trade-offs; it does not predict outcomes.

Success: the grader can operate it without instruction, see that outcomes come from combinations of decisions (not a quiz or branching story), trace every effect to a stated rule with evidence, and find the required supporting sections.

## Positioning

The home screen presents itself as a **prototype of the surveillance system itself**: a fictional vendor admin console where the visitor configures the system (the seven decisions are its settings), then runs a simulated campus day and watches events (check-ins, false matches, wrong absences, appeals, breach attempts) play out, ending in an audit of six indicators. Underneath, it is the same transparent rule-based model. Research, ethics and model pages are supporting material that justify every rule.

## Operating Context

- Static site on Vercel (private GitHub repo), served from the root; no database, no accounts. State lives in the URL (share and compare links).
- Built with Astro + React, Tailwind v4, shadcn/ui primitives, lucide icons.
- Single source of truth for the model: `src/model/model.ts`; references in `src/model/references.ts`; prose in `src/content/pages/`.
- Group members of mixed technical skill edit Markdown content; the model and site are checked by automated tests.

## Capabilities and Constraints

- Seven decisions: purpose, matching (1:1 / 1:N), participation, human review, processing location, retention, governance.
- Six indicators: Equity (EQ), Governance (GV), Sustainability (SU), Privacy (PR), Cybersecurity (CS), Effectiveness (EF). Baseline 50, display clamped 0–100.
- Six interactions, seven ethical/legal flags, four presets (Lockport, Skellefteå, Privacy-first, Security-max).
- No real faces or biometric data anywhere. Simulated people are illustrated or abstract, never photographs.
- Every simulated event must be produced by the model's rules, not scripted for drama; all values labelled hypothetical.
- Due December 12, 2026 (safe date; the brief says Dec 19, unresolved).

## Brand Commitments

- Group name **DUCKS** appears somewhere on the site (e.g. credits or footer). No other required identity.
- Do not use UP Open University marks or colours; the site must not read as official university or real-vendor material. The "vendor console" is visibly fictional.

## Evidence on Hand

- Verified references (APA 7) in `src/model/references.ts`; course lessons cited as Pugoy (2026a–f).
- Knowledge base: `knowledge-base/requirements.md`, `course-concepts.md`, `evidence.md`.
- Real documented cases used as presets and context: Lockport (NY), Skellefteå (Sweden), Nice/Marseille (France), UCLA, OAIC (Australia).
- No Philippine university deployment was found; do not imply one exists.

## Product Principles

1. **Every outcome is traceable.** Any number or event the visitor sees links to the rule and source behind it.
2. **Combinations, not answers.** The design makes trade-offs visible; no configuration is presented as "correct".
3. **People, not just scores.** Consequences are shown as what happens to students, faculty and staff, then summarised as indicators.
4. **Honest about being a model.** Hypothetical values are labelled where they appear, never hidden in a footnote.

## Accessibility & Inclusion

Keyboard operable; meters and live events announced to screen readers; works at phone width; respects reduced motion (the simulated day must be readable without animation).
