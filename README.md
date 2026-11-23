# Faces on Campus: an ethics simulator

An interactive, rule-based simulator for **IS 201 Computer Ethics** (UP Open University), final project of group DUCKS. Scenario: **facial recognition for university attendance and security**.

Visitors make seven decisions a campus committee would face (purpose, matching mode, participation, human review, processing and storage, retention, governance). A transparent rule-based model updates six indicators: Equity and Social Justice; Technology Governance and Responsible Innovation; Computing and Sustainability; Privacy and Digital Rights; Cybersecurity; and Effectiveness. Every rule is written down with its evidence, assumptions and limits. All values are hypothetical: the simulator illustrates trade-offs, it does not predict outcomes.

**Live site:** https://monlqn.github.io/ducks-campus-surveillance/

## Where things are

| What | Where |
|---|---|
| The model (all rules, presets, notes) | `src/model/model.ts` |
| Sources (APA 7) | `src/model/references.ts` |
| Overview, Ethics, Team pages (Markdown) | `src/content/pages/` |
| Simulator interface | `src/components/sim/` |
| Checks on the model and the site | `src/**/*.test.ts` |
| Project brief, course concepts, evidence | `knowledge-base/` |

## Working on it

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: `pnpm install`, `pnpm dev`, and `pnpm build && pnpm test` before pushing. Pushing to `main` runs the checks and publishes to GitHub Pages if they pass.

Built with Astro, React, Tailwind CSS and shadcn/ui. Drafted with Claude (Anthropic); see the site's Team & AI use page.
