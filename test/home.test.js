// Home: the lake hero, the agreed section order, and nothing of today's content lost.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const home = read('index.html');
const css = read('css/site.css');

test('the hero is the lake picture, decorative', () => {
  assert.ok(home.includes('class="hero-img"'), 'hero image');
  assert.ok(home.includes('src="./img/hero-lake.jpg"'), 'large picture');
  assert.ok(home.includes('srcset="./img/hero-lake-900.jpg"'), 'phone picture');
  const img = home.match(/<img class="hero-img"[^>]*>/)[0];
  assert.match(img, /alt=""/, 'decorative');
  assert.match(img, /width="\d+"/, 'width');
  assert.match(img, /height="\d+"/, 'height');
  assert.ok(home.includes('class="hero-ripples"') && home.includes('class="hero-camlight"'), 'ripples and camera light');
});

test('hero motion stops for reduced motion', () => {
  const blocks = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n');
  assert.match(blocks, /\.hero-ripples[\s\S]*?animation: none/, 'ripples stop');
  assert.match(blocks, /\.hero-camlight[\s\S]*?animation: none/, 'camera light stops');
});

test('Home sections come in the agreed order', () => {
  const ids = ['home-h', 'video-h', 'group-h', 'why-h', 'scenario-h', 'setting-h', 'stakeholders-h', 'question-h', 'how-h'];
  const at = ids.map((id) => home.indexOf(`id="${id}"`));
  ids.forEach((id, i) => assert.ok(at[i] > -1, `#${id} missing`));
  for (let i = 1; i < ids.length; i++) assert.ok(at[i] > at[i - 1], `#${ids[i]} should come after #${ids[i - 1]}`);
});

test('every citation Home had is still there', () => {
  const refs = new Set([...home.matchAll(/data-ref="([^"]+)"/g)].map((m) => m[1]));
  for (const k of ['biostar2019', 'clearview2020', 'nist8280', 'nist8311', 'constitution1987', 'penney2016', 'swedishDpa2019',
    'cnil2019', 'nyIts2023', 'dpa2012', 'npcCctv2024', 'ople1998', 'vivares2014', 'euAiAct2024']) assert.ok(refs.has(k), `citation ${k} lost`);
});

test('all ten stakeholders appear once, each as a card heading', () => {
  const heads = [...home.matchAll(/<h4>([^<]+)<\/h4>/g)].map((m) => m[1].trim());
  for (const name of ['Students', 'Students the system misreads most', 'Student organisations', 'Faculty', 'Security guards and administrators',
    'IT office and Data Protection Officer', 'The vendor', 'Parents', 'National Privacy Commission', 'CHED and DICT']) {
    assert.equal(heads.filter((h) => h === name).length, 1, `stakeholder "${name}"`);
  }
});

test('the four facts lead with their figures', () => {
  const figs = [...home.matchAll(/<p class="fact-figure">([^<]+)<\/p>/g)].map((m) => m[1].replace(/ /g, ' ').trim());
  assert.deepEqual(figs, ['Can’t be reset', '10–100×', 'Free inquiry', 'Sweden · France · New York']);
});
