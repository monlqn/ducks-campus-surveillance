# Product

## Platform

web

## Users

**Primary: the instructor grading the project** (IS 201 Computer Ethics, UP Open University). They open the GitHub Pages link, use the simulator, and check it against the brief's checklist and rubric:

- ethical reasoning and course concepts: 30%
- model quality and justification: 30%
- functionality and usability: 25%
- presentation and demo: 15%

Clarity and credibility outrank spectacle.

Secondary readers:

- viewers of the group's 10–12 minute video walkthrough, embedded on Home (screen recordings must read clearly)
- the group members themselves, who edit the content

## Product Purpose

An interactive, rule-based ethics simulator for the scenario "Campus Surveillance: facial recognition for university attendance and security", set at a **fictional public (state) university in the Philippines**. Visitors make the decisions a university committee would face and see how combinations of decisions shift consequences for different stakeholders. It illustrates trade-offs; it does not predict outcomes.

Success means the grader can:

- use it without instructions
- see that outcomes come from combinations of decisions (not a quiz or a branching story)
- trace every effect to a stated rule with evidence
- find every item on the brief's checklist on the four pages

## Positioning

A plain, credible decision tool, not a game. The visitor sits on the university's committee and takes five decisions one at a time, in a fixed order:

1. Consent
2. Coverage
3. Human Review
4. Data Storage
5. Data Retention

A setup bar shows which decisions are made. A meter of the eight indicators moves with every choice. The results screen then shows:

- who gains and who pays
- the warnings the setup triggers
- every rule that fired, with its evidence
- the five presets as comparison cards the visitor can load and undo

Philippine law and cases come first; foreign cases are comparisons.

The simulator is the design base: Home, How the Model Works and References share its header, banner, footer, type and colours.

## Operating Context

- **Hosting:** a static site on **GitHub Pages**, served from `main` of a public repository. Pushing to `main` publishes the site at once.
- **Files:** four HTML pages, a shared stylesheet plus one per page, and ES modules.
- **No** framework, build step, dependencies, database or accounts. State lives in the page address (share links).
- **Single source of truth:**
  - the model: `js/model.js`
  - the references: `js/references.js`
  - the members: `js/team.js`

  The simulator, the model page, Home's figures, the reference list and the contributions table are all generated from them.
- **Checks:** group members of mixed technical skill edit text on github.com. `node --test`, run by GitHub Actions, checks the model and the pages.

## Capabilities and Constraints

- **Five decisions, 108 combinations:**

  | Decision | Options |
  |---|---|
  | Consent | mandatory; opt-in with a non-biometric alternative |
  | Coverage | campus-wide including classrooms; entrances only; entrances and common areas |
  | Human Review | manual; semi-automated; fully automated |
  | Data Storage | cloud (third-party vendor); on-premise |
  | Data Retention | 1 term; 1 academic year; perpetual |

- **Eight indicators:**
  - Equity (EQ)
  - Governance (GV)
  - Financial & Operational Sustainability (FO)
  - Computing & Environmental Sustainability (CE)
  - Privacy (PR)
  - Surveillance & Autonomy (SA)
  - Cybersecurity (CS)
  - Effectiveness (EF)

  Scores start at a baseline of 50 and are clamped to 0–100. Raw totals are shown.
- **Effect scale:** ±5 Minor, ±10 Moderate, ±15 Strong, ±20 Major.
- **Rules:**
  - Five interactions, each on its own pair of decisions (I1–I5).
  - Five legal and ethical warnings.
  - Five presets: Balanced (the default), Hypothetical PH state-university proposal, Lockport-style, Privacy-first, Security-max.
- **Data:** no real faces or biometric data in the simulator or its images, no AI at run time, no visitor data collected. The only real faces are members' own photos in the team section, shared by each member for the site (400 px, no metadata, `noimageindex`), to be removed after grading if the group prefers.
- **Due December 20, 2026, 11:59:59 PM (GMT+8).**

## Brand Commitments

- Group name **DUCKS** appears on the site (credits and footer), with the duck logo in the header, footer and tab icon.
- Do not use UP Open University marks or colours. The site must not read as official university material or as a real vendor's product.

## Evidence on Hand

- **References:** APA 7, with verification status, in `js/references.js`. Course lessons are cited as Pugoy (2026a–f).
- **Philippine sources,** checked by a person on 2026-12-03:
  - the 1987 Constitution
  - *Ople v. Torres* (1998)
  - *Vivares v. St. Theresa's College* (2014)
  - RA 10173, RA 11055, RA 10931
  - NPC circulars
  - the UP–DND accord termination (2021)
  - DICT Cloud First (2020)
- **Foreign comparisons:** Lockport (NY), Skellefteå (Sweden).
- **No Philippine university deployment was found;** do not imply that one exists.
- **Still blocked,** to be added if a member downloads them (see `knowledge-base/evidence.md` §9):
  - NPC Circulars 2023-04 (consent) and 2023-06 (security)
  - the NPC AI guidelines (Dec 2024)
  - NPC AO 2019-049
  - the DPA IRR

## Product Principles

1. **Every outcome is traceable.** Any number or event the visitor sees links to the rule and source behind it.
2. **Combinations, not answers.** The design makes trade-offs visible; no configuration is presented as "correct".
3. **People, not just scores.** Each indicator names the people it affects most, and the results say who gains and who pays.
4. **Honest about being a model.** Every page carries the same "hypothetical" banner, and the values are labelled where they appear, never hidden in a footnote.

## Accessibility & Inclusion

- **What we aim for:**
  - keyboard operable (native radio groups and buttons)
  - every score shown as a number and a word, never colour alone
  - changes announced to screen readers
  - works at phone width
  - respects reduced motion
  - every text colour pair at least 4.5:1 (checked by `test/palette.test.js`)
- **What has been checked:**
  - axe-core (WCAG 2.1 A/AA and best practice) found no violations on any page on 2026-12-03. That was before the December 15–17 redesign, so it needs running again.
  - Not yet walked after the redesign: keyboard only, reduced motion, phone held sideways.
