import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allConfigs, clampScore, evaluate, matches } from '../js/engine.js';
import { fixture } from './fixture.js';

const flat = { EQ: 50, GV: 50, SU: 50, PR: 50, SA: 50, CS: 50, EF: 50 };

test('clampScore keeps scores within 0–100', () => {
  assert.equal(clampScore(-35), 0);
  assert.equal(clampScore(0), 0);
  assert.equal(clampScore(57), 57);
  assert.equal(clampScore(100), 100);
  assert.equal(clampScore(140), 100);
});

test('matches needs every listed variable to match', () => {
  const config = { coverage: 'campus', review: 'auto' };
  assert.ok(matches({ coverage: ['campus'] }, config));
  assert.ok(matches({ coverage: ['entrances', 'campus'], review: ['auto'] }, config));
  assert.ok(!matches({ coverage: ['campus'], review: ['semi'] }, config));
  assert.ok(matches({}, config), 'an empty condition always matches');
});

test('baseline only: nothing fires', () => {
  const res = evaluate(fixture, { coverage: 'entrances', review: 'semi' });
  assert.deepEqual(res.raw, flat);
  assert.deepEqual(res.scores, flat);
  assert.deepEqual(res.fired, []);
  assert.deepEqual(res.flags, []);
});

test('option effects add up and are listed as fired', () => {
  const res = evaluate(fixture, { coverage: 'campus', review: 'semi' });
  assert.equal(res.raw.SA, 30);
  assert.equal(res.raw.EF, 70);
  assert.deepEqual(
    res.fired.map((f) => [f.kind, f.id]),
    [
      ['option', 'coverage-campus'],
      ['interaction', 'I1'],
    ],
  );
});

test('only the first matching branch of an interaction fires', () => {
  const res = evaluate(fixture, { coverage: 'campus', review: 'auto' });
  assert.equal(res.raw.EQ, 35, 'the −15 branch, not −15 and −5');
  const i1 = res.fired.filter((f) => f.id === 'I1');
  assert.equal(i1.length, 1);
  assert.equal(i1[0].label, 'campus-wide, automated');
});

test('raw can leave 0–100; scores cannot', () => {
  const harsh = structuredClone(fixture);
  harsh.variables[1].options[0].effects = { GV: -20, EQ: -60 };
  const res = evaluate(harsh, { coverage: 'campus', review: 'auto' });
  assert.equal(res.raw.EQ, -25);
  assert.equal(res.scores.EQ, 0);
  for (const n of Object.values(res.scores)) assert.ok(n >= 0 && n <= 100);
});

test('flags follow their conditions', () => {
  assert.deepEqual(
    evaluate(fixture, { coverage: 'entrances', review: 'auto' }).flags.map((f) => f.id),
    ['F1'],
  );
});

test('allConfigs is the full product of options', () => {
  const configs = allConfigs(fixture);
  assert.equal(configs.length, 4);
  assert.equal(new Set(configs.map((c) => JSON.stringify(c))).size, 4);
});
