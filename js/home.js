// Home page: the group's members (js/team.js), and three live pieces of the real simulator
// (js/model.js through js/engine.js): the hero preview, the decisions, and one indicator traced rule by rule.
import { group, members } from './team.js';
import { model } from './model.js';
import { evaluate } from './engine.js';
import { configToSearch } from './url.js';
import { h, signed, underNote } from './dom.js';
import { references } from './references.js';

const list = document.getElementById('members');
if (list) list.replaceChildren(...members.map((m) => h('li', { text: m.name })));

const groupName = document.getElementById('group-name');
if (groupName) groupName.textContent = `Group ${group.name}`;

// The hero's three facts count the model itself, so they stay true when the model changes.
const counts = { variables: model.variables.length, indicators: model.indicators.length, references: Object.keys(references).length };
for (const el of document.querySelectorAll('[data-count]')) el.textContent = String(counts[el.dataset.count]);

const variable = (id) => model.variables.find((v) => v.id === id);
// Short names for the hero's buttons only; the full option text stays in the model and the simulator.
const SHORT = {
  'consent.optin': 'Opt-in',
  'consent.mandatory': 'Mandatory',
  'coverage.entrances': 'Entrances',
  'coverage.common': 'Common areas',
  'coverage.campus': 'Campus-wide',
  'review.manual': 'Manual',
  'review.semi': 'Semi-auto',
  'review.auto': 'Automated',
};
const shortLabel = (v, o) => SHORT[`${v.id}.${o.id}`] ?? o.label;

/* ---- The hero: three decisions, every indicator, the warnings, all from the real model ---- */
const sim = document.querySelector('[data-hero-sim]');
if (sim) {
  const config = { ...model.defaults };
  const SHOWN = ['consent', 'coverage', 'review'];

  const bars = new Map();
  const rows = model.indicators.map((ind) => {
    const fill = h('span', { class: 'sim-fill' });
    const num = h('span', { class: 'sim-num' });
    bars.set(ind.key, { fill, num });
    return h('li', { class: 'sim-ind' }, h('span', { class: 'sim-name', text: ind.short }), h('span', { class: 'sim-track' }, fill), num);
  });

  const flagLine = h('p', { class: 'sim-flag' });
  const open = h('a', { class: 'sim-open', href: './simulator.html' }, 'Open this setup in the simulator');

  const controls = SHOWN.map((id) => {
    const v = variable(id);
    return h(
      'fieldset',
      { class: 'sim-field' },
      h('legend', { text: v.label }),
      h(
        'div',
        { class: 'seg' },
        v.options.map((o) => {
          const input = h('input', { type: 'radio', name: `hero-${v.id}`, value: o.id, checked: config[v.id] === o.id });
          input.addEventListener('change', () => {
            config[v.id] = o.id;
            render();
          });
          return h('label', {}, input, h('span', { text: shortLabel(v, o) }));
        }),
      ),
    );
  });

  sim.replaceChildren(
    h(
      'div',
      { class: 'sim-bar' },
      h('span', { class: 'sim-title', text: 'Simulator' }),
      h('span', { class: 'sim-tag', text: 'Hypothetical scores' }),
    ),
    h('div', { class: 'sim-body' }, h('div', { class: 'sim-controls' }, controls), h('ol', { class: 'sim-inds', 'aria-live': 'polite' }, rows)),
    h('div', { class: 'sim-foot' }, flagLine, open),
  );

  function render() {
    const { raw, scores, flags } = evaluate(model, config);
    for (const ind of model.indicators) {
      const { fill, num } = bars.get(ind.key);
      const n = scores[ind.key];
      fill.style.setProperty('--score', n);
      fill.dataset.band = n < 40 ? 'low' : n > 60 ? 'high' : 'mid';
      num.replaceChildren(String(n), underNote(raw[ind.key]) ?? '');
    }
    flagLine.replaceChildren(
      flags.length
        ? h('span', {}, h('strong', { text: `${flags.length} warning${flags.length > 1 ? 's' : ''}` }), ` · ${flags[0].title}`)
        : h('span', { text: 'No warnings for this setup' }),
    );
    open.href = `./simulator.html${configToSearch(config, model)}`;
  }
  render();
}

/* ---- The scenario: the decisions round the committee ---- */
const decisions = document.querySelector('[data-decisions]');
if (decisions) {
  decisions.replaceChildren(
    h('p', { class: 'hub' }, h('span', { text: 'The committee' }), h('small', { text: `decides ${model.variables.length} things` })),
    h(
      'ol',
      { class: 'branches' },
      model.variables.map((v) => h('li', {}, h('strong', { text: v.label }), h('span', { text: v.question }))),
    ),
  );
}

/* ---- How to use: one indicator, rule by rule, at the default setup ---- */
const trace = document.querySelector('[data-rule-trace]');
if (trace) {
  const ind = model.indicators[0];
  const { scores, fired } = evaluate(model, model.defaults);
  const lines = fired.filter((r) => r.effects[ind.key]);
  trace.replaceChildren(
    h('p', { class: 'trace-head' }, h('span', { text: `${ind.short}, rule by rule` }), h('span', { class: 'trace-score', text: String(scores[ind.key]) })),
    h(
      'ol',
      { class: 'trace-rows' },
      h('li', { class: 'trace-start' }, h('span', { text: 'Starting point' }), h('span', { class: 'num', text: String(model.baseline) })),
      lines.map((r) =>
        h(
          'li',
          { class: r.effects[ind.key] > 0 ? 'up' : 'down' },
          h('span', { text: r.label }),
          h('span', { class: 'num', text: signed(r.effects[ind.key]) }),
        ),
      ),
    ),
    h('a', { class: 'trace-open', href: './simulator.html' }, 'Trace every indicator in the simulator'),
  );
}

/* ---- The dealt moment: the guiding question, word by word (js/moments/word-highlight/moment.js) ---- */
import('./moments/word-highlight/moment.js').then((m) => {
  for (const root of document.querySelectorAll('[data-moment="word-highlight"]')) m.default(root);
});

/* ---- Who is affected: who gains and who pays at the default setup, as the simulator shows it ---- */
const ledger = document.querySelector('[data-ledger]');
if (ledger) {
  const { scores } = evaluate(model, model.defaults);
  const ranked = [...model.indicators].sort((a, b) => scores[b.key] - scores[a.key]);
  const firstSentence = (t) => t.charAt(0).toUpperCase() + t.slice(1).split(/[:;(]/)[0].trim();
  const col = (cls, title, items) =>
    h(
      'div',
      { class: `ledger-col ${cls}` },
      h('h4', { text: title }),
      items.length
        ? h('ul', {}, items.map((i) => h('li', {}, h('span', {}, h('strong', { text: i.short }), ` · ${firstSentence(i.who)}`), h('span', { class: 'num', text: String(scores[i.key]) }))))
        : h('p', { text: 'No one at this setup.' }),
    );
  ledger.replaceChildren(
    h('p', { class: 'ledger-head' }, h('span', { text: 'Who gains and who pays at the starting setup' }), h('a', { href: './simulator.html', text: 'Change it in the simulator' })),
    col('gains', 'Gains (above 50)', ranked.filter((i) => scores[i.key] > model.baseline)),
    col('pays', 'Pays (below 50)', ranked.filter((i) => scores[i.key] < model.baseline).reverse()),
  );
}

/* ---- Phones: the stakeholder groups fold, the first one open; every group is open without script and on wider screens ---- */
if (matchMedia('(max-width: 639px)').matches) {
  document.querySelectorAll('details.stake-group').forEach((d, i) => {
    if (i > 0) d.open = false;
  });
}
