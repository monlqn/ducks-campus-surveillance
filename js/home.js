// Home page: the group's members (js/team.js), the hero's counts, and three pieces read off the real model
// (js/model.js through js/engine.js): the hero's meter at the Balanced setup, the committee's decisions, and
// one indicator traced rule by rule. Nothing here can be changed; every piece links into the simulator.
import { group, members } from './team.js';
import { model } from './model.js';
import { evaluate } from './engine.js';
import { h, signed } from './dom.js';
import { icon } from './icons.js';
import { references } from './references.js';

const IND_ICON = { EQ: 'scale', GV: 'landmark', FO: 'wallet', CE: 'leaf', PR: 'lock', SA: 'eye-off', CS: 'shield', EF: 'target' };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const list = document.getElementById('members');
if (list) list.replaceChildren(...members.map((m) => h('li', { text: m.name })));

const groupName = document.getElementById('group-name');
if (groupName) groupName.textContent = group.name;

// The hero's three facts count the model itself, so they stay true when the model changes.
const counts = { variables: model.variables.length, indicators: model.indicators.length, references: Object.keys(references).length };
for (const el of document.querySelectorAll('[data-count]')) el.textContent = String(counts[el.dataset.count]);

const balanced = model.presets.find((p) => p.id === 'balanced') ?? { label: 'Balanced', config: model.defaults };
const { scores, fired } = evaluate(model, balanced.config);
const base = model.baseline;

/* ---- The hero: the simulator's meter at the Balanced setup ----
   The same bar the simulator draws: a neutral level from 0, the gain past the 50 line in green, the loss short
   of it in orange-red, each a clip-path on one track. The bars start at 50 and grow to their scores once. */
const rows = document.querySelector('[data-hero-meter] .hp-rows');
if (rows) {
  const clamp = (n) => Math.max(0, Math.min(100, n));
  rows.replaceChildren(
    ...model.indicators.map((ind, i) => {
      const s = scores[ind.key];
      const d = s - base;
      const level = h('span', { class: 'hp-level' });
      const gain = h('span', { class: 'hp-gain' });
      const loss = h('span', { class: 'hp-loss' });
      const final = () => {
        level.style.clipPath = `inset(0 ${100 - Math.min(clamp(s), base)}% 0 0 round 4px 0 0 4px)`;
        gain.style.clipPath = d > 0 ? `inset(0 ${100 - clamp(s)}% 0 ${base}% round 0 4px 4px 0)` : `inset(0 ${100 - base}% 0 ${base}%)`;
        loss.style.clipPath = d < 0 ? `inset(0 ${100 - base}% 0 calc(${clamp(s)}% + 2px))` : `inset(0 ${100 - base}% 0 ${base}%)`;
      };
      level.style.clipPath = `inset(0 ${100 - base}% 0 0 round 4px 0 0 4px)`;
      gain.style.clipPath = loss.style.clipPath = `inset(0 ${100 - base}% 0 ${base}%)`;
      const grow = () => setTimeout(final, 260 + i * 45);
      if (reduced) final();
      else requestAnimationFrame(() => requestAnimationFrame(grow));
      const word = d > 0 ? `${d} above 50` : d < 0 ? `${-d} below 50` : 'at 50';
      return h(
        'li',
        { class: 'hp-row', 'aria-label': `${ind.short}: ${s}, ${word}` },
        h('span', { class: 'hp-rowicon', 'aria-hidden': 'true' }, icon(IND_ICON[ind.key])),
        h('span', { class: 'hp-rowname', 'aria-hidden': 'true', title: ind.name, text: ind.short }),
        h('span', { class: 'hp-track', 'aria-hidden': 'true' }, level, gain, loss, h('span', { class: 'hp-base' })),
        h('span', { class: 'hp-val num', 'aria-hidden': 'true', text: String(s) }),
        h('span', { class: `hp-delta num ${d > 0 ? 'up' : d < 0 ? 'down' : ''}`, 'aria-hidden': 'true', text: d ? signed(d) : '0' }),
      );
    }),
  );
  const title = document.getElementById('meter-title');
  if (title) title.textContent = `${balanced.label} setup`;
}

/* ---- The scenario: the committee's decisions ---- */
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

/* ---- How to use: one indicator, rule by rule, at the Balanced setup ---- */
const trace = document.querySelector('[data-rule-trace]');
if (trace) {
  const ind = model.indicators[0];
  const lines = fired.filter((r) => r.effects[ind.key]);
  trace.replaceChildren(
    h('p', { class: 'trace-head' }, h('span', { text: `${ind.short}, rule by rule` }), h('span', { class: 'trace-score', text: String(scores[ind.key]) })),
    h(
      'ol',
      { class: 'trace-rows' },
      h('li', { class: 'trace-start' }, h('span', { text: 'Starting point' }), h('span', { class: 'num', text: String(base) })),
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

/* ---- Phones: the people groups fold, the first one open; without script, and on wider screens, all are open ---- */
if (matchMedia('(max-width: 40rem)').matches) {
  document.querySelectorAll('details.hp-group').forEach((d, i) => {
    if (i > 0) d.open = false;
  });
}

/* ---- Icons named in the markup ---- */
for (const el of document.querySelectorAll('[data-icon]')) el.replaceChildren(icon(el.dataset.icon));

/* ---- The dealt moment: the guiding question, word by word (js/moments/word-highlight/moment.js) ---- */
import('./moments/word-highlight/moment.js').then((m) => {
  for (const root of document.querySelectorAll('[data-moment="word-highlight"]')) m.default(root);
});

/* ---- Scroll and arrival in the other areas: lines that draw, groups that arrive, counts (js/home-scroll.js) ---- */
import('./home-scroll.js').then((m) => m.default());

/* ---- The opening: the walk to the gate, the first decision, and the reset that only works once (js/home-walk.js) ---- */
import('./home-walk.js').then((m) => m.default());
