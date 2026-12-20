// Static checks on the four pages: they load as plain files from any GitHub Pages address.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { model } from '../js/model.js';
import { references } from '../js/references.js';
import { members } from '../js/team.js';
import { WORK_ICONS } from '../js/people.js';
import { ICON_NAMES } from '../js/icons.js';

const PAGES = ['index.html', 'simulator.html', 'model.html', 'references.html'];
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
import { render } from './shell.js';

const raw = Object.fromEntries(PAGES.map((p) => [p, read(p)]));
// what a visitor gets: the page with the shared header and footer from js/shell.js written in
const html = Object.fromEntries(PAGES.map((p) => [p, render(raw[p])]));

test('exactly the four pages exist, each with the shared nav and footer', () => {
  for (const [page, s] of Object.entries(html)) {
    for (const target of PAGES) assert.ok(s.includes(`href="./${target}"`), `${page} links to ${target}`);
    assert.match(s, /aria-current="page"/, `${page}: current page marked in the nav`);
    assert.match(s, /hypothetical/, `${page}: says the numbers are hypothetical`);
    assert.match(s, /<p class="foot-course[^"]*">(<img class="foot-seal"[^>]*>)?<span[^>]*>(<strong>)?IS 201 Computer Ethics/, `${page}: the course in the footer`);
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

test('every member has two main-work items, each a summary of one of their own contributions', () => {
  for (const m of members) {
    const labels = m.parts.map((p) => p.split(': ')[0]);
    assert.equal(m.work?.length, 2, `${m.name}: main work should name two contributions`);
    for (const w of m.work) {
      assert.ok(labels.includes(w.part), `${m.name}: "${w.part}" is not one of their contributions`);
      assert.ok(w.text && w.text.length <= 30, `${m.name}: "${w.text}" missing or too long`);
    }
  }
});

test('every kind of work has a Lucide icon that js/icons.js carries', () => {
  for (const label of new Set(members.flatMap((m) => m.parts.map((p) => p.split(': ')[0])))) {
    assert.ok(WORK_ICONS[label], `no icon for "${label}"`);
  }
  for (const name of Object.values(WORK_ICONS)) assert.ok(ICON_NAMES.includes(name), `${name} missing from js/icons.js`);
});

test('every photo exists and carries no student number in its name', () => {
  for (const m of members) {
    if (!m.photo) continue;
    assert.match(m.photo, /^\.\/img\/team\/[a-z-]+\.webp$/, `${m.name}: photo path`);
    assert.ok(existsSync(new URL(`../${m.photo.slice(2)}`, import.meta.url)), `${m.name}: ${m.photo} missing`);
  }
});

test('pages that show member photos ask search engines not to index images', () => {
  for (const f of ['index.html', 'references.html']) assert.match(html[f], /<meta name="robots" content="noimageindex">/, f);
});

// Plain HTML has no includes, so the header and footer are copied into each page. They must stay identical:
// only the current page's aria-current and the film variant on Home may differ.
test('the header and the footer are written once, in js/shell.js, and every page uses them', () => {
  const pageOf = { 'index.html': 'home', 'simulator.html': 'simulator', 'model.html': 'model', 'references.html': 'references' };
  for (const page of PAGES) {
    assert.match(raw[page], /<script src="\.\/js\/shell\.js"><\/script>/, `${page}: loads the shell`);
    assert.ok(raw[page].indexOf('shell.js') < raw[page].indexOf('<body'), `${page}: the shell loads in <head>, before the body is read`);
    assert.match(raw[page], new RegExp(`<site-header page="${pageOf[page]}"`), `${page}: names itself to the shell`);
    assert.match(raw[page], /<site-footer( note)?><\/site-footer>/, `${page}: footer from the shell`);
    assert.ok(!/<header|<footer|class="site-nav"/.test(raw[page]), `${page}: no header, footer or nav of its own`);
    assert.equal((html[page].match(/aria-current="page"/g) ?? []).length, 1, `${page}: exactly one current page`);
  }
});
test('the simulator is one workspace: the scores, and "Why the scores moved" that opens over them', () => {
  const sim = html['simulator.html'];
  assert.match(sim, /<body class="wide ws">/);
  const right = sim.slice(sim.indexOf('<div class="ws-right">'));
  assert.ok(right.indexOf('id="meter-wrap"') < right.indexOf('class="ws-more"'), 'the scores come first, the bar under them');
  assert.match(sim, /<button type="button" class="ws-more-toggle" aria-expanded="false" aria-controls="ws-more-body">/);
  for (const id of ['ws-why', 'meter-under', 'events']) {
    assert.ok(sim.indexOf(`id="${id}"`) > sim.indexOf('id="ws-more-body"'), `#${id} sits inside the why panel`);
  }
});

test('every page folds its links behind one Menu button on a phone, and loads the script that runs it', () => {
  for (const page of PAGES) {
    assert.match(html[page], /<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-nav" hidden>Menu<\/button>/, page);
    assert.match(html[page], /<nav class="site-nav" id="site-nav" aria-label="Main">/, page);
    assert.match(raw[page], /<script type="module" src="\.\/js\/nav\.js"><\/script>/, page);
  }
});
