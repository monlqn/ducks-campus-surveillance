// The Simulator page. Everything shown here is computed from js/model.js by js/engine.js: no hidden scoring.
import { evaluate } from './engine.js';
import { model } from './model.js';
import { configToSearch, searchToConfig } from './url.js';
import { citeLinks, effectChips, h, signed, underNote } from './dom.js';

const $ = (id) => document.getElementById(id);
const byKey = Object.fromEntries(model.indicators.map((i) => [i.key, i]));
const sameConfig = (a, b) => model.variables.every((v) => a[v.id] === b[v.id]);

let config = searchToConfig(location.search, model);
let previous = null;

const band = (n) => (n < 40 ? 'Low' : n <= 60 ? 'Middle' : 'High');
const bandClass = (n) => (n < 40 ? 'low' : n <= 60 ? 'mid' : 'high');

// ---------------------------------------------------------------- Decisions (built once)

// The decisions are an accordion: one open at a time (<details name>), each closed row showing
// the current choice, so the whole setup can be read at a glance. "Open all" lifts the one-at-a-time rule.
const ACCORDION = 'decision';
let allOpen = false;

function openDecision(d, { focus = false } = {}) {
  d.open = true;
  if (focus) {
    const summary = d.querySelector('summary');
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'nearest', behavior: smooth() });
  }
}

function buildDecisions() {
  const form = $('decisions');
  const n = model.variables.length;
  model.variables.forEach((v, i) => {
    const next = model.variables[i + 1];
    const d = h(
      'details',
      { class: 'decision', name: ACCORDION, id: `decision-${v.id}`, 'data-var': v.id },
      h(
        'summary',
        {},
        h('span', { class: 'decision-n num', 'aria-hidden': 'true' }, i + 1),
        h(
          'span',
          { class: 'decision-sum' },
          h('span', { class: 'decision-label' }, v.label),
          h('span', { class: 'visually-hidden' }, ': '),
          h('span', { class: 'decision-choice', id: `choice-${v.id}` }),
        ),
      ),
      h(
        'fieldset',
        { class: 'decision-body' },
        h('legend', {}, h('span', { class: 'visually-hidden' }, `${v.label}. `), h('span', { class: 'decision-q' }, v.question)),
        h(
          'div',
          { class: 'options' },
          v.options.map((o) => {
            const id = `opt-${v.id}-${o.id}`;
            const input = h('input', { type: 'radio', name: v.id, value: o.id, id, 'aria-describedby': `${id}-d` });
            input.checked = config[v.id] === o.id;
            return h(
              'label',
              { class: 'option', for: id },
              input,
              h('span', { class: 'option-text' }, h('span', { class: 'option-label' }, o.label), h('span', { class: 'option-detail', id: `${id}-d` }, o.detail)),
            );
          }),
        ),
        h(
          'div',
          { class: 'decision-nav' },
          h('span', { class: 'muted small' }, `Decision ${i + 1} of ${n}`),
          next
            ? h('button', { type: 'button', class: 'next-button', 'data-next': next.id }, `Next: ${next.label}`)
            : h('a', { class: 'next-button', href: '#explain-h' }, 'Read what your setup means'),
        ),
      ),
    );
    form.append(d);
  });
  form.firstElementChild.open = true;

  form.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-next]');
    if (!btn) return;
    const d = $(`decision-${btn.dataset.next}`);
    if (allOpen) btn.closest('details').open = false;
    openDecision(d, { focus: true });
  });

  const toggle = $('expand-all');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    allOpen = !allOpen;
    toggle.setAttribute('aria-pressed', String(allOpen));
    toggle.textContent = allOpen ? 'One at a time' : 'Open all';
    const items = [...form.querySelectorAll('details.decision')];
    if (allOpen) {
      for (const d of items) {
        d.removeAttribute('name');
        d.open = true;
      }
    } else {
      const keep = items.find((d) => d.contains(document.activeElement)) ?? items[0];
      for (const d of items) {
        d.open = d === keep;
        d.setAttribute('name', ACCORDION);
      }
    }
  });
  form.addEventListener('change', (e) => {
    if (e.target.name in config) {
      config = { ...config, [e.target.name]: e.target.value };
      render();
    }
  });
  form.addEventListener('submit', (e) => e.preventDefault());
}

function syncRadios() {
  for (const v of model.variables) {
    const input = document.getElementById(`opt-${v.id}-${config[v.id]}`);
    if (input) input.checked = true;
  }
}

function renderChoices() {
  for (const v of model.variables) {
    $(`choice-${v.id}`).textContent = v.options.find((o) => o.id === config[v.id]).label;
  }
}

// ---------------------------------------------------------------- Tabs (warnings, trade-offs, rules, share)

const TABS = ['flags', 'tradeoffs', 'why', 'share'];
// "What your setup means" is one full-width panel under decisions and scores, so its sections are tabs
// at every width.
const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
let currentTab = 'flags';

function selectTab(name, { focus = false } = {}) {
  currentTab = name;
  for (const t of TABS) {
    const on = t === name;
    const tab = $(`tab-${t}`);
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    $(`panel-${t}`).hidden = !on;
  }
  if (focus) $(`tab-${name}`).focus();
}

function layoutTabs() {
  $('tabs').hidden = false;
  for (const t of TABS) {
    const panel = $(`panel-${t}`);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${t}`);
    panel.tabIndex = 0;
  }
  selectTab(currentTab);
}

function buildTabs() {
  const list = $('tabs');
  list.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab.id.slice(4));
  });
  list.addEventListener('keydown', (e) => {
    const i = TABS.indexOf(document.activeElement.id.slice(4));
    if (i < 0) return;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    selectTab(TABS[(to + TABS.length) % TABS.length], { focus: true });
  });

  // Links to a section inside a panel (the quick links under the scores, or an address with #why-h):
  // open that tab, then scroll to the panel.
  const panelOf = (hash) => {
    const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    const panel = target?.closest('.tab-panel');
    return panel ? { target, name: panel.id.slice(6) } : null;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const hit = a && panelOf(a.getAttribute('href'));
    if (!hit) return;
    e.preventDefault();
    history.replaceState(null, '', location.pathname + location.search);
    selectTab(hit.name);
    $('explain-h').scrollIntoView({ block: 'start', behavior: smooth() });
  });

  const fromHash = panelOf(location.hash);
  if (fromHash) currentTab = fromHash.name;
  layoutTabs();
}

// ---------------------------------------------------------------- Presets

function buildPresets() {
  const wrap = $('presets');
  for (const p of model.presets) {
    const b = h('button', { type: 'button', class: 'preset', 'data-preset': p.id, 'aria-pressed': 'false' }, p.label);
    b.addEventListener('click', () => {
      config = { ...p.config };
      syncRadios();
      render();
    });
    wrap.append(b);
  }
}

function renderPresets() {
  const match = model.presets.find((p) => sameConfig(p.config, config));
  for (const b of document.querySelectorAll('.preset')) {
    b.setAttribute('aria-pressed', String(b.dataset.preset === match?.id));
  }
  const note = $('preset-note');
  note.replaceChildren(
    match
      ? h(
          'p',
          {},
          h('strong', {}, `${match.label}. `),
          h('span', { class: 'muted' }, `${match.inspiredBy}. `),
          match.note,
          match.evidence ? [' ', citeLinks(match.evidence)] : null,
        )
      : h('p', { class: 'muted' }, 'Your own combination. Pick a preset to compare with a documented case or one of our designs.'),
  );
}

// ---------------------------------------------------------------- Indicators

function contributions(result, key) {
  return result.fired.filter((f) => f.effects[key]).map((f) => ({ f, n: f.effects[key] }));
}

function variableOf(fired) {
  return model.variables.find((v) => fired.id.startsWith(`${v.id}-`));
}

function ruleName(f) {
  if (f.kind === 'interaction') {
    const i = model.interactions.find((x) => x.id === f.id);
    return `${f.id} ${i.title}: ${f.label}`;
  }
  return `${variableOf(f).label}: ${f.label}`;
}

/** One line above the scores naming every indicator below the scale, worst first. */
function renderBelowSummary(result) {
  const box = $('below-summary');
  const below = model.indicators.filter((i) => result.raw[i.key] < 0).sort((a, b) => result.raw[a.key] - result.raw[b.key]);
  box.hidden = below.length === 0;
  if (!below.length) return box.replaceChildren();
  const n = below.length;
  box.replaceChildren(
    h('strong', {}, n === 1 ? '1 indicator falls below the scale' : `${n} indicators fall below the scale`),
    h('span', {}, below.map((i) => `${i.short} ${signed(result.raw[i.key])}`).join(' · ')),
  );
}

function renderIndicators(result) {
  renderBelowSummary(result);
  const list = $('indicators');
  list.replaceChildren(
    ...model.indicators.map((ind) => {
      const score = result.scores[ind.key];
      const raw = result.raw[ind.key];
      const fromBase = raw - model.baseline;
      // Moves are measured on the true total, so a change below the scale still shows.
      const was = previous?.raw[ind.key];
      const moved = was !== undefined && was !== raw ? raw - was : 0;
      const parts = contributions(result, ind.key);
      return h(
        'li',
        { class: `indicator ${bandClass(score)}` },
        h(
          'div',
          { class: 'ind-head' },
          h('span', { class: 'ind-name' }, ind.name),
          h(
            'span',
            { class: 'ind-score' },
            h('span', { class: 'num big' }, score),
            h('span', { class: 'muted' }, ' / 100 · '),
            h('span', { class: 'band' }, band(score)),
            raw < 0 ? h('span', { class: 'below' }, ` · ${-raw} below the scale`) : null,
          ),
        ),
        h(
          'div',
          { class: raw < 0 ? 'track under' : 'track', 'aria-hidden': 'true' },
          h('div', { class: 'fill', style: `width:${score}%` }),
          h('div', { class: 'base', style: `left:${model.baseline}%` }),
        ),
        h(
          'details',
          { class: 'calc' },
          // The last-change note sits beside the baseline figure, each labelled, so the two numbers never read as one.
          // One span: summary is a flex row (details > summary), and loose text pieces would each get its gap.
          h(
            'summary',
            {},
            h(
              'span',
              {},
              `How ${score} is calculated (${signed(fromBase)} from the baseline`,
              moved ? [' · ', h('span', { class: `moved ${moved > 0 ? 'up' : 'down'}` }, `${signed(moved)} since your last change`)] : null,
              ')',
            ),
          ),
          h('p', { class: 'muted small' }, ind.measures),
          h(
            'table',
            { class: 'calc-table' },
            h('caption', { class: 'visually-hidden' }, `Calculation of ${ind.name}`),
            h('tbody', {}, [
              h('tr', {}, h('td', {}, 'Baseline (every indicator starts here)'), h('td', { class: 'num' }, model.baseline)),
              ...parts.map(({ f, n }) =>
                h('tr', {}, h('td', {}, h('a', { href: `./model.html#${f.id}` }, ruleName(f))), h('td', { class: `num ${n > 0 ? 'up' : 'down'}` }, signed(n))),
              ),
              parts.length === 0 ? h('tr', {}, h('td', { class: 'muted' }, 'No rule changes this indicator in this setup.'), h('td')) : null,
              h('tr', { class: 'total' }, h('th', { scope: 'row' }, 'Total'), h('td', { class: 'num' }, raw < 0 ? `−${-raw}` : raw)),
              raw !== score
                ? h('tr', {}, h('td', {}, raw < 0 ? `Shown as ${score}, ${-raw} below the scale: scores are capped at 0–100.` : `Shown as ${score}: scores are capped at 0–100.`), h('td', { class: 'num' }, score))
                : null,
            ]),
          ),
        ),
      );
    }),
  );

  // Compact strip for small screens, so the scores stay in view while choosing. Eight columns
  // fit a 320px phone only with three-letter codes (EQU, GOV, FIN, ENV, PRI, AUT, SEC, EFF); the
  // full name stays on the <abbr> for screen readers and on hover.
  $('mini').replaceChildren(
    ...model.indicators.map((ind) =>
      h(
        'span',
        { class: `mini-item ${bandClass(result.scores[ind.key])}` },
        h('abbr', { title: ind.short }, ind.short.slice(0, 3).toUpperCase()),
        h('b', { class: 'num' }, result.scores[ind.key], underNote(result.raw[ind.key])),
      ),
    ),
  );
}

// ---------------------------------------------------------------- Why the scores changed

function renderWhy(result) {
  const options = result.fired.filter((f) => f.kind === 'option');
  const interactions = result.fired.filter((f) => f.kind === 'interaction');

  const optionItems = options.map((f) => {
    const v = variableOf(f);
    const o = v.options.find((x) => `${v.id}-${x.id}` === f.id);
    return h(
      'li',
      { class: 'rule' },
      h('div', { class: 'rule-head' }, h('span', {}, h('span', { class: 'muted' }, `${v.label}: `), h('strong', {}, o.label)), effectChips(f.effects, model.indicators)),
      h(
        'details',
        {},
        h('summary', {}, 'Because…'),
        h('p', {}, o.rationale.why),
        h('p', { class: 'small' }, citeLinks(o.rationale.evidence), ' · ', h('a', { href: `./model.html#${f.id}` }, 'Full rule')),
      ),
    );
  });

  const unchanged = model.variables.filter((v) => !options.some((f) => f.id.startsWith(`${v.id}-`)));

  const interactionItems = interactions.map((f) => {
    const i = model.interactions.find((x) => x.id === f.id);
    return h(
      'li',
      { class: 'rule interaction' },
      h('div', { class: 'rule-head' }, h('span', {}, h('span', { class: 'tag' }, i.id), ' ', h('strong', {}, i.title)), effectChips(f.effects, model.indicators)),
      h('p', { class: 'small muted' }, `IF ${f.label.toLowerCase()} THEN the effects shown, BECAUSE:`),
      h('p', {}, i.rationale.why),
      h('p', { class: 'small' }, citeLinks(i.rationale.evidence), ' · ', h('a', { href: `./model.html#${i.id}` }, 'Full rule')),
    );
  });

  $('why').replaceChildren(
    h('h4', {}, 'Your decisions'),
    h('ul', { class: 'rules' }, optionItems),
    // replaceChildren() prints null as text, so an absent note must be left out, not passed as null.
    ...(unchanged.length
      ? [h('p', { class: 'muted small' }, `No effect from: ${unchanged.map((v) => `${v.label} (${v.options.find((o) => o.id === config[v.id]).label})`).join(', ')}.`)]
      : []),
    h('h4', {}, `Interactions between decisions (${interactions.length} of ${model.interactions.length} active)`),
    interactionItems.length
      ? h('ul', { class: 'rules' }, interactionItems)
      : h('p', { class: 'muted' }, 'No interaction is active: none of the combinations that change each other’s effects is selected.'),
  );
}

// ---------------------------------------------------------------- Flags

function renderFlags(result) {
  const box = $('flags');
  box.replaceChildren(
    result.flags.length
      ? h(
          'ul',
          { class: 'flags' },
          result.flags.map((f) =>
            h(
              'li',
              { class: 'flag' },
              h('span', { class: 'flag-icon', 'aria-hidden': 'true' }, '!'),
              h('div', {}, h('strong', {}, h('span', { class: 'visually-hidden' }, 'Warning: '), f.title), h('p', {}, f.body), h('p', { class: 'small' }, citeLinks(f.evidence))),
            ),
          ),
        )
      : h('p', { class: 'muted' }, 'No legal or ethical warning is triggered by this combination. That does not make it right: check the scores.'),
  );
  $('flag-count').textContent = String(result.flags.length);
  $('flag-count-tab').textContent = String(result.flags.length);
  $('tab-flags').classList.toggle('has-flags', result.flags.length > 0);
}

// ---------------------------------------------------------------- Who gains, who loses

function renderTradeoffs(result) {
  const s = result.scores;
  const ranked = [...model.indicators].sort((a, b) => s[b.key] - s[a.key]);
  const gains = ranked.filter((i) => s[i.key] > model.baseline);
  const losses = ranked.filter((i) => s[i.key] < model.baseline).reverse();
  const item = (i) => h('li', {}, h('strong', {}, `${i.name} ${s[i.key]}`), ` — ${i.who.charAt(0).toUpperCase()}${i.who.slice(1)}.`);
  const names = (list) => list.map((i) => i.short.toLowerCase()).join(' and ');

  let summary;
  if (gains.length && losses.length) {
    summary = `In this setup, ${names(gains.slice(0, 2))} ${gains.length > 1 ? 'are' : 'is'} bought at the cost of ${names(losses.slice(0, 2))}.`;
  } else if (losses.length) {
    summary = `Nothing rises above the baseline of ${model.baseline}; ${names(losses.slice(0, 2))} fall furthest.`;
  } else {
    summary = `Nothing falls below the baseline of ${model.baseline}.`;
  }

  $('tradeoffs').replaceChildren(
    h('p', { class: 'callout' }, summary),
    h(
      'div',
      { class: 'grid two' },
      h('div', { class: 'card gains' }, h('h4', {}, 'Who gains (above 50)'), gains.length ? h('ul', {}, gains.map(item)) : h('p', { class: 'muted' }, 'No one: no indicator is above the baseline.')),
      h('div', { class: 'card losses' }, h('h4', {}, 'Who pays (below 50)'), losses.length ? h('ul', {}, losses.map(item)) : h('p', { class: 'muted' }, 'No one: no indicator is below the baseline.')),
    ),
    h('p', { class: 'muted small' }, 'Generated from the scores: each indicator names the people it affects most. Indicators at exactly 50 are not listed.'),
  );
}

// ---------------------------------------------------------------- Share and announce

function renderShare() {
  const url = new URL(location.href);
  url.search = configToSearch(config, model);
  history.replaceState(null, '', url);
  $('share-url').value = url.href;
}

function announce(result) {
  if (!previous) return;
  const changed = model.indicators
    .filter((i) => previous.raw[i.key] !== result.raw[i.key])
    .map((i) => {
      const now = result.raw[i.key];
      const below = now < 0 ? `, ${-now} below the scale` : '';
      return `${i.short} ${result.scores[i.key]}${below} (${now > previous.raw[i.key] ? 'up' : 'down'} ${Math.abs(now - previous.raw[i.key])})`;
    });
  const flagsNow = result.flags.length;
  $('live').textContent = `${changed.length ? `Scores updated: ${changed.join(', ')}.` : 'No score changed.'} ${flagsNow} warning${flagsNow === 1 ? '' : 's'}.`;
}

// ---------------------------------------------------------------- Main

function render() {
  const result = evaluate(model, config);
  renderChoices();
  renderIndicators(result);
  renderWhy(result);
  renderFlags(result);
  renderTradeoffs(result);
  renderPresets();
  renderShare();
  announce(result);
  previous = result;
}

buildPresets();
buildDecisions();
buildTabs();
render();

$('copy').addEventListener('click', async () => {
  const status = $('copy-status');
  try {
    await navigator.clipboard.writeText($('share-url').value);
    status.textContent = 'Link copied.';
  } catch {
    $('share-url').select();
    status.textContent = 'Press Ctrl+C (⌘C on a Mac) to copy the selected link.';
  }
});
