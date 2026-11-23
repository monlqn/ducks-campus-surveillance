# How to work on this site (group DUCKS)

You do not need to be a programmer to contribute. Most of the work is reading, checking sources, and rewriting text in your own words.

**Live site:** https://monlqn.github.io/ducks-campus-surveillance/
Every change pushed to `main` is tested and, if the tests pass, published within a couple of minutes. If a test fails, nothing is published and the live site stays as it was.

## 1. Pick your section

Each member owns one part, reviews it, rewrites it in their own words, and presents it in the video.

| Part | Files | Owner |
|---|---|---|
| Overview and scenario | `src/content/pages/overview.md` | |
| Ethics and the four lenses | `src/content/pages/ethics.md` | |
| Rules: purpose, matching, participation | `src/model/model.ts` (those three variables) | |
| Rules: review, processing, retention, governance | `src/model/model.ts` (those four variables) | |
| Interactions I1–I6, limitations, references | `src/model/model.ts` (`interactions`), `src/pages/model.astro` (limitations), `src/model/references.ts` | |

Write your name in the table and on the Team page (`src/content/pages/team.md`).

## 2. Edit a text page on github.com (no install needed)

1. Open the file on GitHub, for example `src/content/pages/ethics.md`.
2. Click the pencil icon ("Edit this file").
3. Change the text. Keep the block between the `---` lines at the top.
4. When you have rewritten the page and checked its sources, set `owner:` to your name and `status: reviewed`.
5. Click "Commit changes". Write a short message, such as "Rewrite the consent section".

**Links inside pages:**

- To another page: `[the simulator](/simulator/)` or `[rule I1](/model/#I1)`.
- To a source: `[Grother et al., 2019](ref:nist8280)`. The key after `ref:` must exist in `src/model/references.ts`.

## 3. Edit a rule's explanation

Open `src/model/model.ts`. Each option and interaction has a `rationale` block:

```ts
rationale: {
  why: '...',          // why the rule exists: rewrite freely
  evidence: ['...'],   // keys from references.ts
  assumptions: '...',  // assumptions and limits: rewrite freely
  owner: 'unassigned', // put your name here once you can defend this rule on video
},
```

You may freely rewrite `why`, `assumptions`, `label`, `detail`, `title`, `body` and `note`. Text in single quotes cannot contain a plain `'`: write `\'` or use a curly ’ instead.

**Changing numbers** (`effects: { PR: 10, ... }`) changes every score, so agree it with the group first. Allowed sizes are 5, 10 and 20 (interactions may also use 15). The tests check this, along with the promises in the design: real trade-offs, every indicator moved by at least three decisions, and so on. The four preset scores are pinned in `src/model/acceptance.test.ts`. If you change a number on purpose, update those expected values in the same commit and explain why in the rule's `why`.

## 4. Add a source

1. Open the source and read the part you are citing.
2. Add it to `knowledge-base/evidence.md` with the claim, the URL and whether you verified it yourself.
3. Add an entry to `src/model/references.ts` with a short `cite`, the full APA 7 `apa` text, the `url`, and a `status`.
4. Cite it from a page with `ref:yourkey` or from a rule's `evidence` list.

The tests fail if a page or rule cites a key that does not exist, or if a reference is never cited.

## 5. Run it on your own computer (optional)

You need Node.js 22 or newer and pnpm.

```bash
pnpm install
pnpm dev        # open the address it prints
pnpm build      # build the site into dist/
pnpm test       # run all checks (run after build to include the link checks)
```

## 6. When a check fails on GitHub

Open the "Actions" tab and click the red run. The failing step names the test, and the test name says which promise was broken, for example *every effect is on the published scale* or *every ref: citation points to a real reference*. Fix the file it points to and commit again.

## Background reading

- `knowledge-base/requirements.md`: the brief, the grading, and the 16-item checklist.
- `knowledge-base/course-concepts.md`: Topics 1–6 and where each shows up in the model.
- `knowledge-base/evidence.md`: every source we found, with what it supports.
- `docs/superpowers/specs/`: the design and the reasons behind the model.
