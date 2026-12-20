// The DUCKS brand: logo G (a Philippine duck under a scan line) signs every page; the old duck art is gone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const PAGES = ['index.html', 'simulator.html', 'model.html', 'references.html'];
const url = (f) => new URL(`../${f}`, import.meta.url);
import { render } from './shell.js';

// a page as a visitor gets it, with the shared header and footer from js/shell.js
const read = (f) => render(readFileSync(url(f), 'utf8'));

test('every page uses logo G for the tab icon and the header', () => {
  for (const page of PAGES) {
    const s = read(page);
    assert.ok(s.includes('href="./img/ducks-logo-32.png"'), `${page}: favicon`);
    assert.match(s, /rel="apple-touch-icon" href="\.\/img\/ducks-logo-180\.png"/, `${page}: apple-touch-icon`);
    assert.ok(s.includes('class="brand-logo"'), `${page}: header logo`);
    assert.ok(s.includes('class="brand-word">DUCKS<'), `${page}: DUCKS wordmark`);
    assert.ok(s.includes('class="brand-name">Faces on Campus<'), `${page}: the project's name leads the lockup`);
  }
});

test('the old duck art is gone', () => {
  for (const page of PAGES) {
    const s = read(page);
    assert.ok(!s.includes('favicon.svg'), `${page}: still uses favicon.svg`);
    assert.ok(!s.includes('philippine-duck'), `${page}: still uses the duck drawing`);
  }
  assert.equal(existsSync(url('favicon.svg')), false, 'favicon.svg should be deleted');
  assert.equal(existsSync(url('img/philippine-duck.svg')), false, 'img/philippine-duck.svg should be deleted');
});

test('the logo files exist at their sizes', () => {
  for (const size of [512, 180, 32]) {
    const f = `img/ducks-logo-${size}.png`;
    assert.ok(existsSync(url(f)), `${f} missing`);
    const b = readFileSync(url(f));
    assert.equal(b.readUInt32BE(16), size, `${f} width`);
    assert.equal(b.readUInt32BE(20), size, `${f} height`);
  }
});

test('the AI declaration names the logo', () => {
  const s = read('references.html');
  const ai = s.slice(s.indexOf('id="ai-h"'), s.indexOf('</section>', s.indexOf('id="ai-h"')));
  assert.match(ai, /Figma/, 'AI section names Figma');
  assert.match(ai, /logo/, 'AI section mentions the logo');
});

test('the footer signs with the logo (Home: the header and the members section sign it; its foot is the note only)', () => {
  for (const page of PAGES.filter((p) => p !== 'index.html')) {
    const s = read(page);
    const footer = s.slice(s.indexOf('<footer class="site-footer'), s.indexOf('</footer>'));
    assert.ok(footer.includes('./img/ducks-logo-180.png'), `${page}: footer logo`);
    assert.ok(footer.includes('DUCKS'), `${page}: footer wordmark`);
  }
});
