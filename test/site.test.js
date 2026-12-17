// Static checks on the four pages: they load as plain files from any GitHub Pages address.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { model } from '../js/model.js';
import { references } from '../js/references.js';
import { members } from '../js/team.js';

const PAGES = ['index.html', 'simulator.html', 'model.html', 'references.html'];
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const html = Object.fromEntries(PAGES.map((p) => [p, read(p)]));

test('exactly the four pages exist, each with the shared nav and footer', () => {
  for (const [page, s] of Object.entries(html)) {
    for (const target of PAGES) assert.ok(s.includes(`href="./${target}"`), `${page} links to ${target}`);
    assert.match(s, /aria-current="page"/, `${page}: current page marked in the nav`);
    assert.match(s, /hypothetical/, `${page}: says the numbers are hypothetical`);
    assert.match(s, /<p>DUCKS · IS 201 Computer Ethics/, `${page}: group name in the footer`);
    assert.match(s, /<html lang="en">/, `${page}: language`);
    assert.match(s, /<meta name="viewport"/, `${page}: viewport`);
  }
});

// The full banner stands where scores are shown (decided 18 Dec 2026). Home says it in one line in its
// opening, and References, which shows no scores, says it in its own words where the model is described.
test('the hypothetical banner stands on the pages that show scores', () => {
  for (const page of ['simulator.html', 'model.html']) {
    const header = html[page].slice(html[page].indexOf('<header'), html[page].indexOf('</header>'));
    assert.match(header, /class="banner" role="note"[\s\S]*All scores are hypothetical/, `${page}: banner`);
  }
});

test('links and assets are relative and point to files that exist', () => {
  for (const [page, s] of Object.entries(html)) {
    for (const [, url] of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|#)/.test(url)) continue;
      assert.ok(url.startsWith('./'), `${page}: "${url}" must start with ./ (root-absolute links break on GitHub Pages)`);
      const file = url.slice(2).split(/[?#]/)[0];
      assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `${page}: missing ${file}`);
    }
  }
});

test('every page has a link preview whose image is a file in this repo', () => {
  const SITE = 'https://monlqn.github.io/ducks-campus-surveillance/';
  for (const [page, s] of Object.entries(html)) {
    const image = s.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
    assert.ok(image, `${page}: og:image`);
    assert.ok(image.startsWith(SITE), `${page}: og:image must be a full address on the site (previews cannot read ./ paths)`);
    assert.ok(existsSync(new URL(`../${image.slice(SITE.length)}`, import.meta.url)), `${page}: missing ${image.slice(SITE.length)}`);
    assert.match(s, /<meta property="og:title" content="[^"]+">/, `${page}: og:title`);
    assert.match(s, /<meta property="og:image:alt" content="[^"]+">/, `${page}: og:image:alt`);
  }
});

test('the only external resources are links, not scripts or styles', () => {
  for (const [page, s] of Object.entries(html)) {
    assert.doesNotMatch(s, /<script[^>]+src="https?:/, `${page}: external script`);
    assert.doesNotMatch(s, /<link[^>]+href="https?:/, `${page}: external stylesheet`);
  }
});

test('citations written into the pages name real references', () => {
  for (const [page, s] of Object.entries(html)) {
    for (const [, key, href] of s.matchAll(/<a href="\.\/references\.html#ref-([^"]+)" data-ref="([^"]+)"/g)) {
      assert.equal(key, href, `${page}: link and data-ref disagree`);
      assert.ok(references[key], `${page}: unknown reference "${key}"`);
    }
  }
});

test('every reference in the list is cited by the model or a page', () => {
  const used = new Set();
  for (const v of model.variables) for (const o of v.options) o.rationale.evidence.forEach((k) => used.add(k));
  for (const i of model.interactions) i.rationale.evidence.forEach((k) => used.add(k));
  for (const f of model.flags) f.evidence.forEach((k) => used.add(k));
  for (const p of model.presets) (p.evidence ?? []).forEach((k) => used.add(k));
  for (const s of Object.values(html)) for (const [, k] of s.matchAll(/data-ref="([^"]+)"/g)) used.add(k);
  assert.deepEqual(Object.keys(references).filter((k) => !used.has(k)), [], 'remove or cite these');
});

test('Home lists the same members as js/team.js (so names show even without JavaScript)', () => {
  const list = html['index.html'].match(/<ul id="members">([\s\S]*?)<\/ul>/)[1];
  const names = [...list.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1].trim());
  assert.deepEqual(names, members.map((m) => m.name));
});
