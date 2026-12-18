// Checks that js/model.js keeps the promises the brief and the group made.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allConfigs, evaluate } from '../js/engine.js';
import { SCALE, model } from '../js/model.js';
import { references } from '../js/references.js';

const K = model.indicators.map((i) => i.key);
const OPTION_SIZES = [5, 10, 15, 20];
const INTERACTION_SIZES = [5, 10, 15, 20];
const options = model.variables.flatMap((v) => v.options.map((o) => ({ v, o })));

test('brief minimums: 5+ variables with 2+ options, 5+ indicators, 4+ interactions', () => {
  assert.ok(model.variables.length >= 5);
  for (const v of model.variables) assert.ok(v.options.length >= 2, v.id);
  assert.ok(model.indicators.length >= 5);
  assert.ok(model.interactions.length >= 4);
});

test('the three required areas are indicators', () => {
  const names = model.indicators.map((i) => i.name);
  for (const required of ['Equity', 'Governance', 'Sustainability']) {
    assert.ok(names.some((n) => n.includes(required)), required);
  }
});

test('ids are unique, and defaults name a real option for every variable', () => {
  assert.equal(new Set(K).size, K.length);
  assert.equal(new Set(model.variables.map((v) => v.id)).size, model.variables.length);
  for (const v of model.variables) {
    assert.equal(new Set(v.options.map((o) => o.id)).size, v.options.length, v.id);
    assert.ok(v.options.some((o) => o.id === model.defaults[v.id]), `default for ${v.id}`);
  }
});

test('option effects use only known indicators and the scale (±5, ±10, ±15, ±20)', () => {
  for (const { v, o } of options) {
    for (const [k, n] of Object.entries(o.effects)) {
      assert.ok(K.includes(k), `${v.id}-${o.id}: unknown indicator ${k}`);
      assert.ok(OPTION_SIZES.includes(Math.abs(n)), `${v.id}-${o.id}: ${k} ${n} is off the scale`);
    }
  }
});

test('interaction effects use only known indicators and the scale (±5, ±10, ±15, ±20)', () => {
  for (const i of model.interactions) {
    for (const b of i.branches) {
      for (const [k, n] of Object.entries(b.effects)) {
        assert.ok(K.includes(k), `${i.id}: unknown indicator ${k}`);
        assert.ok(INTERACTION_SIZES.includes(Math.abs(n)), `${i.id}: ${k} ${n} is off the scale`);
      }
    }
  }
  assert.deepEqual(
    SCALE.map((s) => s.size),
    INTERACTION_SIZES,
    'the scale shown on the model page matches the one tested here',
  );
});

test('every interaction uses a different pair of variables, and its branches test only that pair', () => {
  const ids = new Set(model.variables.map((v) => v.id));
  const pairs = model.interactions.map((i) => [...i.pair].sort().join('×'));
  assert.equal(new Set(pairs).size, pairs.length, `repeated pair in ${pairs.join(', ')}`);
  for (const i of model.interactions) {
    assert.equal(i.pair.length, 2);
    assert.notEqual(i.pair[0], i.pair[1]);
    for (const b of i.branches) {
      assert.deepEqual(Object.keys(b.when).sort(), [...i.pair].sort(), `${i.id}: branch "${b.label}"`);
      for (const [vid, opts] of Object.entries(b.when)) {
        assert.ok(ids.has(vid));
        const v = model.variables.find((x) => x.id === vid);
        for (const o of opts) assert.ok(v.options.some((x) => x.id === o), `${i.id}: ${vid}=${o}`);
      }
    }
  }
});

test('every interaction can fire (some configuration triggers each branch)', () => {
  const configs = allConfigs(model);
  for (const i of model.interactions) {
    for (const b of i.branches) {
      const hit = configs.some((c) => evaluate(model, c).fired.some((f) => f.id === i.id && f.label === b.label));
      assert.ok(hit, `${i.id}: branch "${b.label}" never fires (shadowed by an earlier branch?)`);
    }
  }
});

test('several variables affect each indicator (at least 3 through option rules)', () => {
  for (const k of K) {
    const vars = new Set(options.filter(({ o }) => k in o.effects).map(({ v }) => v.id));
    assert.ok(vars.size >= 3, `${k} is moved by only ${[...vars].join(', ')}`);
  }
});

test('every rule is fully justified, and cites at least one existing reference', () => {
  const rules = [
    ...options.map(({ v, o }) => [`${v.id}-${o.id}`, o.rationale]),
    ...model.interactions.map((i) => [i.id, i.rationale]),
  ];
  for (const [id, r] of rules) {
    for (const field of ['why', 'weight', 'assumptions', 'limitations', 'owner']) {
      assert.ok(typeof r[field] === 'string' && r[field].trim(), `${id}: ${field}`);
    }
    assert.ok(Array.isArray(r.concepts) && r.concepts.length > 0, `${id}: concepts`);
    assert.ok(r.evidence.length > 0, `${id}: evidence`);
    for (const key of r.evidence) assert.ok(references[key], `${id}: unknown reference "${key}"`);
  }
});

test('flags and presets cite existing references and use real options', () => {
  for (const f of model.flags) {
    assert.ok(f.evidence.length > 0, f.id);
    for (const key of f.evidence) assert.ok(references[key], `${f.id}: unknown reference "${key}"`);
  }
  for (const p of model.presets) {
    for (const key of p.evidence ?? []) assert.ok(references[key], `${p.id}: unknown reference "${key}"`);
    for (const v of model.variables) {
      assert.ok(v.options.some((o) => o.id === p.config[v.id]), `${p.id}: ${v.id}=${p.config[v.id]}`);
    }
  }
});

test('every flag can appear', () => {
  const configs = allConfigs(model);
  for (const f of model.flags) {
    assert.ok(configs.some((c) => evaluate(model, c).flags.includes(f)), f.id);
  }
});

test('scores stay within 0–100 for all 108 configurations', () => {
  const configs = allConfigs(model);
  assert.equal(configs.length, 108);
  for (const c of configs) {
    for (const n of Object.values(evaluate(model, c).scores)) assert.ok(n >= 0 && n <= 100);
  }
});

test('real trade-offs: no configuration is best on every indicator, or dominates all others', () => {
  const scores = allConfigs(model).map((c) => evaluate(model, c).scores);
  const max = Object.fromEntries(K.map((k) => [k, Math.max(...scores.map((s) => s[k]))]));
  assert.equal(
    scores.filter((s) => K.every((k) => s[k] === max[k])).length,
    0,
    'some configuration reaches the top score on every indicator',
  );
  const dominates = (a, b) => K.every((k) => a[k] >= b[k]) && K.some((k) => a[k] > b[k]);
  const winner = scores.find((a, i) => scores.every((b, j) => i === j || dominates(a, b)));
  assert.equal(winner, undefined);
});

test('presets produce the expected scores (update with intent when a rule changes)', () => {
  const expected = {
    balanced: { EQ: 60, GV: 75, FO: 30, CE: 60, PR: 75, SA: 60, CS: 55, EF: 55 },
    'ph-proposal': { EQ: 45, GV: 40, FO: 55, CE: 40, PR: 25, SA: 30, CS: 30, EF: 85 },
    lockport: { EQ: 10, GV: 25, FO: 45, CE: 50, PR: 50, SA: 30, CS: 55, EF: 50 },
    'privacy-first': { EQ: 75, GV: 95, FO: 40, CE: 75, PR: 85, SA: 90, CS: 60, EF: 40 },
    'security-max': { EQ: 0, GV: 0, FO: 40, CE: 10, PR: 0, SA: 0, CS: 20, EF: 65 },
  };
  assert.deepEqual(Object.keys(expected).sort(), model.presets.map((p) => p.id).sort());
  for (const p of model.presets) assert.deepEqual(evaluate(model, p.config).scores, expected[p.id], p.id);
});

test('the default configuration is the Balanced preset', () => {
  assert.deepEqual(model.presets.find((p) => p.id === 'balanced').config, model.defaults);
});

// The people affected: every person is reached by at least one decision, and each line is taken from that decision's
// own rules. A quoted phrase must already stand in those rules or the warnings, and the source must be one they cite,
// so a line can never put words in a source's mouth that the model does not already attribute to it.
test('every stakeholder is reached by a decision, through lines taken from its rules', () => {
  const ids = new Set(model.stakeholders.map((s) => s.id));
  assert.equal(ids.size, model.stakeholders.length, 'stakeholder ids are unique');
  for (const s of model.stakeholders) for (const f of ['name', 'want', 'risk']) assert.ok(s[f]?.trim(), `${s.id}: ${f}`);
  const reached = new Set();
  const flagText = model.flags.map((f) => f.body).join(' ');
  const flagEv = model.flags.flatMap((f) => f.evidence);
  for (const v of model.variables) {
    assert.ok(v.reaches?.length > 0, `${v.id}: reaches`);
    const ruleText = v.options.map((o) => [o.detail, ...Object.values(o.rationale).filter((x) => typeof x === 'string')].join(' ')).join(' ') + ' ' + flagText;
    const ruleEv = [...v.options.flatMap((o) => o.rationale.evidence), ...flagEv];
    for (const r of v.reaches) {
      assert.ok(ids.has(r.who), `${v.id}: unknown stakeholder "${r.who}"`);
      reached.add(r.who);
      for (const [, q] of r.line.matchAll(/“([^”]+)”/g)) assert.ok(ruleText.includes(q), `${v.id}/${r.who}: “${q}” is not in the rules`);
      if (r.evidence !== null) assert.ok(ruleEv.includes(r.evidence), `${v.id}/${r.who}: ${r.evidence} is not cited by this decision`);
    }
  }
  for (const id of ids) assert.ok(reached.has(id), `${id} is reached by no decision`);
});
