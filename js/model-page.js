// How the Model Works: every table on this page is generated from js/model.js, so the page cannot drift from
// what the simulator actually calculates.
import { evaluate } from './engine.js';
import { SCALE, model } from './model.js';
import { citeLinks, effectChips, h, signed, underNote } from './dom.js';

const $ = (id) => document.getElementById(id);
const K = model.indicators;
const optionLabel = (vid, oid) => model.variables.find((v) => v.id === vid).options.find((o) => o.id === oid).label;
const variableLabel = (vid) => model.variables.find((v) => v.id === vid).label;

/** "Coverage is Campus-wide AND Consent is Opt-in or Opt-out" */
function conditionText(when) {
  return Object.entries(when)
    .map(([vid, oids]) => `${variableLabel(vid)} is ${oids.map((o) => `“${optionLabel(vid, o)}”`).join(' or ')}`)
    .join(' AND ');
}

function rationaleList(r) {
  return h(
    'dl',
    { class: 'rationale' },
    h('dt', {}, 'Because'),
    h('dd', {}, r.why),
    h('dt', {}, 'Evidence'),
    h('dd', {}, citeLinks(r.evidence)),
    h('dt', {}, 'How the weight was set'),
    h('dd', {}, r.weight),
    h('dt', {}, 'Course concepts'),
    h('dd', {}, h('span', { class: 'concepts' }, r.concepts.map((c) => h('span', { class: 'concept' }, c)))),
    h('dt', {}, 'Assumptions'),
    h('dd', {}, r.assumptions),
    h('dt', {}, 'Limitations'),
    h('dd', {}, r.limitations),
    h('dt', {}, 'Reviewed by'),
    h('dd', { class: r.owner === 'unassigned' ? 'muted' : '' }, r.owner === 'unassigned' ? 'Not yet assigned to a group member' : r.owner),
  );
}

// ---------------------------------------------------------------- Worked example

function renderExample() {
  const preset = model.presets.find((p) => p.id === 'balanced');
  const res = evaluate(model, preset.config);
  const ind = K[0];
  const parts = res.fired.filter((f) => f.effects[ind.key]);
  $('example').replaceChildren(
    h('p', {}, `Example: ${ind.name} under the “${preset.label}” preset.`),
    h(
      'p',
      { class: 'formula' },
      `${model.baseline} `,
      parts.map((f) => `${signed(f.effects[ind.key])} `),
      `= ${res.raw[ind.key]}`,
      res.raw[ind.key] !== res.scores[ind.key] ? ` → shown as ${res.scores[ind.key]}` : '',
    ),
    h(
      'ul',
      { class: 'small' },
      parts.map((f) => h('li', {}, `${signed(f.effects[ind.key])} from `, h('a', { href: `#${f.id}` }, f.kind === 'interaction' ? `interaction ${f.id}` : `${variableLabel(f.id.split('-')[0])}: ${f.label}`))),
    ),
  );
}

// ---------------------------------------------------------------- Scale and indicators

function renderScale() {
  $('scale').replaceChildren(
    h(
      'table',
      {},
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Size'), h('th', { scope: 'col' }, 'Name'), h('th', { scope: 'col' }, 'When we use it'))),
      h(
        'tbody',
        {},
        SCALE.map((s) => h('tr', {}, h('td', { class: 'num' }, `±${s.size}`), h('td', {}, s.name), h('td', {}, s.meaning))),
      ),
    ),
  );
}

function renderIndicators() {
  $('indicator-table').replaceChildren(
    h(
      'table',
      {},
      h('thead', {}, h('tr', {}, ['Indicator', 'Course area', 'What it measures', 'Who it affects most'].map((t) => h('th', { scope: 'col' }, t)))),
      h(
        'tbody',
        {},
        K.map((i) => h('tr', {}, h('th', { scope: 'row' }, `${i.name} (${i.key})`), h('td', {}, i.area), h('td', {}, i.measures), h('td', {}, i.who))),
      ),
    ),
  );
}

// ---------------------------------------------------------------- Rules

function renderRules() {
  $('rules').replaceChildren(
    ...model.variables.map((v) =>
      h(
        'section',
        { class: 'variable', 'aria-labelledby': `var-${v.id}` },
        h('h3', { id: `var-${v.id}` }, `${v.label}`, h('span', { class: 'muted q' }, ` — ${v.question}`)),
        v.options.map((o) =>
          h(
            'article',
            { class: 'rule-card', id: `${v.id}-${o.id}` },
            h(
              'div',
              { class: 'rule-if' },
              h('p', {}, h('span', { class: 'kw' }, 'IF'), ` ${v.label} is “${o.label}”`),
              h('p', {}, h('span', { class: 'kw' }, 'THEN'), ' ', Object.keys(o.effects).length ? effectChips(o.effects, K) : h('span', { class: 'muted' }, 'no change (the reference point)')),
            ),
            h('p', { class: 'muted small' }, o.detail),
            rationaleList(o.rationale),
          ),
        ),
      ),
    ),
  );
}

function renderInteractions() {
  $('interaction-summary').replaceChildren(
    h(
      'table',
      {},
      h('thead', {}, h('tr', {}, ['#', 'Pair of decisions', 'IF', 'THEN'].map((t) => h('th', { scope: 'col' }, t)))),
      h(
        'tbody',
        {},
        model.interactions.flatMap((i) =>
          i.branches.map((b, n) =>
            h(
              'tr',
              {},
              n === 0 ? h('th', { scope: 'row', rowspan: i.branches.length }, h('a', { href: `#${i.id}` }, i.id)) : null,
              n === 0 ? h('td', { rowspan: i.branches.length }, i.pair.map(variableLabel).join(' × ')) : null,
              h('td', {}, conditionText(b.when)),
              h('td', {}, effectChips(b.effects, K)),
            ),
          ),
        ),
      ),
    ),
  );

  $('interactions').replaceChildren(
    ...model.interactions.map((i) =>
      h(
        'article',
        { class: 'rule-card interaction', id: i.id },
        h('h3', {}, h('span', { class: 'tag' }, i.id), ` ${i.title}`),
        h('p', { class: 'muted small' }, `Pair: ${i.pair.map(variableLabel).join(' × ')}. Branches are checked in order; at most one fires.`),
        i.branches.map((b) =>
          h(
            'div',
            { class: 'rule-if' },
            h('p', {}, h('span', { class: 'kw' }, 'IF'), ` ${conditionText(b.when)}`),
            h('p', {}, h('span', { class: 'kw' }, 'THEN'), ' ', effectChips(b.effects, K), h('span', { class: 'muted small' }, ` (in addition to each option’s own effects)`)),
          ),
        ),
        rationaleList(i.rationale),
      ),
    ),
  );
}

// ---------------------------------------------------------------- Flags and presets

function renderFlags() {
  $('flag-table').replaceChildren(
    h(
      'table',
      {},
      h('thead', {}, h('tr', {}, ['Shown when', 'Warning', 'Sources'].map((t) => h('th', { scope: 'col' }, t)))),
      h(
        'tbody',
        {},
        model.flags.map((f) => h('tr', { id: `flag-${f.id}` }, h('td', {}, conditionText(f.when)), h('td', {}, h('strong', {}, f.title), h('br'), f.body), h('td', {}, citeLinks(f.evidence)))),
      ),
    ),
  );
}

function renderPresets() {
  $('preset-table').replaceChildren(
    h(
      'table',
      { class: 'scores' },
      h(
        'thead',
        {},
        h('tr', {}, h('th', { scope: 'col' }, 'Preset'), K.map((i) => h('th', { scope: 'col', title: i.name }, i.short))),
      ),
      h(
        'tbody',
        {},
        model.presets.map((p) => {
          const r = evaluate(model, p.config);
          return h(
            'tr',
            {},
            h('th', { scope: 'row' }, h('a', { href: `./simulator.html?${new URLSearchParams(p.config)}` }, p.label), h('br'), h('span', { class: 'muted small' }, p.inspiredBy)),
            K.map((i) => h('td', { class: 'num' }, r.scores[i.key], underNote(r.raw[i.key]))),
          );
        }),
      ),
    ),
  );
}

// ---------------------------------------------------------------- Course concepts index

function renderConcepts() {
  const index = new Map();
  const add = (concept, anchor, label) => {
    if (!index.has(concept)) index.set(concept, []);
    index.get(concept).push(h('a', { href: `#${anchor}` }, label));
  };
  for (const v of model.variables) for (const o of v.options) for (const c of o.rationale.concepts) add(c, `${v.id}-${o.id}`, `${v.label}: ${o.label}`);
  for (const i of model.interactions) for (const c of i.rationale.concepts) add(c, i.id, i.id);
  const concepts = [...index.keys()].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  $('concepts').replaceChildren(
    h(
      'table',
      {},
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Course concept (Topic)'), h('th', { scope: 'col' }, 'Rules that apply it'))),
      h(
        'tbody',
        {},
        concepts.map((c) => h('tr', {}, h('td', {}, c), h('td', { class: 'small' }, index.get(c).flatMap((a, n) => (n ? ['; ', a] : [a]))))),
      ),
    ),
  );
}

renderExample();
renderScale();
renderIndicators();
renderRules();
renderInteractions();
renderFlags();
renderPresets();
renderConcepts();

// The page is built after load, so honour a #anchor in the address once the rules exist.
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
