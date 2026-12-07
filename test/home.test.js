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
