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

test('motion rests for reduced motion', () => {
  const blocks = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n');
  assert.match(blocks, /\*,\s*\*::before,\s*\*::after \{[^}]*transition: none !important;[^}]*animation: none !important;/, 'every animation and transition rests');
});

test('the one typeface is self-hosted with its licence', () => {
  for (const f of ['fonts/quicksand-latin.woff2', 'fonts/OFL-Quicksand.txt']) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${f} missing`);
  }
  assert.match(css, /@font-face \{[^}]*font-family: 'Quicksand';[^}]*url\('\.\.\/fonts\/quicksand-latin\.woff2'\)/);
  for (const role of ['sans', 'serif', 'mono']) assert.match(css, new RegExp(`--font-${role}: 'Quicksand'`));
  assert.equal((css.match(/@font-face/g) || []).length, 1, 'one family only');
});

test('every chapter link on Home leads to a part of the page, in page order', () => {
  const nav = home.slice(home.indexOf('id="chapters"'), home.indexOf('</nav>', home.indexOf('id="chapters"')));
  const targets = [...nav.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  assert.ok(targets.length >= 5, 'the bar lists the parts');
  const at = targets.map((id) => home.indexOf(`id="${id}"`, home.indexOf('</nav>')));
  targets.forEach((id, i) => assert.ok(at[i] > -1, `#${id} missing`));
  for (let i = 1; i < at.length; i++) assert.ok(at[i] > at[i - 1], `#${targets[i]} should come after #${targets[i - 1]}`);
});

test('Home sections come in the agreed order', () => {
  const ids = ['home-h', 'why-h', 'scenario-h', 'setting-h', 'stakeholders-h', 'question-h', 'video-h', 'group-h'];
  const at = ids.map((id) => home.indexOf(`id="${id}"`));
  ids.forEach((id, i) => assert.ok(at[i] > -1, `#${id} missing`));
  for (let i = 1; i < ids.length; i++) assert.ok(at[i] > at[i - 1], `#${ids[i]} should come after #${ids[i - 1]}`);
});

// Left Home on 18 Dec 2026 after a source check: the free-inquiry fact (Constitution, Penney; not about facial
// recognition), Clearview (its stolen file held no face data) and the EU emotion-recognition ban (not identification).
// The two evidence cards (error rates; Sweden and New York) left Home the same day: the brief puts evidence on the
// model, and both facts already appear in the model's rules and on the Model page.
test('every citation Home had is still there', () => {
  const refs = new Set([...home.matchAll(/data-ref="([^"]+)"/g)].map((m) => m[1]));
  for (const k of ['biostar2019',
    'nyIts2023', 'dpa2012', 'npcCctv2024', 'ople1998', 'vivares2014']) assert.ok(refs.has(k), `citation ${k} lost`);
});

// The ten groups and their wants and risks moved into js/model.js (model.stakeholders) on 18 Dec 2026, so Home and the
// Model page draw from one list; test/model.test.js checks every group is reached by a decision.
test('the people section draws all ten stakeholders from the model', async () => {
  const { model } = await import('../js/model.js');
  const sec = home.slice(home.indexOf('aria-labelledby="stakeholders-h"'), home.indexOf('</section>', home.indexOf('aria-labelledby="stakeholders-h"')));
  assert.match(sec, /data-people/, 'the picker mounts here');
  assert.match(sec, /href="\.\/model\.html#reaches"/, 'it links to who each decision reaches');
  assert.deepEqual(model.stakeholders.map((s) => s.name), ['Students', 'Students at greater risk of identification errors', 'Student organisations', 'Faculty',
    'Security guards and administrators', 'IT office and Data Protection Officer', 'The vendor', 'Parents', 'National Privacy Commission', 'DICT']);
});

