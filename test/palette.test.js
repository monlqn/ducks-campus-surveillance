// The lake palette: every text colour pair reads at WCAG AA (4.5:1), and the bird-named tokens are gone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../css/site.css', import.meta.url), 'utf8');
const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
const tokens = Object.fromEntries([...root.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2]]));

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const PAIRS = [
  ['ink', 'ground'], ['ink-muted', 'ground'], ['ink', 'surface'], ['ink-muted', 'surface'],
  ['action', 'ground'], ['on-action', 'action'], ['roof-deep', 'ground'],
  ['lake-ink', 'lake-deep'], ['lake-muted', 'lake-deep'],
  ['harm', 'ground'], ['relief', 'ground'], ['mid', 'ground'],
];

test('the lake tokens exist', () => {
  for (const t of ['lake', 'lake-deep', 'lake-ink', 'lake-muted', 'roof', 'roof-deep', 'scan', 'alarm']) {
    assert.ok(tokens[t], `--${t} missing`);
  }
});

test('every text colour pair is at least 4.5:1', () => {
  for (const [fg, bg] of PAIRS) {
    assert.ok(tokens[fg] && tokens[bg], `--${fg} or --${bg} missing`);
    const r = ratio(tokens[fg], tokens[bg]);
    assert.ok(r >= 4.5, `--${fg} on --${bg} is ${r.toFixed(2)}:1`);
  }
});

test('the bird-named tokens are gone', () => {
  for (const name of ['--cinnamon', '--bill', '--speculum']) assert.ok(!css.includes(name), `${name} still in site.css`);
});
