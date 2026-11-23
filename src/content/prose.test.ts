// Checks on the Markdown pages the group edits. Cite a source with [text](ref:key);
// the key must exist in src/model/references.ts.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { citedByModel } from '../model/citations';
import { model } from '../model/model';
import { references } from '../model/references';

const dir = join(process.cwd(), 'src/content/pages');
const files = readdirSync(dir).filter((f) => f.endsWith('.md'));
const prose = Object.fromEntries(files.map((f) => [f, readFileSync(join(dir, f), 'utf8')]));
const refKeys = (text: string) => [...text.matchAll(/\]\(ref:([A-Za-z0-9]+)\)/g)].map((m) => m[1]);

describe('prose pages', () => {
  test('the three pages exist', () => {
    expect(files.sort()).toEqual(['ethics.md', 'overview.md', 'team.md']);
  });

  test('every ref: citation points to a real reference', () => {
    for (const [file, text] of Object.entries(prose))
      for (const key of refKeys(text)) expect(references[key], `${file} cites ${key}`).toBeDefined();
  });

  test('every reference is cited by the model or a page', () => {
    const cited = new Set([...citedByModel(model), ...Object.values(prose).flatMap(refKeys)]);
    const unused = Object.keys(references).filter((k) => !cited.has(k));
    expect(unused).toEqual([]);
  });

  test('no page claims the DPA lists biometrics as sensitive personal information', () => {
    for (const text of Object.values(prose))
      expect(text.toLowerCase()).not.toMatch(/biometric[^.]*(is|are|as) sensitive personal information/);
  });

  test('every page names an owner and a status in its front matter', () => {
    for (const [file, text] of Object.entries(prose)) {
      expect(text, file).toMatch(/^---[\s\S]*\nowner: .+\n[\s\S]*---/);
      expect(text, file).toMatch(/\nstatus: (draft|reviewed)\n/);
    }
  });
});
