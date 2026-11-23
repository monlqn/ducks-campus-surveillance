# Design: Campus Surveillance Ethics Simulator (IS 201 Final Project, group DUCKS)

Date: 2026-11-23 · Status: draft for owner approval

## 1. Intent and the why

Group DUCKS (4–5 students, IS 201 Computer Ethics, UP Open University, FIC Dr. Reinald Pugoy) holds one of three slots for scenario **01 Campus Surveillance: facial recognition for university attendance and security**. The deliverable is an **interactive, rule-based ethics simulator website** (brief: https://reinald-dp.github.io/is201/final-project), plus a 10–12 minute YouTube video in which every member presents and demos it.

The site lets a visitor act as a university committee deciding *how* (and how far) to deploy facial recognition, and shows how combinations of decisions move six consequence indicators. It is **not** a working facial recognition system and does not predict real outcomes: it makes ethical trade-offs visible and explains every rule with evidence.

Grading: Ethical reasoning & course concepts 30% · Quality & justification of the model 30% · Functionality & usability 25% · Presentation & demo 15%. Two other groups share the scenario, so depth of justification and a Philippine grounding are the differentiators.

## 2. Goals

1. Meet every item of the 16-item submission checklist (section 9).
2. Every rule (main effect and interaction) carries: why it exists, the evidence (linked APA reference), its assumptions/limits, and a "hypothetical value" label.
3. Use the course's own vocabulary: four lenses (Topic 2), DPA principles and the monitoring checklist (Topic 3), CIA triad and duty of care (Topic 4), UNESCO eight principles and the rubber-stamp problem (Topic 5), staged deployment (Topic 6), policy vacuum (Topic 1).
4. Make the demo easy to film: presets, a side-by-side compare, shareable scenario links.
5. Let a mixed-skill team maintain it: prose in Markdown, the model in one data-shaped file, deploy on push.

## 3. Non-goals

- No real face detection, no webcam access, no image upload. (Asking for a face in a privacy-ethics project would undercut the message.)
- No backend, database, accounts, analytics, or third-party trackers. All state lives in the URL query string.
- No separate written report (the brief puts everything inside the site).
- No custom domain; GitHub Pages URL is sufficient.

## 4. Anti-goals (failure even if it "works")

- A model where one configuration wins on every indicator (the brief requires real trade-offs).
- Numbers presented as predictions or measurements.
- Any citation not traceable to the evidence bank, or a claim the evidence bank marks UNVERIFIED used as a rule's basis.
- Claiming the Data Privacy Act explicitly lists biometrics as sensitive personal information (it does not; Sec. 3(l)). Anchor on DPA Sec. 11 and NPC Circular 2024-02 instead.
- AI-generated ethical judgments standing in for the rule-based model (brief, Step 3).
- Surveillance-cliché visuals (neon scan lines, red targeting boxes on faces) that editorialise instead of explaining.

## 5. Constraints

- Due **2026-12-19** per the project page; the course guide lists Dec 12 for final reports. Treat **Dec 12 as the safe internal deadline** until the instructor confirms.
- Must open for anyone with the link → **public GitHub repo + GitHub Pages** (Pages on private repos needs a paid plan).
- Owner's GitHub account: `monlqn` (gh CLI authenticated). Classmates are invited as collaborators by the owner.
- Course AI policy: AI use allowed if documented (tool, how, why) and verified; the site carries an AI-use disclosure.
- Topics 7–9 (Equity & Social Justice; Technology Governance & Responsible Innovation; Computing & Sustainability) are not published yet. Indicator names follow those titles; explanations get revisited when the lessons go up.
- Owner's global UI discipline: semantic tokens only, a small primitives layer, one font, lucide icons, one toast lib (likely none needed), no second UI kit.

## 6. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **A. Astro + one React (shadcn/ui) simulator island** | Prose pages are Markdown any member can edit on github.com; the simulator is a proper interactive component. Two tools in one repo. | **Chosen by owner.** Fits a text-heavy graded site and a mixed team. |
| B. Full React SPA + shadcn | Uniform tooling, but all explanatory prose lives inside components; harder for non-coders. | Rejected. |
| C. Plain HTML/JS | No build, but lowest polish and fragile with five editors. | Rejected. |

## 7. The model (decided)

### 7.1 Scoring method

- Six indicators, each **0–100, higher is better**, each starting from a **baseline of 50** ("a neutral, undeployed-but-considered starting point", labelled hypothetical).
- Each decision option applies **main effects** to indicators; each **interaction** applies an extra modifier only when both of its conditions hold.
- Effect sizes use a fixed, published scale: **minor ±5, moderate ±10, major ±20** (interactions may use ±15). Size is chosen by (a) severity and reversibility of the harm or benefit and (b) strength of evidence; the rationale for each choice is written on the rule.
- Score = clamp(50 + Σ main effects + Σ fired interactions, 0, 100). When the raw sum falls outside 0–100, the dashboard shows the clamped bar **and** a "beyond scale (raw −15)" note, so the compare view never hides a difference and penalties that "moved nothing" are explained.
- The values below are the **revised draft** (after a numerical check of all 1,458 configurations). The builder may tune magnitudes and, where a check fails, rule structure; every change is recorded in the rule's rationale. The group's rule review (section 13) happens **after** the model passes 7.5, on the final numbers.
- V1 options are **levels**, not add-ons: each option's effects are its total effect (radio buttons; "beyond attendance" = levels 2 and 3).

### 7.2 Indicators

| Key | Name (course wording) | Measures |
|---|---|---|
| EQ | Equity and Social Justice | Who bears errors and burdens: demographic error gaps, students who cover faces (niqab, masks), facial differences, availability of an equal alternative |
| GV | Technology Governance and Responsible Innovation | Accountability, oversight, transparency, redress, PIA/audit, avoidance of policy vacuums |
| SU | Computing and Sustainability | Energy and compute load, hardware/e-waste, financial cost to a public university (UNESCO: environmental, social, economic) |
| PR | Privacy and Digital Rights | Proportionality, minimization, legitimate purpose, meaningful consent, chilling effects |
| CS | Cybersecurity | Breach exposure of irreplaceable biometric templates (CIA triad, duty of care) |
| EF | Effectiveness | Value to the university: attendance accuracy and coverage, security usefulness, speed |

EF is the deliberate counterweight; without it "don't deploy" would dominate.

### 7.3 Decision variables and main effects

| Variable | Option | Effects | Basis (evidence bank keys) |
|---|---|---|---|
| V1 Purpose | Attendance only | PR +10, GV +5, EF −5 | DPA Sec. 11 legitimate purpose; T3 checklist |
| | Attendance + security watchlist | PR −10, EQ −10, CS −5, EF +5 | NIST 8280 FP differentials; NY ITS 2023 (70% of shooters were current students → limited security gain); Clearview 2020 (FR systems are breach targets) |
| | Attendance + watchlist + behaviour analytics | PR −20, EQ −10, GV −10, CS −5, SU −5, EF +5 | EU AI Act Art. 5(1)(f) (emotion recognition in education prohibited); CDT 2023 |
| V2 Matching | 1:1 verification at gate (your face vs. your own record) | PR +10, EQ +5, EF +5 | NY ITS 2023; AI Act Annex III excludes verification; NIST 8280 (cooperative users can retry) |
| | 1:N identification from cameras (classrooms and campus) | PR −20, EQ −10, CS −5, SU −10, EF +10 | NY ITS 2023; NIST 8280; Penney 2016 chilling effect; BioStar 2 2019 (central galleries of every enrolled face) |
| V3 Participation | Mandatory | PR −10, EQ −10, EF +10 | NIST 8311 masks; Skellefteå (less intrusive means exist) |
| | Consent form | GV +5, EF +5 (PR 0: consent not freely given) | Swedish DPA 2019; CNIL 2019; Marseille 2020; DPA Sec. 3(b) |
| | Opt-out with equal ID-card alternative | PR +10, EQ +10, SU −5, EF −5 | CNIL (badge as less intrusive alternative); NPC 2024-02 less-intrusive-means |
| V4 Human review | None (automatic) | GV −20, EQ −5, EF +5 | UNESCO human oversight; ACM 1.4 redress |
| | Spot checks | (no change) | |
| | Every flag reviewed + appeal | GV +10, EQ +10, PR −5, SU −5, EF −5 | ACM 1.4; NIST 8280 ("what matters is the human response"). PR −5: more staff see face matches (Topic 4 privileged access): oversight trades against privacy |
| V5 Processing & storage | Cloud vendor | CS −10, SU −10, GV −5, EF +5 | IEA 2025; vendor control/third-party exposure |
| | Campus server, encrypted | CS +5, SU −5, GV +5 | NPC 2024-02 (encryption); DPA Sec. 20 |
| | On-device templates (stored on each student's smart ID card, matched at the gate) | CS +10, PR +10, SU −5, EF −5 | NY ITS 2023 (local storage); BIPA §5(c) irreversibility. SU −5: a new smart card for every student (cost, e-waste; ITU/UNITAR 2024): privacy trades against sustainability |
| V6 Retention | Delete after match | PR +10, CS +10, GV −10, EF −5 | DPA Sec. 11(e); ACM 1.6. GV −10: no record left to investigate a disputed absence or audit errors: privacy trades against accountability |
| | One semester | GV +5 | Records available for appeals |
| | Indefinite | PR −20, CS −10, SU −5, EF +5 | DPA Sec. 11(e); NPC 2024-02 (retention not set by storage capacity); BIPA 3-year cap |
| V7 Governance | Vendor black box | GV −20, EQ −5 | Topic 5 transparency; NIST AI RMF |
| | Published privacy impact assessment | GV +10, PR +5 | NPC Advisory 2017-03; NPC 2024-02 (PIA required for video analytics) |
| | PIA + staged pilot + independent bias audit | GV +20, EQ +10, PR −5, SU −5, EF −5 | Topic 6 staged deployment; NIST 8280 per-group error reporting. PR −5: measuring error per group means collecting demographic labels: equity trades against privacy |

### 7.4 Interactions (each a different variable pair)

| ID | Pair | Condition → effect | Justification |
|---|---|---|---|
| I1 | V2 × V4 | 1:N & no review → EQ −15; 1:N & spot checks → EQ −5 | False-positive gaps of 10–100× across groups (NIST 8280) land on people with no one to catch them; review only partly helps (White et al. 2014: 14% fraudulent photos accepted) |
| I2 | V2 × V3 | 1:N & opt-out → PR −10, EQ −5; 1:N & consent form → GV −5 | Cameras scan everyone in view, so neither opting out nor declining consent stops the scan (NY ITS 2023). Opt-out keeps part of its equity value: the ID-card alternative still spares students misidentification for attendance. Net effect under 1:N: opt-out beats consent on equity, consent beats opt-out on effectiveness and cost |
| I3 | V1 × V3 | Purpose beyond attendance & consent form → GV −10, PR −5 | Consent to "attendance" doesn't cover a watchlist or analytics; function creep; consent already weak under a power imbalance (Swedish DPA 2019; CNIL 2019) |
| I4 | V5 × V6 | Cloud & indefinite → CS −15 | Breach exposure compounds with time and third parties; biometrics can't be reset (BioStar 2 2019; BIPA §5(c)) |
| I5 | V2 × V5 | 1:N & cloud → SU −10 (**qualitative, hypothetical**) | Continuous video streamed off-site for analysis; data-centre demand (IEA 2025). No credible figure exists for this comparison, so the rule is labelled qualitative |
| I6 | V7 × V4 | Black box & no review → GV −10 | Accountability vacuum: no one can see or answer for errors (Moor's policy vacuum, Topic 1; UNESCO accountability) |

### 7.5 Acceptance checks for the model (automated tests)

- No configuration is in the top quartile on all six indicators.
- The most privacy-protective configuration scores lower on EF than the most surveillance-heavy one, and vice versa on PR.
- Every indicator is moved by at least three variables.
- Each interaction changes at least one indicator by ≥5 points in a reachable configuration, and the six interactions cover six distinct pairs.
- Every rule has a non-empty rationale, at least one reference key that resolves to an entry in the references list, and an assumptions/limits note.
- **Ethical values trade off against each other, not only against EF:** for at least three pairs among EQ, GV, PR, CS, SU there is an option that raises one and lowers the other (designed: review/audit EQ·GV vs PR; on-device PR·CS vs SU; delete-after-match PR·CS vs GV).
- Under 1:N with attendance-only purpose, opt-out scores higher than consent on EQ (regression test for the inversion found in review).
- The Privacy-first preset does not beat every other preset on all five ethical indicators.

Citations: course lesson pages may be cited (APA, web page). The builder may add new sources only after opening them, and records each in `knowledge-base/evidence.md` with its VERIFIED status; nothing marked UNVERIFIED becomes a rule's basis.

### 7.6 Non-scored "compliance flags"

Next to the dashboard, short flags that fire on configurations and explain them, e.g. "Behaviour analytics: emotion recognition in education is prohibited under the EU AI Act (Art. 5(1)(f)); not Philippine law, but an international benchmark" or "Video analytics without a PIA: NPC Circular 2024-02 requires one". They carry the course point that **legal is not the same as ethical** (Topic 2). Flags never change scores.

## 8. Site structure

| Page | Contents | Source |
|---|---|---|
| Overview (home) | Context (FRT in universities; Philippine legal setting; Lockport, Skellefteå, UCLA), stakeholders (students incl. minors and face-covering students, faculty, security office, IT/DPO, administration, vendor, parents, NPC, campus community), guiding question | Markdown |
| Simulator | Decision panel (7 variables), dashboard (6 indicators), "what the rules did" list of fired rules with links to their explanations, compliance flags, presets, compare (pin A vs B), share-link | React island |
| Ethics | Main trade-offs through the four lenses (Consequences, Duties & Rights, Virtue, Justice), competing stakeholder interests, the "legal ≠ ethical" discussion | Markdown |
| How the model works | Scoring method, effect-size scale and how sizes were set, every rule and interaction rendered from the model file with rationale/evidence/limits, assumptions, limitations, "hypothetical values" banner | Rendered from model file + Markdown intro |
| References | APA 7 list, anchors used by rule links | Rendered from references file |
| Team & AI use | Members and roles, AI-use disclosure per course policy | Markdown |

Presets (labelled "inspired by", not reconstructions): **Lockport-style** (watchlist, 1:N, mandatory, no review, cloud, semester, black box); **Skellefteå-style trial** (attendance only, 1:N in classroom, consent, spot checks, campus server, semester, black box); **Privacy-first** (attendance only, 1:1, opt-out, appeal, on-device, delete, PIA+pilot+audit); **Security-max** (analytics, 1:N, mandatory, none, cloud, indefinite, black box).

Single source of truth: the model file holds variables, options, effects, interactions, flags, presets, rationale text and reference keys. The simulator computes from it; the transparency page renders from it; tests check it. The references file is shared by the model and the references page.

## 9. Checklist coverage

Working link (GitHub Pages) · YouTube link (group) · Scenario overview (Overview) · Decision interface 5+ (7 variables) · Dashboard 5+ incl. equity/governance/sustainability (6) · Rule-based model, auto-update, 4+ distinct-pair interactions (6) · Course concepts: three central areas + privacy, cybersecurity, AI, frameworks, software development shape rules (7.3–7.4) · Ethical explanations (Ethics page + per-rule text) · Transparency with hypothetical labels (How the model works) · References (References) · Video items: group's job, supported by presets/compare/share links.

## 10. Repository and collaboration

- Public repo `monlqn/ducks-campus-surveillance` (name is the builder's call), deployed to GitHub Pages by GitHub Actions on push to `main`.
- `knowledge-base/` in the repo (not published as site pages): `requirements.md` (brief + checklist + grading), `course-concepts.md` (Topics 1–6 digest), `evidence.md` (verified evidence bank, already drafted in `knowledge-base/evidence.md`).
- `CONTRIBUTING.md` in plain language: how to edit a Markdown page or a rule's rationale on github.com, how to run locally, what not to touch.
- Owner invites classmates as collaborators.

## 11. Visual direction

Serious, civic, editorial: reads like a well-made public-interest report with an instrument in it, not a sci-fi surveillance dashboard. One typeface, semantic tokens, lucide icons, shadcn primitives extended by variant. Indicator colour carries meaning (score bands), never decoration. Mobile and desktop both work (graders may open it on a phone). Design pass follows the owner's bar: screens seen in Chrome in both widths before handover.

## 12. Left to the builder

Framework versions, file layout, exact component breakdown, visual design details, URL-state encoding, repo name, test tooling, tuning magnitudes within the published scale to pass 7.5 (each change noted in the rationale).

## 12a. Who writes the prose (owner decision, 2026-11-23)

**Claude drafts, the group owns.** The builder writes complete drafts of all prose (Overview, Ethics page, every rule's rationale / evidence / assumptions-and-limits, compliance flags, model-method intro), citing only the verified evidence bank and course lessons. Each section carries an owner field; `CONTRIBUTING.md` assigns one section per member to review, rewrite in their own words, and present in the video. The Team & AI-use page states plainly that Claude (Anthropic) drafted text and code, which sources were verified by whom, and what each member revised, per the course AI policy.

Calls made by the builder during review (owner can overrule): V1 options are levels; Skellefteå preset maps to 1:N "from cameras (classrooms and campus)"; out-of-scale scores are shown with their raw value; course lessons are citable; structure changes allowed when a check fails.

Revised model, verified by script over all 1,458 configurations (2026-11-23): no configuration in the top quartile on all six; CS moved by 4 variables (min across indicators 4); under 1:N, opt-out EQ 40 vs consent EQ 35; Privacy-first loses to Skellefteå-style on SU (30 vs 35). Presets EQ/GV/SU/PR/CS/EF: Lockport −5/0/20/10/30/85 · Skellefteå 30/45/35/40/50/60 · Privacy-first 85/75/30/90/70/25 · Security-max −5/−15/10/−20/5/90. Known: SU ranges only −5..45 (every deployment costs something); builder may re-baseline SU if the bars read as uniformly poor, documenting why.

## 13. Owner/group follow-ups (not blocking the build)

- Confirm the deadline (Dec 12 vs Dec 19) with the instructor.
- Member names and roles for the Team page.
- Group review of the rule table: the group must be able to defend every rule on video.
- Revisit EQ/GV/SU explanations when Topics 7–9 are published.

- 2026-11-24, owner feedback ("where's the simulator? why am i just seeing almost words?"): the simulator is now the home page; the written overview moved to /overview/; option effects shown as chips instead of text.
