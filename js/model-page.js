// How the Model Works. Every rule, number and label on this page is generated from js/model.js, so the page
// cannot drift from what the simulator calculates. It draws in the simulator's own language: the centre-out
// bars with the dark 50 line, green for what a choice adds, orange-red for what it takes, the warning rows.
import { allConfigs, evaluate } from './engine.js';
import { SCALE, model } from './model.js';
import { citeLinks, h, signed, underNote } from './dom.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id);
const K = model.indicators;
const V = model.variables;
const B = model.baseline;
const variable = (vid) => V.find((v) => v.id === vid);
const option = (vid, oid) => variable(vid).options.find((o) => o.id === oid);
const conditionText = (when) =>
  Object.entries(when)
    .map(([vid, oids]) => `${variable(vid).label} is “${oids.map((o) => option(vid, o).label).join('” or “')}”`)
    .join(' and ');

// Presentation only, as on the simulator: which Lucide icon stands for each decision and indicator.
const VAR_ICON = { consent: 'hand', coverage: 'cctv', retention: 'hourglass', review: 'scan-eye', storage: 'server' };
const IND_ICON = { EQ: 'scale', GV: 'landmark', FO: 'wallet', CE: 'leaf', PR: 'lock', SA: 'eye-off', CS: 'shield', EF: 'target' };

/** Strength of an effect on the four-step scale: the sign picks harm or relief, the step its depth. */
const tone = (n) => (n === 0 ? 'zero' : `${n > 0 ? 'up' : 'down'}${Math.abs(n) / 5}`);
/** A score's band, as on the simulator's tiles: low, middle, high. */
const band = (n) => (n < 40 ? 'low' : n < 60 ? 'mid' : 'high');
/** A true minus sign for a total. */
const num = (n) => (n < 0 ? `−${-n}` : String(n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
/** Two columns side by side (the figure beside its steps, the reasoning beside its table). */
const sideBySide = matchMedia('(min-width: 60.01rem)');
const besideRules = matchMedia('(min-width: 75.01rem)');

const SVG = 'http://www.w3.org/2000/svg';
function s(tag, attrs = {}, ...children) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) el.setAttribute(k, String(v));
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

/** The effects of an option or a branch as the site's chips: "Privacy +15", green or orange-red. */
function chips(effects) {
  return h(
    'span',
    { class: 'chips' },
    K.filter((i) => effects[i.key]).map((i) => h('span', { class: `chip ${effects[i.key] > 0 ? 'up' : 'down'}` }, `${i.short} ${signed(effects[i.key])}`)),
  );
}

// ---------------------------------------------------------------- The setup the whole page follows

const ALL = allConfigs(model).map((config) => ({ config, scores: evaluate(model, config).scores }));
const sameConfig = (a, b) => V.every((v) => a[v.id] === b[v.id]);
const presetOf = (config) => model.presets.find((p) => sameConfig(p.config, config));

const build = { config: { ...model.defaults }, follow: K[0].key };
const listeners = [];
const onBuild = (fn) => listeners.push(fn);
function setBuild(patch) {
  Object.assign(build, patch);
  const res = evaluate(model, build.config);
  for (const fn of listeners) fn(res);
}

/** One indicator's score as steps: the start, the five options, every interaction that fires, the total. */
function stepsFor(config, key, res = evaluate(model, config)) {
  const steps = [{ key: 'start', label: 'Starting point', n: B, kind: 'start' }];
  let run = B;
  for (const v of V) {
    const o = option(v.id, config[v.id]);
    const n = o.effects[key] ?? 0;
    steps.push({ key: v.id, label: o.label, full: `${v.label}: ${o.label}`, href: `#${v.id}-${o.id}`, from: run, to: run + n, n, kind: 'option', icon: VAR_ICON[v.id] });
    run += n;
  }
  for (const f of res.fired.filter((x) => x.kind === 'interaction' && x.effects[key])) {
    const n = f.effects[key];
    steps.push({ key: f.id, label: `${f.id}: ${f.label}`, href: `#${f.id}`, from: run, to: run + n, n, kind: 'pair', icon: 'zap' });
    run += n;
  }
  steps.push({ key: 'total', label: 'Score', kind: 'total', raw: run, score: res.scores[key] });
  return steps;
}

/**
 * A waterfall in the simulator's bars: each step a segment on the 0 to 100 track from where the score
 * was to where it went, green for a gain and orange-red for a loss, the dark line at 50. When the running
 * total leaves the scale the track stretches to show it, with the 0 to 100 part marked.
 */
function waterfall(box) {
  const rows = h('ol', { class: 'wf' });
  box.replaceChildren(rows);
  const byKey = new Map();
  return (steps, upto = Infinity) => {
    const total = steps.at(-1);
    const moves = steps.filter((x) => x.kind === 'option' || x.kind === 'pair').flatMap((x) => [x.from, x.to]);
    const lo = Math.min(0, total.raw, ...moves);
    const hi = Math.max(100, total.raw, ...moves);
    const x = (v) => ((v - lo) / (hi - lo)) * 100;
    rows.style.setProperty('--zero', `${x(0)}%`);
    rows.style.setProperty('--hundred', `${x(100)}%`);
    rows.style.setProperty('--base', `${x(B)}%`);
    rows.classList.toggle('off-scale', lo < 0 || hi > 100);
    const live = new Set();
    rows.replaceChildren(
      ...steps.map((st, n) => {
        live.add(st.key);
        let row = byKey.get(st.key);
        if (!row) {
          row = h('li', {}, h('span', { class: 'wf-icon' }), h('span', { class: 'wf-l' }), h('span', { class: 'wf-t' }, h('span', { class: 'wf-bar' }), h('span', { class: 'wf-base' })), h('b', { class: 'wf-v' }));
          byKey.set(st.key, row);
        }
        const [ic, label, track, value] = row.children;
        ic.replaceChildren(st.icon ? icon(st.icon) : '');
        label.replaceChildren(st.href ? h('a', { href: st.href, title: st.full ?? st.label, 'aria-label': st.full ?? st.label }, st.label) : st.label);
        const bar = track.firstChild;
        const [a, b] =
          st.kind === 'start' ? [0, st.n] : st.kind === 'total' ? [0, Math.max(0, Math.min(100, st.raw))] : [Math.min(st.from, st.to), Math.max(st.from, st.to)];
        bar.style.left = `${x(a)}%`;
        bar.style.width = `${Math.max(st.n === 0 && st.kind === 'option' ? 0 : 0.8, x(b) - x(a))}%`;
        if (st.kind === 'option' && !st.n) bar.style.left = `${x(st.from)}%`;
        const moved = st.kind === 'option' || st.kind === 'pair';
        row.className = `wf-row is-${st.kind} ${!moved ? '' : st.n > 0 ? 'up' : st.n < 0 ? 'down' : 'none'} ${st.kind === 'total' ? band(st.score) : ''}${n > upto ? ' is-later' : ''}`;
        if (st.kind === 'total') track.style.setProperty('--raw', `${x(st.raw)}%`);
        track.classList.toggle('has-raw', st.kind === 'total' && (st.raw < 0 || st.raw > 100));
        value.replaceChildren(
          ...[st.kind === 'start' ? String(st.n) : st.kind === 'total' ? String(st.score) : st.n ? signed(st.n) : '0', st.kind === 'total' ? underNote(st.raw) : null].filter(Boolean),
        );
        return row;
      }),
    );
    for (const k of [...byKey.keys()]) if (!live.has(k)) byKey.delete(k);
  };
}

const sumLine = (steps) => {
  const t = steps.at(-1);
  const parts = steps.filter((st) => (st.kind === 'option' || st.kind === 'pair') && st.n);
  return `${B} ${parts.map((st) => signed(st.n).replace(/^([+−])/, '$1 ')).join(' ')} = ${num(t.raw)}`;
};

// ---------------------------------------------------------------- Build a score: the five decisions and one indicator

function renderApp() {
  const side = $('app-inds');
  const radios = K.map((i) => {
    const b = h('button', { type: 'button', class: 'mp-ind', role: 'radio', 'aria-checked': 'false', 'data-key': i.key, title: i.name }, icon(IND_ICON[i.key]), h('span', {}, i.short));
    b.addEventListener('click', () => setBuild({ follow: i.key }));
    return b;
  });
  side.replaceChildren(...radios);
  // Arrow keys move between the indicators, as in any radio group.
  side.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (K.findIndex((i) => i.key === build.follow) + d + K.length) % K.length;
    setBuild({ follow: K[n].key });
    radios[n].focus();
  });

  const rows = $('app-rows');
  rows.replaceChildren(
    ...V.map((v) => {
      const sel = h('select', { id: `app-${v.id}` }, v.options.map((o) => h('option', { value: o.id }, o.label)));
      sel.addEventListener('change', () => setBuild({ config: { ...build.config, [v.id]: sel.value } }));
      return h(
        'li',
        { class: 'mp-choice', 'data-var': v.id },
        h('span', { class: 'mp-choice-icon' }, icon(VAR_ICON[v.id])),
        h('label', { for: `app-${v.id}` }, v.label),
        h('span', { class: 'mp-select' }, sel),
        h('span', { class: 'mp-fx' }),
      );
    }),
  );

  const fall = $('app-fall');
  const name = h('p', { class: 'mp-fall-name' });
  const score = h('p', { class: 'mp-fall-score' });
  const wfBox = h('div');
  const sum = h('p', { class: 'mp-sum' });
  fall.replaceChildren(h('div', { class: 'mp-fall-head' }, name, score), wfBox, sum);
  const draw = waterfall(wfBox);

  onBuild((res) => {
    const ind = K.find((i) => i.key === build.follow);
    for (const b of radios) {
      const on = b.dataset.key === ind.key;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    for (const li of rows.children) {
      const v = variable(li.dataset.var);
      li.querySelector('select').value = build.config[v.id];
      const n = option(v.id, build.config[v.id]).effects[ind.key] ?? 0;
      const fx = li.querySelector('.mp-fx');
      fx.textContent = n ? signed(n) : '0';
      fx.className = `mp-fx ${n > 0 ? 'up' : n < 0 ? 'down' : 'zero'}`;
      fx.title = `${ind.name}: ${n ? signed(n) : 'no change'}`;
    }
    const p = presetOf(build.config);
    $('app-preset').textContent = p ? `· ${p.label}` : '· your own';
    const steps = stepsFor(build.config, ind.key, res);
    draw(steps);
    name.replaceChildren(icon(IND_ICON[ind.key]), ind.name);
    score.className = `mp-fall-score ${band(res.scores[ind.key])}`;
    score.replaceChildren(...[String(res.scores[ind.key]), underNote(res.raw[ind.key])].filter(Boolean));
    sum.textContent = sumLine(steps);
  });
}

// ---------------------------------------------------------------- How a score is calculated: one figure, four steps

function renderCalc() {
  const fig = $('calc-fig');
  const label = h('p', { class: 'mp-calc-k' });
  const box = h('div');
  const foot = h('p', { class: 'mp-calc-foot' });
  fig.replaceChildren(label, box, foot);
  const draw = waterfall(box);
  const items = [...document.querySelectorAll('#calc .mp-step')];
  let at = 0;
  // Which rows each step shows: the start; the five options; every interaction; the capped total.
  const upto = (steps, n) => [0, 5, steps.length - 2, steps.length - 1][n];
  const paint = (res = evaluate(model, build.config)) => {
    const ind = K.find((i) => i.key === build.follow);
    const steps = stepsFor(build.config, ind.key, res);
    const fired = steps.filter((st) => st.kind === 'pair').length;
    const t = steps.at(-1);
    const whole = !sideBySide.matches;
    const step = whole ? 3 : at;
    draw(steps, upto(steps, step));
    label.replaceChildren(
      ...[
        whole ? null : h('span', { class: 'mp-calc-step' }, `Step ${at + 1} of 4`),
        h('span', { class: 'mp-calc-ind' }, ind.name),
        h('span', { class: 'mp-calc-set' }, presetOf(build.config)?.label ?? 'your setup'),
      ].filter(Boolean),
    );
    foot.textContent = whole ? `${sumLine(steps)}. ${t.raw === t.score ? `${t.score} is inside 0 to 100, so it stands.` : `Shown as ${t.score}, with the true total beside it.`}` : [
      `Every indicator starts at ${B}.`,
      `The five options move it to ${num(steps[5].to)}.`,
      fired ? `${fired} interaction${fired === 1 ? '' : 's'} fire${fired === 1 ? 's' : ''}: ${num(t.raw)}.` : `No interaction moves ${ind.short} in this setup, so it stays at ${num(t.raw)}.`,
      t.raw === t.score ? `${t.score} is inside 0 to 100, so it stands.` : `${num(t.raw)} is shown as ${t.score}, with the true total beside it.`,
    ][at];
    items.forEach((li, n) => li.classList.toggle('is-on', !whole && n === at));
  };
  const go = (n) => {
    if (n === at) return;
    at = n;
    paint();
  };
  // The step nearest the middle of the screen is the one the figure shows; a click on a step shows it too.
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) go(items.indexOf(e.target));
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  items.forEach((li, n) => {
    io.observe(li);
    li.addEventListener('click', () => go(n));
  });
  onBuild(paint);
  sideBySide.addEventListener('change', () => paint());
}

// ---------------------------------------------------------------- Indicators: each one over all 108 setups

function renderIndicators() {
  const cards = K.map((i) => {
    const counts = new Map();
    for (const c of ALL) counts.set(c.scores[i.key], (counts.get(c.scores[i.key]) ?? 0) + 1);
    const W = 260, H0 = 84, max = Math.max(...counts.values());
    const bw = W / 21;
    const bars = [...counts].map(([v, n]) =>
      s('rect', { x: (v / 5) * bw + 1, y: H0 - (n / max) * (H0 - 4), width: bw - 2, height: (n / max) * (H0 - 4), rx: 2, 'data-v': v, class: `hist-b ${band(v)}` }),
    );
    const svg = s(
      'svg',
      { viewBox: `-8 0 ${W + 16} ${H0 + 18}`, class: 'hist', role: 'img', 'aria-label': `${i.name}: scores of all ${ALL.length} setups, from ${Math.min(...counts.keys())} to ${Math.max(...counts.keys())}` },
      s('line', { x1: W / 2 + bw / 2, x2: W / 2 + bw / 2, y1: 0, y2: H0, class: 'hist-base' }),
      bars,
      s('text', { x: bw / 2, y: H0 + 15, 'text-anchor': 'middle' }, '0'),
      s('text', { x: W / 2 + bw / 2, y: H0 + 15, 'text-anchor': 'middle' }, '50'),
      s('text', { x: W - bw / 2 + 1, y: H0 + 15, 'text-anchor': 'middle' }, '100'),
    );
    const you = h('p', { class: 'mp-ind-you' });
    const card = h(
      'article',
      { class: 'mp-ind-card' },
      // the same pill as the Build a score tab, so the short name used further down is tied to this card; the code heads the rules table
      h('div', { class: 'mp-ind-top' }, h('span', { class: 'mp-ind-name' }, icon(IND_ICON[i.key]), h('span', {}, i.short), h('abbr', { class: 'mp-ind-code', title: `${i.key} in the rules table` }, i.key)), h('p', { class: 'mp-area' }, i.area)),
      h('h3', {}, i.name),
      h('p', { class: 'mp-measures' }, i.measures),
      h('div', { class: 'mp-hist' }, svg, you),
    );
    return { i, card, bars, you };
  });
  $('ind-cards').replaceChildren(...cards.map((c) => c.card));
  onBuild((res) => {
    for (const c of cards) {
      const v = res.scores[c.i.key];
      for (const b of c.bars) b.classList.toggle('is-you', Number(b.dataset.v) === v);
      c.you.replaceChildren('Your setup ', h('b', { class: band(v) }, String(v)), ` · as do ${ALL.filter((x) => x.scores[c.i.key] === v).length} of ${ALL.length}`);
    }
  });
}

// ---------------------------------------------------------------- Weights: the four sizes, and how often each is used

function renderScale() {
  const used = new Map(SCALE.map((x) => [x.size, 0]));
  const count = (fx) => Object.values(fx).forEach((n) => used.set(Math.abs(n), used.get(Math.abs(n)) + 1));
  for (const v of V) for (const o of v.options) count(o.effects);
  for (const i of model.interactions) for (const b of i.branches) count(b.effects);
  const most = Math.max(...used.values());
  $('scale').replaceChildren(
    ...SCALE.map((x) =>
      h(
        'div',
        { class: 'mp-size' },
        h('p', { class: 'mp-size-n' }, h('span', { class: 'chip up' }, `+${x.size}`), h('span', { class: 'chip down' }, `−${x.size}`)),
        h('div', {}, h('p', { class: 'mp-size-name' }, x.name), h('p', { class: 'mp-size-text' }, x.meaning)),
        h('p', { class: 'mp-size-use' }, h('span', { class: 'mp-use-bar' }, h('i', { style: `width: ${(used.get(x.size) / most) * 100}%` })), `${used.get(x.size)} effects`),
      ),
    ),
  );
  const nOptions = V.reduce((a, v) => a + v.options.length, 0);
  $('figures').replaceChildren(
    ...[
      [ALL.length, 'possible setups, every one scored'],
      [nOptions, `options across ${V.length} decisions`],
      [model.interactions.length, 'interactions between pairs of decisions'],
      [K.length, 'indicators, never added into one total'],
    ].map(([n, t]) => h('div', {}, h('dt', {}, t), h('dd', { class: 'num' }, String(n)))),
  );
}

// ---------------------------------------------------------------- Decision rules: the table and the reasoning beside it

function why(r, { label, kicker, kickerIcon, detail, effects, fires }) {
  return [
    h('p', { class: 'mp-kicker' }, kickerIcon ? icon(kickerIcon) : null, kicker),
    h('h3', { class: 'mp-why-title' }, label),
    detail ? h('p', { class: 'mp-why-detail' }, detail) : null,
    effects ? chips(effects) : null,
    fires ? h('ul', { class: 'mp-branches' }, fires) : null,
    h('h4', {}, 'Because'),
    h('p', {}, r.why),
    h('p', { class: 'cites-line small' }, citeLinks(r.evidence)),
    h(
      'dl',
      { class: 'mp-record' },
      h('div', {}, h('dt', {}, 'How the weight was set'), h('dd', {}, r.weight)),
      h('div', {}, h('dt', {}, 'Assumptions'), h('dd', {}, r.assumptions)),
      h('div', {}, h('dt', {}, 'Limitations'), h('dd', {}, r.limitations)),
      h('div', {}, h('dt', {}, 'Course concepts'), h('dd', {}, r.concepts.join(' · '))),
    ),
  ].filter(Boolean);
}

function renderKey() {
  $('mx-key').replaceChildren(
    h('span', { class: 'mp-key-t' }, 'Size of effect'),
    ...[...SCALE].reverse().map((x) => h('span', { class: `cell down${x.size / 5}` }, `−${x.size}`)),
    ...SCALE.map((x) => h('span', { class: `cell up${x.size / 5}` }, `+${x.size}`)),
    h('span', { class: 'mp-key-t mp-key-you' }, h('span', { class: 'mx-dot is-on', 'aria-hidden': 'true' }), 'In your setup'),
  );
}

let selectRule = () => {};
function renderRules() {
  const table = $('rules-table');
  const pane = $('rules-why');
  const rowsById = new Map();
  const select = (id) => {
    const [vid, oid] = id.split(/-(.+)/);
    const v = variable(vid), o = option(vid, oid);
    for (const [rid, r] of rowsById) r.setAttribute('aria-pressed', String(rid === id));
    pane.replaceChildren(...why(o.rationale, { label: o.label, kicker: v.label, kickerIcon: VAR_ICON[v.id], detail: o.detail, effects: o.effects }));
  };
  selectRule = select;
  table.replaceChildren(
    h('div', { class: 'mx-head', role: 'row' }, h('span', { role: 'columnheader', class: 'mx-name' }, 'Option'), K.map((i) => h('span', { role: 'columnheader', class: 'mx-col', title: i.name }, icon(IND_ICON[i.key]), h('span', {}, i.key)))),
    ...V.map((v) =>
      h(
        'div',
        { role: 'rowgroup', class: 'mx-group' },
        h('p', { class: 'mx-var', role: 'row' }, h('span', { role: 'rowheader' }, icon(VAR_ICON[v.id]), v.label)),
        v.options.map((o) => {
          const id = `${v.id}-${o.id}`;
          const row = h(
            'button',
            { type: 'button', class: 'mx-row', role: 'row', id, 'aria-pressed': 'false' },
            h('span', { role: 'rowheader', class: 'mx-name' }, h('span', { class: 'mx-dot', title: 'In your setup' }), o.label),
            K.map((i) => {
              const n = o.effects[i.key] ?? 0;
              return h('span', { role: 'cell', class: `cell ${tone(n)}`, 'aria-label': `${i.short} ${n ? signed(n) : 'no change'}` }, n ? signed(n) : '·');
            }),
          );
          row.addEventListener('click', () => {
            select(id);
            if (!besideRules.matches) pane.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
          });
          rowsById.set(id, row);
          return row;
        }),
      ),
    ),
  );
  onBuild(() => {
    for (const v of V) for (const o of v.options) rowsById.get(`${v.id}-${o.id}`).querySelector('.mx-dot').classList.toggle('is-on', build.config[v.id] === o.id);
  });
  select(`${V[0].id}-${model.defaults[V[0].id]}`);
}

// ---------------------------------------------------------------- Interactions: tabs, each with its pair drawn on the lake

let selectPair = () => {};
function renderInteractions() {
  const tabs = $('pair-tabs'), panels = $('pair-panels'), frame = $('pair-frame');
  const W = 560, H0 = 400, cx = W / 2, cy = H0 / 2 + 6, R = 140;
  const pos = new Map(
    V.map((v, n) => {
      const t = -Math.PI / 2 + (n * 2 * Math.PI) / V.length;
      return [v.id, { x: cx + R * 1.38 * Math.cos(t), y: cy + R * Math.sin(t) }];
    }),
  );
  const items = model.interactions.map((i, n) => {
    const tab = h('button', { type: 'button', role: 'tab', id: `tab-${i.id}`, 'aria-controls': `panel-${i.id}`, 'aria-selected': n ? 'false' : 'true', tabindex: n ? '-1' : '0' }, icon('zap'), i.id, h('span', { class: 'mp-fired-dot', title: 'Fires in your setup' }));
    const branches = i.branches.map((b) => h('li', { 'data-branch': b.label }, h('span', { class: 'mp-when' }, b.label), chips(b.effects), h('span', { class: 'mp-fires' }, icon('check'), 'Fires in your setup')));
    const panel = h(
      'div',
      { role: 'tabpanel', id: `panel-${i.id}`, 'aria-labelledby': `tab-${i.id}`, class: 'mp-pair', hidden: n ? '' : null },
      h('span', { class: 'mp-anchor', id: i.id }),
      ...why(i.rationale, { label: i.title, kicker: `${i.pair.map((p) => variable(p).label).join(' × ')} · branches are checked in order; at most one fires`, kickerIcon: 'zap', fires: branches }),
    );
    panels.append(panel);
    const edges = model.interactions.map((j) => {
      const [a, b] = j.pair.map((id) => pos.get(id));
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      return s('g', { class: `net-e${j === i ? ' is-this' : ''}`, 'data-id': j.id }, s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y }), s('rect', { x: mx - 18, y: my - 13, width: 36, height: 26, rx: 13 }), s('text', { x: mx, y: my + 5, 'text-anchor': 'middle' }, j.id));
    });
    const nodes = V.map((v) => {
      const p = pos.get(v.id);
      const on = i.pair.includes(v.id);
      return s('g', { class: `net-n${on ? ' is-this' : ''}` }, s('circle', { cx: p.x, cy: p.y, r: on ? 10 : 6 }), s('text', { x: p.x, y: p.y > cy ? p.y + 30 : p.y - 20, 'text-anchor': 'middle' }, v.label));
    });
    const screen = s('svg', { viewBox: `0 0 ${W} ${H0}`, role: 'img', class: 'mp-net', 'aria-label': `${i.id} joins ${i.pair.map((p) => variable(p).label).join(' and ')}` }, edges, nodes);
    return { i, tab, panel, screen, edges };
  });
  tabs.replaceChildren(...items.map((x) => x.tab));
  const show = (n, { focus = false } = {}) => {
    items.forEach((x, k) => {
      const on = k === n;
      x.tab.setAttribute('aria-selected', String(on));
      x.tab.tabIndex = on ? 0 : -1;
      x.panel.hidden = !on;
    });
    frame.replaceChildren(items[n].screen);
    if (focus) items[n].tab.focus();
  };
  items.forEach((x, n) => {
    x.tab.addEventListener('click', () => show(n));
    x.tab.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) show((n + d + items.length) % items.length, { focus: true });
      if (e.key === 'Home') show(0, { focus: true });
      if (e.key === 'End') show(items.length - 1, { focus: true });
    });
  });
  show(0);
  selectPair = (id) => show(items.findIndex((x) => x.i.id === id));
  onBuild((res) => {
    const fired = new Map(res.fired.filter((f) => f.kind === 'interaction').map((f) => [f.id, f.label]));
    for (const x of items) {
      x.tab.classList.toggle('is-fired', fired.has(x.i.id));
      for (const li of x.panel.querySelectorAll('[data-branch]')) li.classList.toggle('is-fired', fired.get(x.i.id) === li.dataset.branch);
      for (const e of x.edges) e.classList.toggle('is-fired', fired.has(e.dataset.id));
    }
  });
}

// ---------------------------------------------------------------- No configuration wins: all 108 setups as lines

function renderParallel() {
  const box = $('pc');
  const figure = h('div', { class: 'pa-fig' });
  const tip = h('div', { class: 'pa-tip', hidden: true });
  const facts = h('p', { class: 'pa-facts' });
  const draw = { mark() {}, mine() {} };
  const pills = model.presets.map((p) => {
    const btn = h('button', { type: 'button', class: 'mp-pill', 'aria-pressed': 'false' }, p.label);
    const on = () => draw.mark(p.config);
    btn.addEventListener('pointerenter', on);
    btn.addEventListener('focus', on);
    btn.addEventListener('pointerleave', () => draw.mark(null));
    btn.addEventListener('blur', () => draw.mark(null));
    btn.addEventListener('click', () => setBuild({ config: { ...p.config } }));
    return { p, btn };
  });
  $('pc-presets').replaceChildren(...pills.map((x) => x.btn));
  box.replaceChildren(figure, tip, facts);
  let hot = null;
  const describe = (config) => V.map((v) => option(v.id, config[v.id]).label);
  const paint = () => {
    const W = Math.max(300, figure.clientWidth), H0 = Math.max(260, Math.min(420, figure.clientHeight || 400));
    const pad = { t: 34, r: 14, b: 12, l: 34 };
    const step = (W - pad.l - pad.r) / (K.length - 1);
    const X = (n) => pad.l + n * step, Y = (v) => pad.t + ((100 - v) / 100) * (H0 - pad.t - pad.b);
    const path = (sc) => K.map((i, n) => `${n ? 'L' : 'M'}${X(n).toFixed(1)},${Y(sc[i.key]).toFixed(1)}`).join('');
    const short = step < 96;
    const mine = s('path', { class: 'pa-mine' }), marked = s('path', { class: 'pa-mark' }), hover = s('path', { class: 'pa-hot' });
    const svg = s(
      'svg',
      { viewBox: `0 0 ${W} ${H0}`, width: W, height: H0, role: 'img', 'aria-label': `All ${ALL.length} setups across the eight indicators. No line is highest on every axis.` },
      [0, 50, 100].map((v) => s('g', { class: `pa-g${v === 50 ? ' base' : ''}` }, s('line', { x1: pad.l, x2: W - pad.r, y1: Y(v), y2: Y(v) }), s('text', { x: pad.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }, v))),
      K.map((i, n) => s('g', { class: 'pa-ax' }, s('line', { x1: X(n), x2: X(n), y1: pad.t, y2: H0 - pad.b }), s('text', { x: X(n), y: pad.t - 14, 'text-anchor': n === 0 ? 'start' : n === K.length - 1 ? 'end' : 'middle' }, short ? i.key : i.short))),
      s('g', { class: 'pa-all' }, ALL.map((c) => s('path', { d: path(c.scores), class: 'pa-l' }))),
      marked,
      mine,
      hover,
    );
    figure.replaceChildren(svg);
    draw.mine = () => mine.setAttribute('d', path(evaluate(model, build.config).scores));
    draw.mine();
    draw.mark = (config) => {
      marked.setAttribute('d', config ? path(evaluate(model, config).scores) : '');
      figure.classList.toggle('is-marking', !!config);
    };
    const nearest = (px, py) => {
      const n = Math.max(0, Math.min(K.length - 2, Math.floor((px - pad.l) / step)));
      const t = Math.max(0, Math.min(1, (px - X(n)) / step));
      let best = null, d = Infinity;
      for (const c of ALL) {
        const e = Math.abs(Y(c.scores[K[n].key]) * (1 - t) + Y(c.scores[K[n + 1].key]) * t - py);
        if (e < d) (d = e), (best = c);
      }
      return d < 14 ? best : null;
    };
    const place = (ev) => {
      const r = svg.getBoundingClientRect();
      const c = nearest(((ev.clientX - r.left) / r.width) * W, ((ev.clientY - r.top) / r.height) * H0);
      hot = c;
      hover.setAttribute('d', c ? path(c.scores) : '');
      figure.classList.toggle('is-hot', !!c);
      tip.hidden = !c;
      if (!c) return;
      tip.replaceChildren(
        h('ul', {}, describe(c.config).map((t, n) => h('li', {}, h('b', {}, `${V[n].label} `), t))),
        h('p', {}, sameConfig(c.config, build.config) ? 'This is your setup.' : 'Click to make this your setup.'),
      );
      const fr = box.getBoundingClientRect();
      tip.style.left = `${Math.min(fr.width - tip.offsetWidth - 4, Math.max(4, ev.clientX - fr.left + 14))}px`;
      tip.style.top = `${ev.clientY - fr.top + 16}px`;
    };
    svg.addEventListener('pointermove', place);
    svg.addEventListener('pointerleave', () => {
      hot = null;
      hover.setAttribute('d', '');
      figure.classList.remove('is-hot');
      tip.hidden = true;
    });
    svg.addEventListener('click', () => hot && setBuild({ config: { ...hot.config } }));
  };
  paint();
  let w = figure.clientWidth;
  new ResizeObserver(() => {
    if (Math.abs(figure.clientWidth - w) < 2) return;
    w = figure.clientWidth;
    paint();
  }).observe(figure);

  onBuild((res) => {
    draw.mine();
    for (const x of pills) x.btn.setAttribute('aria-pressed', String(sameConfig(x.p.config, build.config)));
    const top = K.filter((i) => res.scores[i.key] === Math.max(...ALL.map((c) => c.scores[i.key])));
    const better = ALL.filter((c) => !sameConfig(c.config, build.config) && K.every((i) => c.scores[i.key] >= res.scores[i.key]) && K.some((i) => c.scores[i.key] > res.scores[i.key])).length;
    facts.replaceChildren(
      h('span', { class: 'pa-swatch', 'aria-hidden': 'true' }),
      h('b', {}, 'Your setup'),
      top.length ? ` is the highest of all ${ALL.length} on ${top.length} of 8 indicators (${top.map((i) => i.short).join(', ')}). ` : ` is not the highest of all ${ALL.length} on any indicator. `,
      better ? `${better} other setup${better === 1 ? '' : 's'} score at least as well on all eight.` : 'No other setup scores at least as well on all eight.',
    );
  });
}

// ---------------------------------------------------------------- Presets, warnings, concepts

function renderPresets() {
  $('preset-table').replaceChildren(
    h(
      'div',
      { class: 'pt', role: 'table', 'aria-label': 'The five presets scored on the eight indicators' },
      h('div', { class: 'pt-row pt-head', role: 'row' }, h('span', { role: 'columnheader' }, 'Preset'), K.map((i) => h('span', { role: 'columnheader', class: 'pt-c', title: i.name }, icon(IND_ICON[i.key]), h('span', {}, i.short)))),
      model.presets.map((p) => {
        const r = evaluate(model, p.config);
        return h(
          'div',
          { class: 'pt-row', role: 'row' },
          h('span', { role: 'rowheader', class: 'pt-name' }, h('a', { href: `./simulator.html?${new URLSearchParams(p.config)}` }, p.label), h('small', {}, p.inspiredBy)),
          K.map((i) =>
            h(
              'span',
              { role: 'cell', class: `pt-c ${band(r.scores[i.key])}`, 'data-k': i.short },
              h('span', { class: 'pt-track' }, h('i', { style: `width: ${r.scores[i.key]}%` })),
              h('b', { class: 'num' }, r.scores[i.key], underNote(r.raw[i.key])),
            ),
          ),
        );
      }),
    ),
  );
}

function renderFlags() {
  const cards = model.flags.map((f) =>
    h(
      'article',
      { class: 'mp-flag', id: `flag-${f.id}` },
      h('div', { class: 'mp-event' }, icon('triangle-alert'), h('div', {}, h('h3', {}, h('span', { class: 'visually-hidden' }, 'Warning: '), f.title), h('span', {}, 'A legal or ethical warning. It does not change the scores.'))),
      h('p', { class: 'mp-when-line' }, h('span', { class: 'mp-on-tag' }, 'In your setup'), `Shown when ${conditionText(f.when)}`),
      h('p', {}, f.body),
      h('p', { class: 'cites-line small' }, citeLinks(f.evidence)),
    ),
  );
  $('flag-cards').replaceChildren(...cards);
  onBuild((res) => {
    const on = new Set(res.flags.map((f) => f.id));
    for (const f of model.flags) $(`flag-${f.id}`).classList.toggle('is-on', on.has(f.id));
  });
}

function renderConcepts() {
  const index = new Map();
  const add = (c, href, label) => {
    if (!index.has(c)) index.set(c, []);
    index.get(c).push(h('a', { href }, label));
  };
  for (const v of V) for (const o of v.options) for (const c of o.rationale.concepts) add(c, `#${v.id}-${o.id}`, `${v.label}: ${o.label}`);
  for (const i of model.interactions) for (const c of i.rationale.concepts) add(c, `#${i.id}`, i.id);
  const names = [...index.keys()].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  $('concept-rows').replaceChildren(
    ...names.map((c) => {
      const [, topic, rest] = c.match(/^(T\d+)\s+(.*)$/) ?? [null, '', c];
      const n = index.get(c).length;
      return h(
        'li',
        {},
        h('p', { class: 'mp-concept' }, topic ? h('span', { class: 'mp-topic' }, topic) : null, h('span', {}, rest), h('span', { class: 'mp-count' }, `${n} rule${n === 1 ? '' : 's'}`)),
        h('p', { class: 'mp-concept-links' }, index.get(c)),
      );
    }),
  );
}

// ---------------------------------------------------------------- Who each decision reaches

function renderReaches() {
  const who = Object.fromEntries(model.stakeholders.map((s) => [s.id, s]));
  $('reach-rows').replaceChildren(
    ...V.map((v) =>
      h('li', { class: 'mp-reach-row', id: `reaches-${v.id}` },
        h('div', { class: 'mp-reach-dec' },
          h('span', { class: 'mp-choice-icon mp-reach-ic', 'aria-hidden': 'true' }, icon(VAR_ICON[v.id])),
          h('h3', { text: v.label }),
          h('p', { text: v.question })),
        h('ul', { class: 'mp-reach-people' },
          v.reaches.map((r) => h('li', {},
            h('h4', { text: who[r.who].name }),
            h('p', { text: r.line }),
            r.evidence ? citeLinks([r.evidence]) : h('span', { class: 'cites', text: 'The option itself, as the model defines it' }),
          ))),
      ),
    ),
  );
}

// ---------------------------------------------------------------- The chapter bar, and links into the page

function renderChapters() {
  const links = [...document.querySelectorAll('#chapters a')];
  const secs = links.map((a) => $(a.hash.slice(1)));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const n = secs.indexOf(e.target);
        links.forEach((a, k) => (k === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
        const cur = links[n];
        const bar = cur.closest('ol');
        if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: cur.offsetLeft - 24, behavior: reduced.matches ? 'auto' : 'smooth' });
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  for (const sec of secs) io.observe(sec);
}

/** #consent-optin selects that rule; #I3 opens that interaction's tab. Links come from the simulator and References. */
function openTarget() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  if (model.interactions.some((i) => i.id === id)) {
    selectPair(id);
    $(id).scrollIntoView();
    return;
  }
  const [vid, oid] = id.split(/-(.+)/);
  if (oid && variable(vid)?.options.some((o) => o.id === oid)) {
    selectRule(id);
    $(id).scrollIntoView({ block: 'center' });
  }
}

renderApp();
renderCalc();
renderIndicators();
renderScale();
renderKey();
renderRules();
renderReaches();
renderInteractions();
renderParallel();
renderPresets();
renderFlags();
renderConcepts();
renderChapters();
setBuild({});
addEventListener('hashchange', openTarget);
openTarget();
