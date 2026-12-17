// Home: a landing that leads into the simulator, the agreed section order (17 Dec 2026), and nothing of its text lost.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const home = read('index.html');
const css = read('css/site.css');

test('the hero leads into the one simulator rather than showing a second one', () => {
  assert.ok(!home.includes('hero-lake'), 'the lake picture is gone');
  assert.ok(!home.includes('data-hero-sim'), 'no preview simulator mounts on Home');
  const hero = home.slice(home.indexOf('class="hp-hero'), home.indexOf('</section>', home.indexOf('class="hp-hero')));
  assert.match(hero, /<a class="button" href="\.\/simulator\.html">/, 'the first button opens the simulator');
  assert.ok(!/<(input|select|button)\b/.test(hero), 'the hero meter is a still picture: nothing in it can be changed');
});

test('Home says in its opening that the university is fictional and the scores hypothetical', () => {
  const hero = home.slice(home.indexOf('class="hp-hero'), home.indexOf('</section>', home.indexOf('class="hp-hero')));
  assert.match(hero, /class="hp-walk-note"[^>]*>[\s\S]*fictional[\s\S]*All scores are hypothetical/);
});

test('hero motion rests for reduced motion', () => {
  const blocks = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n');
  assert.match(blocks, /\[data-enter\][\s\S]*?animation: none/, 'the entrance rests');
});

test('the one typeface is self-hosted with its licence', () => {
  for (const f of ['fonts/quicksand-latin.woff2', 'fonts/OFL-Quicksand.txt']) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${f} missing`);
  }
  assert.match(css, /@font-face \{[^}]*font-family: 'Quicksand';[^}]*url\('\.\.\/fonts\/quicksand-latin\.woff2'\)/);
  for (const role of ['sans', 'serif', 'mono']) assert.match(css, new RegExp(`--font-${role}: 'Quicksand'`));
  assert.equal((css.match(/@font-face/g) || []).length, 1, 'one family only');
});

test('Home sections come in the agreed order', () => {
  const ids = ['home-h', 'why-h', 'scenario-h', 'setting-h', 'stakeholders-h', 'question-h', 'video-h', 'group-h', 'how-h'];
  const at = ids.map((id) => home.indexOf(`id="${id}"`));
  ids.forEach((id, i) => assert.ok(at[i] > -1, `#${id} missing`));
  for (let i = 1; i < ids.length; i++) assert.ok(at[i] > at[i - 1], `#${ids[i]} should come after #${ids[i - 1]}`);
});

// Left Home on 18 Dec 2026 after a source check: the free-inquiry fact (Constitution, Penney; not about facial
// recognition), Clearview (its stolen file held no face data) and the EU emotion-recognition ban (not identification).
test('every citation Home had is still there', () => {
  const refs = new Set([...home.matchAll(/data-ref="([^"]+)"/g)].map((m) => m[1]));
  for (const k of ['biostar2019', 'nist8280', 'nist8311', 'swedishDpa2019',
    'nyIts2023', 'dpa2012', 'npcCctv2024', 'ople1998', 'vivares2014']) assert.ok(refs.has(k), `citation ${k} lost`);
});

test('all ten stakeholders appear once, each as a card heading', () => {
  const heads = [...home.matchAll(/<h4>([^<]+)<\/h4>/g)].map((m) => m[1].trim());
  for (const name of ['Students', 'Students at greater risk of identification errors', 'Student organisations', 'Faculty', 'Security guards and administrators',
    'IT office and Data Protection Officer', 'The vendor', 'Parents', 'National Privacy Commission', 'CHED and DICT']) {
    assert.equal(heads.filter((h) => h === name).length, 1, `stakeholder "${name}"`);
  }
});

test('the three facts lead with their figures', () => {
  const figs = [...home.matchAll(/<p class="fact-figure">([^<]+)<\/p>/g)].map((m) => m[1].replace(/ /g, ' ').trim());
  assert.deepEqual(figs, ['Can’t be reset', '10–100×', 'Sweden · New York']);
});
