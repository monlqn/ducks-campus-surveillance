// Crawls the built site (dist/). Runs after `pnpm build`; skipped when dist/ does not exist.
// Catches links that would 404 on GitHub Pages, where the site lives under /ducks-campus-surveillance/.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const BASE = '/ducks-campus-surveillance';
const dist = join(process.cwd(), 'dist');
const hasDist = existsSync(dist);

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return name.endsWith('.html') ? [p] : [];
  });
}

/** Map a site URL path like /base/model/ to the file that serves it. */
function fileFor(path: string): string {
  const rel = path.slice(BASE.length);
  return join(dist, rel.endsWith('/') ? `${rel}index.html` : rel);
}

describe.skipIf(!hasDist)('built site links', () => {
  const pages = hasDist ? htmlFiles(dist) : [];
  const links = pages.flatMap((file) => {
    const html = readFileSync(file, 'utf8');
    return [...html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)].map((m) => ({ file, url: m[1] }));
  });

  test('the seven pages were built', () => {
    for (const p of ['', 'simulator/', 'overview/', 'ethics/', 'model/', 'references/', 'team/']) {
      expect(existsSync(fileFor(`${BASE}/${p}`)), p || 'home').toBe(true);
    }
  });

  test('every internal link carries the base path', () => {
    const bad = links.filter((l) => !l.url.startsWith(`${BASE}/`));
    expect(bad).toEqual([]);
  });

  test('every internal link points at a file that exists', () => {
    const missing = links
      .filter((l) => l.url.startsWith(`${BASE}/`))
      .map((l) => ({ ...l, path: l.url.split('#')[0].split('?')[0] }))
      .filter((l) => !existsSync(fileFor(l.path)));
    expect(missing.map((m) => `${m.url} (in ${m.file})`)).toEqual([]);
  });

  test('every #anchor link lands on an element with that id', () => {
    const broken = links
      .filter((l) => l.url.startsWith(`${BASE}/`) && l.url.includes('#'))
      .filter((l) => {
        const [path, hash] = l.url.split('#');
        const target = fileFor(path.split('?')[0]);
        return existsSync(target) && !readFileSync(target, 'utf8').includes(`id="${hash}"`);
      });
    expect(broken.map((b) => b.url)).toEqual([]);
  });
});
