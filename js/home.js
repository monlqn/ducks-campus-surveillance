// Home page: the group's members (js/team.js), the hero's counts, and two pieces read off the real model
// (js/model.js through js/engine.js): the decisions, and one indicator traced rule by rule.
import { group, members } from './team.js';
import { model } from './model.js';
import { evaluate } from './engine.js';
import { h, signed } from './dom.js';
import { references } from './references.js';

const list = document.getElementById('members');
if (list) list.replaceChildren(...members.map((m) => h('li', { text: m.name })));

const groupName = document.getElementById('group-name');
if (groupName) groupName.textContent = `Group ${group.name}`;

// The hero's three facts count the model itself, so they stay true when the model changes.
const counts = { variables: model.variables.length, indicators: model.indicators.length, references: Object.keys(references).length };
for (const el of document.querySelectorAll('[data-count]')) el.textContent = String(counts[el.dataset.count]);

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
