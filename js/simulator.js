// The Simulator page: five decisions, one at a time, with every choice played out on the meter beside it.
// Everything shown is computed from js/model.js by js/engine.js: no hidden scoring.
//
// Views: step 0–4 (one decision each), then 'results'. A decision not yet made counts for nothing, so the
// meter starts with every indicator at the baseline and each choice visibly moves it. A shared link or a
// preset holds all five choices, so it opens on the results.
import { allConfigs, evaluate } from './engine.js';
import { model } from './model.js';
import { configToSearch, searchToConfig } from './url.js';
import { citeLinks, h, signed, underNote } from './dom.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id);
// Desktop, tablet and a half-screen window (768px and wider): the simulator is one screen (css/simulator.css, "Workspace"). The page never scrolls
// there; the decision panel does. Phones keep the scrolling page and the dock.
const WORKSPACE = matchMedia('(min-width: 48rem) and (min-height: 40rem) and (not ((max-width: 52.99rem) and (max-height: 47.49rem)))');
const VARS = model.variables;
const IND = model.indicators;

// Presentation only: which Lucide icon stands for each decision and indicator.
const VAR_ICON = { consent: 'hand', coverage: 'cctv', retention: 'hourglass', review: 'scan-eye', storage: 'server' };
// One illustration per decision, beside its question (desktop and tablet; phones keep the first option on screen).
// The alt text says what is drawn, nothing more: the question carries the meaning.
const VAR_IMAGE = {
  consent: 'A campus entrance split into two lanes: one student walks under a security camera, another taps an ID card on a reader.',
  coverage: 'A campus seen from above with security cameras at the gate, along a covered corridor and in the corner of a classroom.',
  review: 'A staff member at a desk, seen from behind, comparing two grey silhouettes on a computer screen.',
  storage: 'Two places side by side: a small server room on campus, and a large fenced data centre in a distant city.',
  retention: 'A long records archive with tall shelves of identical boxes, full towards the back.',
};
// The step redraws on every choice; one element per decision keeps its picture from reloading or flickering.
const qimgs = {};
const qimg = (id) =>
  (qimgs[id] ??= h('img', { class: 'sx-qimg', src: `./img/decision-${id}.webp`, width: 640, height: 480, alt: VAR_IMAGE[id], decoding: 'async' }));
const IND_ICON = { EQ: 'scale', GV: 'landmark', FO: 'wallet', CE: 'leaf', PR: 'lock', SA: 'eye-off', CS: 'shield', EF: 'target' };

// ---------------------------------------------------------------- Centre-out bars
// A bar fills from 0 to the score in a neutral ink (the level), with the baseline marked. Only the part
// your choices changed is coloured: "gain" from the baseline up to a higher score, "loss" for the stretch
// a lower score falls short of it. Each layer is revealed with clip-path, so changes animate without
// layout. Used on the meter and the result tiles.
const B = model.baseline;

function barParts(delay = 0) {
  const t = delay ? `transition-delay:${delay}ms;` : '';
  return [
    h('span', { class: 'sx-level', style: t }),
    h('span', { class: 'sx-loss', style: `${t}width:${B}%` }),
    h('span', { class: 'sx-gain', style: `${t}left:${B}%;width:${100 - B}%` }),
    h('span', { class: 'sx-base', style: `left:${B}%` }),
  ];
}

/** The clip-paths that show a score: the level from 0, and the coloured change from the baseline. */
function clipFor(score) {
  const up = score > B ? (score - B) / (100 - B) : 0;
  const down = score < B ? (B - score) / B : 0;
  return {
    level: `inset(0 ${(100 - Math.min(score, B)).toFixed(2)}% 0 0 round 4px 0 0 4px)`,
    gain: `inset(0 ${((1 - up) * 100).toFixed(2)}% 0 0 round 0 4px 4px 0)`,
    // The loss starts 2px past the level's end, leaving a sliver of track between them.
    loss: `inset(0 0 0 calc(${((1 - down) * 100).toFixed(2)}% + 2px))`,
  };
}

function setBar(track, score, raw) {
  const c = clipFor(score);
  track.querySelector('.sx-gain').style.clipPath = c.gain;
  track.querySelector('.sx-loss').style.clipPath = c.loss;
  track.querySelector('.sx-level').style.clipPath = c.level;
  track.classList.toggle('under', raw < 0);
  track.classList.toggle('over', raw > 100);
}

const band = (n) => (n < 40 ? 'Low' : n <= 60 ? 'Middle' : 'High');
const bandClass = (n) => (n < 40 ? 'low' : n <= 60 ? 'mid' : 'high');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = () => matchMedia('(hover: hover)').matches;
const optionOf = (v, cfg = config) => v.options.find((o) => o.id === cfg[v.id]);
const isComplete = (cfg) => VARS.every((v) => cfg[v.id]);
const sameConfig = (a, b) => VARS.every((v) => a[v.id] === b[v.id]);
const effectText = (effects) =>
  IND.filter((i) => effects[i.key])
    .map((i) => `${i.short} ${signed(effects[i.key])}`)
    .join(' · ');

// ---------------------------------------------------------------- Motion
// Transform and opacity only, through the Web Animations API so it never fights the CSS transitions.
// Every helper does nothing under prefers-reduced-motion: the state still changes, instantly.
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** A staggered entrance. Gaps shrink down the list (0, 45, 85, 120…) so a long list never drags. */
function enter(els, { x = 0, y = 10, scale = 1, duration = 340, stagger = 45, delay = 0 } = {}) {
  if (reduced()) return;
  [...els].filter(Boolean).forEach((el, i) => {
    el.animate([{ opacity: 0, transform: `translate(${x}px, ${y}px) scale(${scale})` }, { opacity: 1, transform: 'none' }], {
      duration,
      delay: delay + Math.round(i * stagger * Math.max(0.55, 1 - i * 0.06)),
      easing: EASE_OUT,
      fill: 'backwards',
    });
  });
}

/** A new step slides in from the side you are heading towards: forward from the right, back from the left. */
function animateStep(dir) {
  const box = $('step');
  enter([box.querySelector('.sx-qhead')], { x: 32 * dir, y: 0, duration: 380 });
  // The icon arrives with its heading, as one piece: a second motion of its own made it travel
  // diagonally and showed its shadow as a grey square while it faded in.
  enter(box.querySelectorAll('.sx-opt'), { x: 32 * dir, y: 0, delay: 70, stagger: 60, duration: 380 });
  enter(box.querySelectorAll('.sx-hint, .sx-nav'), { y: 8, delay: 240, stagger: 50 });
}

/** Results arrive as the story of the run: every score counts up from the baseline as its bar grows from the tick. */
function animateResults() {
  const res = $('results');
  enter([res.querySelector('.sx-kicker'), $('results-h'), $('preset-match')], { y: 14, stagger: 70, duration: 420 });
  [...$('tiles').children].forEach((tile, i) => {
    const delay = 180 + Math.round(i * 55 * Math.max(0.55, 1 - i * 0.06));
    enter([tile], { y: 16, scale: 0.97, delay, duration: 420 });
    const score = result.scores[tile.dataset.k];
    const num = tile.querySelector('.sx-tilescore b');
    if (reduced()) return;
    num.textContent = String(model.baseline);
    num.dataset.v = String(model.baseline);
    setTimeout(() => countTo(num, score, 900), delay + 120);
    // The band word is the verdict: it arrives when the count lands, not before.
    enter([tile.querySelector('.sx-band')], { x: -6, y: 0, delay: delay + 900, duration: 260 });
    const from = clipFor(B);
    const to = clipFor(score);
    for (const half of ['level', 'gain', 'loss']) {
      tile.querySelector(`.sx-tilebar .sx-${half}`).animate([{ clipPath: from[half] }, { clipPath: to[half] }], {
        duration: 900,
        delay: delay + 120,
        easing: EASE_OUT,
        fill: 'backwards',
      });
    }
  });
  enter(res.querySelectorAll('.sx-sub, .sx-block, .sx-share, .sx-res-actions'), { y: 18, delay: 560, stagger: 70, duration: 420 });
}

const query = new URLSearchParams(location.search);
const fromLink = VARS.some((v) => query.has(v.id));
// A link from Home's first question carries one answer and a step (?consent=optin&step=2): only the answers it
// names are kept, and the visitor goes on from that step. Any other link is a whole setup and opens the results.
const startStep = Number(query.get('step'));
const resume = fromLink && Number.isInteger(startStep) && startStep >= 1 && startStep <= VARS.length;
let config = !fromLink ? {} : resume
  ? Object.fromEntries(VARS.filter((v) => v.options.some((o) => o.id === query.get(v.id))).map((v) => [v.id, query.get(v.id)]))
  : searchToConfig(location.search, model);
let view = !fromLink ? 0 : resume ? startStep - 1 : 'results';
let result = evaluate(model, config);
let previous = null; // the result before the last change, for the moves shown on the meter
let selectedTile = null; // the indicator whose calculation is open on the results
let backToResults = false; // set when a decision is reopened after all five were made
let shown = null; // the view on screen, to tell a new step (animate in) from a re-render
const openFlags = new Set(); // warnings opened in the feed under the meter, kept open as the feed redraws

// ---------------------------------------------------------------- Change the configuration

function choose(varId, optionId) {
  if (config[varId] === optionId) return;
  undo = null; // a choice of your own makes the loaded example yours: nothing left to undo
  previous = result;
  config = { ...config, [varId]: optionId };
  result = evaluate(model, config);
  renderMeter(null, { animate: true });
  renderEvents();
  renderWhy();
  renderSteps();
  renderStep({ keepFocus: true });
  writeAddress();
  announce();
  syncDock();
  // No scroll here: the chosen card opens in place under the pointer. On a phone the dock carries Next;
  // on a laptop Next is the first row under the choice, and the reader scrolls to it if they need to.
}

function go(next, { focus = true } = {}) {
  view = next;
  previous = null;
  render();
  if (!focus) return;
  const target = view === 'results' ? $('results-h') : $('q-h');
  target.focus({ preventScroll: true });
  if (WORKSPACE.matches && view !== 'results') {
    // A new decision opens at the top of its panel, and the page itself is back at the top (it may have
    // scrolled on the results).
    window.scrollTo(0, 0);
    $('step').scrollTop = 0;
    return;
  }
  const top = $('steps').getBoundingClientRect().top;
  if (top < 0 || top > innerHeight * 0.6) $('steps').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
}

// ---------------------------------------------------------------- Presets

// The presets are reference points: one real case and four of the group's own designs. The model marks
// the designs by starting inspiredBy with "Our own", so that is what tells them apart here.
const isRealCase = (p) => !p.inspiredBy.startsWith('Our own');
const presetKind = (p) => (isRealCase(p) ? 'Real case' : 'Our design');
/** What the preset is, without the "Our own hypothetical:" prefix the tag already says. */
function presetWhat(p) {
  const t = isRealCase(p) ? p.inspiredBy : p.inspiredBy.replace(/^Our own[^:]*:\s*/, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const PRESETS = [...model.presets].sort((a, b) => Number(isRealCase(b)) - Number(isRealCase(a)));

let undo = null; // { config, label } after a preset replaced choices of your own

/** Load a preset's five choices and open its results. Your own choices are kept for one Undo. */
function loadPreset(p) {
  const hadOwn = VARS.some((v) => config[v.id]) && !sameConfig(p.config, config);
  undo = hadOwn ? { config: { ...config }, label: p.label } : null;
  config = { ...p.config };
  result = evaluate(model, config);
  selectedTile = null;
  backToResults = false;
  writeAddress();
  if (view === 'results') {
    render();
    animateResults();
    $('results-h').focus({ preventScroll: true });
    $('results').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
  } else {
    go('results');
  }
}

function undoPreset() {
  if (!undo) return;
  config = undo.config;
  undo = null;
  result = evaluate(model, config);
  writeAddress();
  go(isComplete(config) ? 'results' : VARS.findIndex((v) => !config[v.id]));
}

/** The preset your setup matches exactly, if any. */
function renderPresets() {
  return isComplete(config) ? model.presets.find((p) => sameConfig(p.config, config)) : null;
}

/**
 * Compare with an example setup: one card per preset, saying what it is, how many decisions differ from
 * yours, and where its scores differ most each way (+ means the example scores higher than yours).
 */
function renderCompare() {
  $('compare').replaceChildren(
    ...PRESETS.map((p) => {
      const same = sameConfig(p.config, config);
      const r = evaluate(model, p.config);
      const differ = VARS.filter((v) => p.config[v.id] !== config[v.id]).length;
      // Both sides of the trade: the largest gain and the largest loss against yours, then the next
      // largest difference. Three biggest by size alone would often show one side only.
      const all = IND.map((ind) => ({ ind, d: r.scores[ind.key] - result.scores[ind.key] })).filter((x) => x.d !== 0);
      const up = all.filter((x) => x.d > 0).sort((a, b) => b.d - a.d)[0];
      const down = all.filter((x) => x.d < 0).sort((a, b) => a.d - b.d)[0];
      const picked = [up, down].filter(Boolean);
      const rest = all.filter((x) => !picked.includes(x)).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
      const diffs = [...picked, ...rest].slice(0, 3).sort((a, b) => b.d - a.d);
      return h(
        'article',
        { class: `sx-cmp${same ? ' mine' : ''}` },
        h('div', { class: 'sx-cmp-top' }, h('h4', {}, p.label), h('span', { class: `sx-kind${isRealCase(p) ? ' real' : ''}` }, presetKind(p))),
        h('p', { class: 'sx-cmp-what' }, presetWhat(p)),
        same
          ? h('p', { class: 'sx-cmp-same' }, icon('check'), 'This is your setup')
          : [
              h('p', { class: 'sx-cmp-differ' }, `Differs from yours on ${differ} of ${VARS.length} decisions`),
              diffs.length ? h('p', { class: 'sx-cmp-vs', 'aria-hidden': 'true' }, 'Its scores against yours') : null,
              diffs.length
                ? h(
                    'ul',
                    { class: 'sx-cmp-diffs', 'aria-label': 'Where its scores differ most from yours' },
                    diffs.map(({ ind, d }) => h('li', { class: `sx-delta ${d > 0 ? 'up' : 'down'}` }, `${ind.short} ${signed(d)}`)),
                  )
                : h('p', { class: 'sx-cmp-differ' }, 'Same scores as yours'),
              h('button', { type: 'button', class: 'button button--quiet sx-cmp-load', 'data-preset': p.id }, 'Load this setup'),
            ],
      );
    }),
  );
}

// ---------------------------------------------------------------- Step bar

/**
 * The step strip, which is also the summary of the setup. Each decision is a node on one line that fills
 * teal as decisions are made. Under the node, its name is a small label and the main line is what matters
 * there: your choice once made, "Choosing now" on the current step, or the question still ahead. The line
 * ends in Results, locked until all five are chosen. Every node is a button to its decision.
 */
function renderSteps() {
  // The setup bar: one rounded bar of five segments and Results. A made decision's segment turns the
  // action tint and its main line is your choice; the current one is raised; the ones ahead stay quiet
  // and show their question. Each segment reopens its decision.
  const items = VARS.map((v, i) => {
    const o = optionOf(v);
    const current = view === i;
    // 'later', not 'todo': site.css styles .todo as a placeholder box for unfinished content.
    const state = current ? 'current' : o ? 'done' : 'later';
    return h(
      'li',
      { class: `sx-seg ${state}${o ? ' chosen' : ''}` },
      h(
        'button',
        { type: 'button', 'data-step': i, 'aria-current': current ? 'step' : null },
        h(
          'span',
          { class: 'sx-segtop' },
          // The tile always shows the decision's own icon, so the phone's icon-only bar still says which is
          // which; a made decision adds a small check badge on the tile's corner.
          h(
            'span',
            { class: 'sx-segmark', 'aria-hidden': 'true' },
            icon(VAR_ICON[v.id]),
            o && !current ? h('span', { class: 'sx-segcheck' }, icon('check')) : null,
          ),
          h('span', { class: 'sx-steplabel' }, v.label),
        ),
        h('span', { class: 'sx-stepline' }, o ? o.label : current ? 'Choosing now' : v.question),
        // The supergraphic: the decision's own symbol (the camera, the hourglass...), drawn far larger
        // than the segment and cut by its corner. It shows what the decision is about, not its position.
        h('span', { class: 'sx-seggraphic', 'aria-hidden': 'true' }, icon(VAR_ICON[v.id])),
      ),
    );
  });
  const done = isComplete(config);
  const decided = VARS.filter((v) => config[v.id]).length;
  const onResults = view === 'results';
  items.push(
    h(
      'li',
      { class: `sx-seg sx-segres${done ? ' ready' : ''}${onResults ? ' current' : ''}` },
      h(
        'button',
        { type: 'button', 'data-step': 'results', disabled: !done, 'aria-current': onResults ? 'step' : null },
        h('span', { class: 'sx-segtop' }, h('span', { class: 'sx-segmark', 'aria-hidden': 'true' }, icon('flag')), h('span', { class: 'sx-steplabel' }, 'Results')),
        h('span', { class: 'sx-stepline' }, onResults ? 'Your setup' : done ? 'All 5 chosen' : `${decided} of ${VARS.length} chosen`),
      ),
    ),
  );
  $('steps').replaceChildren(h('ol', { class: 'sx-steplist' }, items));
}

// ---------------------------------------------------------------- One decision

function renderStep({ keepFocus = false } = {}) {
  if (view === 'results') return;
  const i = view;
  const v = VARS[i];
  const chosen = optionOf(v);
  const next = VARS[i + 1];
  const box = $('step');

  // After a choice on the same step, keep the cards (so the check animates in and focus stays on the
  // radio). The chosen card opens downward to hold its explanation and Next; options after it fold to one
  // line; options before it stay as they are. The clicked card is the anchor: if anything above it changed
  // height (an earlier choice's explanation closing), the page scrolls by the same amount at once, so the
  // card stays under the pointer. Only what the page cannot absorb (at the very top) glides.
  if (keepFocus && box.dataset.step === String(i)) {
    const cards = [...box.querySelectorAll('.sx-opt')];
    const oldNav = box.querySelector('.sx-nav');
    const anchor = cards.find((c) => c.dataset.opt === chosen?.id);
    const before = [...cards, oldNav].map((el) => el.getBoundingClientRect().top);

    box.querySelector('.sx-opts').classList.toggle('decided', Boolean(chosen));
    const at = cards.indexOf(anchor);
    cards.forEach((card, k) => {
      const on = card === anchor;
      const wasOn = card.classList.contains('on');
      card.classList.toggle('on', on);
      card.classList.toggle('above', at > -1 && k < at);
      const why = card.querySelector('.sx-optwhy');
      if (on && !wasOn) {
        why.replaceChildren(...whyContent(v, chosen, forwardButton(i, chosen, next)));
        why.hidden = false;
        enter([why], { y: -6, delay: 60, duration: 260 });
      } else if (!on) {
        why.hidden = true;
        why.replaceChildren();
      }
    });
    const nav = stepNav(i);
    oldNav.replaceWith(nav);

    if (anchor) {
      const k = cards.indexOf(anchor);
      const moved = anchor.getBoundingClientRect().top - before[k];
      if (WORKSPACE.matches) {
        // The panel scrolls, not the page; and the chosen card is always whole, above the Back / Next bar.
        if (Math.abs(moved) > 1) box.scrollBy({ top: moved, behavior: 'instant' });
        anchor.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      } else if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: 'instant' });
    }
    if (!reduced()) {
      [...cards, nav].forEach((el, k) => {
        const dy = before[k] - el.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: EASE_OUT });
      });
    }
    return;
  }
  box.dataset.step = String(i);

  // A card per option: the clickable choice on top, and under it a sheet for the explanation, filled
  // only while that option is chosen. The sheet sits outside the label so its source links stay links.
  const at = chosen ? v.options.findIndex((o) => o.id === chosen.id) : -1;
  const options = v.options.map((o, k) => {
    const id = `opt-${v.id}-${o.id}`;
    const on = chosen?.id === o.id;
    const input = h('input', { type: 'radio', name: v.id, value: o.id, id, 'aria-describedby': `${id}-d` });
    input.checked = on;
    return h(
      'div',
      { class: `sx-opt${on ? ' on' : ''}${k < at ? ' above' : ''}`, 'data-opt': o.id },
      h(
        'label',
        { class: 'sx-optmain', for: id },
        input,
        h('span', { class: 'sx-optlabel' }, o.label),
        h('span', { class: 'sx-optdetail', id: `${id}-d` }, o.detail),
        h('span', { class: 'sx-optswap', 'aria-hidden': 'true' }, 'Choose instead'),
        h('span', { class: 'sx-optcheck', 'aria-hidden': 'true' }, icon('check')),
      ),
      h('div', { class: 'sx-optwhy', hidden: !on }, on ? whyContent(v, o, forwardButton(i, chosen, next)) : []),
    );
  });

  box.replaceChildren(
    h(
      'div',
      { class: 'sx-qhead' },
      // The decision's tile and name on a line of their own, then the question at full width: the tile sits
      // in the same place for a one-line question and a two-line one.
      h(
        'p',
        { class: 'sx-qkicker' },
        h('span', { class: 'sx-qicon', 'aria-hidden': 'true' }, icon(VAR_ICON[v.id])),
        h('span', { class: 'sx-qname' }, v.label),
        h('span', { class: 'sx-qcount' }, `Decision ${i + 1} of ${VARS.length}`),
      ),
      h('h2', { id: 'q-h', tabindex: '-1' }, v.question),
      qimg(v.id),
    ),
    // The instruction comes before the options, where it is read before acting.
    h('p', { class: 'sx-hint' }, canHover() ? 'Point at an option to preview its effect on the scores, then choose one.' : 'Choose one to see its effect on the scores.'),
    h('fieldset', { class: `sx-opts${chosen ? ' decided' : ''}` }, h('legend', { class: 'visually-hidden' }, v.question), options),
    stepNav(i),
  );
}

/** Why the chosen option scores as it does: shown inside its own card. */
function whyContent(v, o, forward) {
  return [
    // The way forward first, in the card's own colour, lined up under the choice it follows; then the
    // explanation on its sheet, to read at any pace.
    h('div', { class: 'sx-optgo' }, forward),
    h(
      'div',
      { class: 'sx-optsheet' },
      h('h3', {}, 'Why it scores this way'),
      h('p', {}, o.rationale.why),
      h('p', { class: 'sx-optsrc' }, citeLinks(o.rationale.evidence), ' · ', h('a', { href: `./model.html#${v.id}-${o.id}` }, 'The full rule')),
    ),
  ];
}

/**
 * The way forward: Next, See your results, or Back to results. Once an option is chosen it sits inside that
 * card, beside where the choice was made; before that, it waits (disabled) under the options. There is
 * only ever one, marked .sx-fwd, which the phone dock copies.
 */
function forwardButton(i, chosen, next) {
  if (backToResults && isComplete(config)) {
    return h('button', { type: 'button', class: 'button sx-fwd', 'data-go': 'results' }, 'Back to results', icon('arrow-right'));
  }
  if (next) return h('button', { type: 'button', class: 'button sx-fwd', 'data-go': i + 1 }, h('span', {}, 'Next', h('span', { class: 'sx-navto' }, `: ${next.label}`)), icon('arrow-right'));
  return h('button', { type: 'button', class: 'button sx-fwd', 'data-go': 'results', disabled: !isComplete(config) }, 'See your results', icon('arrow-right'));
}

/**
 * Under the options: Back only. Next appears inside the chosen card once there is a choice, so before one
 * there is nothing to go forward to, and no greyed-out button to wonder about.
 */
function stepNav(i) {
  // On a laptop the way forward also sits in the bar at the foot of the decision panel (faded until there is
  // a choice), since the chosen card there holds no explanation or button. Phones hide this copy.
  const chosen = optionOf(VARS[i]);
  const next = VARS[i + 1];
  const fwd = chosen
    ? forwardButton(i, chosen, next)
    : h('button', { type: 'button', class: 'button', disabled: true }, next ? h('span', {}, 'Next', h('span', { class: 'sx-navto' }, `: ${next.label}`)) : 'See your results', icon('arrow-right'));
  fwd.classList.remove('sx-fwd'); // the phone dock copies the card's .sx-fwd, never this one
  fwd.classList.add('sx-navfwd');
  return h(
    'div',
    { class: 'sx-nav' },
    i > 0 ? h('button', { type: 'button', class: 'button button--quiet', 'data-go': i - 1 }, icon('arrow-left'), h('span', {}, 'Back', h('span', { class: 'sx-navto' }, `: ${VARS[i - 1].label}`))) : h('span'),
    fwd,
  );
}

/**
 * Why the current choice scores as it does, under the scores on a laptop ("Why the scores moved", which
 * opens over them). Phones read the same text in the chosen card instead.
 */
function renderWhy() {
  if (view === 'results') return;
  const v = VARS[view];
  const o = optionOf(v);
  $('ws-why').replaceChildren(
    ...(o
      ? [
          h('h3', {}, h('span', { class: 'ws-why-k' }, `Your choice · ${v.label}`), h('span', { class: 'ws-why-o' }, o.label)),
          h('p', {}, o.rationale.why),
          h('p', { class: 'sx-optsrc' }, citeLinks(o.rationale.evidence), ' · ', h('a', { href: `./model.html#${v.id}-${o.id}` }, 'The full rule')),
        ]
      : [h('p', { class: 'ws-why-empty' }, 'Choose an option to see why it moves the scores, with its sources.')]),
  );
}

/**
 * Where the notes ("below the scale") and the warnings live. In the workspace they are in "Why the scores
 * moved"; on the scrolling page (phones, narrow or short windows) they go back inside the scores card, as
 * before, and the why box is not shown. Moved, not copied, so each id stays unique.
 */
function placeNotes() {
  const under = $('meter-under');
  const events = $('events');
  if (WORKSPACE.matches) {
    $('ws-more-body').append(under, events);
  } else {
    document.querySelector('#meter-wrap .sx-axis').before(under);
    $('meter-wrap').append(events);
  }
}

/** "Read why" opens the explanation over the scores; "Back to scores" or Escape closes it. */
function wireWhy() {
  placeNotes();
  WORKSPACE.addEventListener('change', placeNotes);
  const right = document.querySelector('.ws-right');
  const btn = document.querySelector('.ws-more-toggle');
  const set = (open) => {
    right.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => set(!right.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && right.classList.contains('is-open')) {
      set(false);
      btn.focus();
    }
  });
}

/** Page position of an element's layout box, ignoring any transform a glide is still playing. */
function layoutTop(el) {
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y - window.scrollY;
}

/**
 * After a choice the page does not move to follow it; the card opened where it was clicked. The only
 * nudge: if the click was so low on the screen that the in-card Next landed below the fold (or under the
 * phone dock), scroll just enough to show it, and never so far that the card's top leaves the screen.
 */
function wireStep() {
  const box = $('step');
  box.addEventListener('change', (e) => {
    if (e.target.matches('input[type="radio"]')) choose(e.target.name, e.target.value);
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b || b.disabled) return;
    const to = b.dataset.go;
    if (to === 'results') backToResults = false;
    go(to === 'results' ? 'results' : Number(to));
  });

  // Preview: pointing at (or tabbing to) an option shows on the meter where each score would go.
  let previewing = null;
  const preview = (label) => {
    const optId = label?.dataset.opt ?? null;
    if (optId === previewing) return;
    previewing = optId;
    const v = VARS[view];
    if (!optId || config[v.id] === optId) return renderMeter();
    renderMeter(evaluate(model, { ...config, [v.id]: optId }));
  };
  if (canHover()) {
    // Over a card: preview it. In the gap between two cards: keep the last preview, so moving from one
    // card to the next does not clear and redraw. Anywhere else in the step, or out of it: clear.
    box.addEventListener('pointerover', (e) => {
      const card = e.target.closest('.sx-opt');
      if (card) preview(card);
      else if (!e.target.closest('.sx-opts')) preview(null);
    });
    box.addEventListener('pointerleave', () => preview(null));
  }
  box.addEventListener('focusin', (e) => {
    if (e.target.matches('.sx-opt input')) preview(e.target.closest('.sx-opt'));
  });
  box.addEventListener('focusout', () => preview(null));
  // After a choice the meter shows the real move; forget the preview so pointing again re-previews.
  box.addEventListener('change', () => (previewing = null));
}

// ---------------------------------------------------------------- The meter

function buildMeter() {
  $('meter').replaceChildren(
    ...IND.map((ind) =>
      h(
        'li',
        // The rows move in a quick cascade, top to bottom, so the eye can follow the change.
        { class: 'sx-row', 'data-k': ind.key, style: `animation-delay:${IND.indexOf(ind) * 30}ms` },
        h('span', { class: 'sx-rowicon' }, icon(IND_ICON[ind.key])),
        h('span', { class: 'sx-rowname', title: ind.name }, ind.short),
        h(
          'span',
          { class: 'sx-track', 'aria-hidden': 'true' },
          barParts(IND.indexOf(ind) * 30),
          h('span', { class: 'sx-ghost' }),
        ),
        // The shown score, and under a capped 0 the true total, so a −25 never reads like a −5.
        h('span', { class: 'sx-val' }, h('span', { class: 'sx-n num' }), h('span', { class: 'sx-true num' })),
        h('span', { class: 'sx-delta num' }),
      ),
    ),
  );
}

/** Counts a number from its shown value to the new one; instant under reduced motion. */
function countTo(el, to, duration = 420) {
  const from = Number(el.dataset.v ?? to);
  el.dataset.v = String(to);
  if (from === to || reduced()) {
    el.textContent = String(to);
    return;
  }
  const start = performance.now();
  const tick = (t) => {
    if (el.dataset.v !== String(to)) return; // a newer change took over
    const p = Math.min(1, (t - start) / duration);
    el.textContent = String(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Draws the meter for the current result. `ghost` overlays a preview (where each score would go).
 * `animate` is set only by an actual choice: it plays the flash on the rows that moved. Redraws for a
 * preview or for clearing one never replay it, or pointing at the cards would make the meter flicker.
 */
function renderMeter(ghost = null, { animate = false } = {}) {
  for (const ind of IND) {
    const row = $('meter').querySelector(`[data-k="${ind.key}"]`);
    const score = result.scores[ind.key];
    const raw = result.raw[ind.key];
    row.classList.remove('low', 'mid', 'high', 'previewing');
    row.classList.add(bandClass(score));
    setBar(row.querySelector('.sx-track'), score, raw);

    const val = row.querySelector('.sx-val');
    countTo(val.querySelector('.sx-n'), score);
    val.querySelector('.sx-true').textContent = raw < 0 ? signed(raw) : '';
    val.classList.toggle('under', raw < 0);
    val.title = raw < 0 ? `True total ${signed(raw)}: ${-raw} below the bottom of the scale` : '';

    const delta = row.querySelector('.sx-delta');
    const g = row.querySelector('.sx-ghost');
    if (ghost) {
      // Preview: a dashed outline of the bar the option would give (from the baseline to the would-be
      // score), coloured by where it would end up, and the size of the move beside the score.
      const to = ghost.scores[ind.key];
      const d = ghost.raw[ind.key] - raw;
      row.classList.toggle('previewing', d !== 0 && to !== B);
      g.style.left = `${Math.min(B, to)}%`;
      g.style.width = `${Math.abs(to - B)}%`;
      g.className = `sx-ghost ${to > B ? 'up' : 'down'}`;
      delta.className = `sx-delta num preview ${d > 0 ? 'up' : d < 0 ? 'down' : ''}`;
      delta.textContent = d ? signed(d) : '';
      continue;
    }
    // The ghost keeps its place and fades out (the row is no longer .previewing).
    const moved = previous ? raw - previous.raw[ind.key] : 0;
    delta.className = `sx-delta num ${moved > 0 ? 'up' : moved < 0 ? 'down' : ''}`;
    delta.textContent = moved ? signed(moved) : '';
    if (!animate) continue;
    row.classList.remove('flash');
    if (moved && !reduced()) {
      void row.offsetWidth; // restart the flash, so two quick choices both show
      row.classList.add('flash');
    }
  }
  renderDock();
  renderUnder($('meter-under'));
}

/**
 * Scores are capped at 0, so a capped 0 hides how far the true total fell. This names every indicator
 * below the scale, worst first, above the scores (Charm's banner, carried into the redesign).
 */
function renderUnder(box) {
  const under = IND.filter((i) => result.raw[i.key] < 0).sort((a, b) => result.raw[a.key] - result.raw[b.key]);
  const key = under.map((i) => `${i.key}${result.raw[i.key]}`).join();
  if (box.dataset.key === key) return;
  const appeared = !box.dataset.key && under.length > 0 && box.dataset.key !== undefined;
  box.dataset.key = key;
  box.hidden = under.length === 0;
  if (!under.length) return box.replaceChildren();
  const n = under.length;
  box.replaceChildren(
    h('span', { class: 'sx-under-icon' }, icon('arrow-down-to-line')),
    h(
      'div',
      {},
      h('strong', {}, n === 1 ? '1 indicator falls below the scale' : `${n} indicators fall below the scale`),
      h('ul', {}, under.map((i) => h('li', {}, h('span', {}, i.short), h('b', { class: 'num' }, signed(result.raw[i.key]))))),
      h('p', {}, 'Scores stop at 0, so each shows as 0. The number is its true total.'),
    ),
  );
  if (appeared && !reduced()) box.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_OUT });
}

/** Interactions that fired and warnings that apply, under the meter: the moments two choices combine. */
function renderEvents() {
  const fired = result.fired.filter((f) => f.kind === 'interaction');
  const before = new Set((previous?.fired ?? []).map((f) => f.id));
  const flagsBefore = new Set((previous?.flags ?? []).map((f) => f.id));

  if (previous && !reduced()) {
    for (const f of fired.filter((x) => !before.has(x.id))) {
      for (const key of Object.keys(f.effects)) {
        const row = $('meter').querySelector(`[data-k="${key}"]`);
        row.classList.remove('hit');
        void row.offsetWidth;
        row.classList.add('hit');
      }
    }
  }

  const items = [
    ...fired.map((f) => {
      const it = model.interactions.find((x) => x.id === f.id);
      return h(
        'li',
        { class: `sx-event int${previous && !before.has(f.id) ? ' new' : ''}` },
        icon('zap'),
        h('div', {}, h('strong', {}, `${it.id} · ${it.title}`), h('span', { class: 'sx-event-note' }, `${f.label}: ${effectText(f.effects)}`)),
      );
    }),
    ...result.flags.map((f) => {
      // The warning's full text and sources open in place, so the law behind it is readable mid-setup.
      const more = h(
        'details',
        { class: 'sx-why', open: openFlags.has(f.id) },
        h('summary', {}, 'Why it’s a warning'),
        h('p', {}, f.body),
        h('p', { class: 'small' }, citeLinks(f.evidence)),
      );
      more.addEventListener('toggle', () => (more.open ? openFlags.add(f.id) : openFlags.delete(f.id)));
      return h(
        'li',
        { class: `sx-event flag${previous && !flagsBefore.has(f.id) ? ' new' : ''}` },
        icon('triangle-alert'),
        h(
          'div',
          {},
          h('strong', {}, h('span', { class: 'visually-hidden' }, 'Warning: '), f.title),
          h('span', { class: 'sx-event-note' }, 'A legal or ethical warning. It does not change the scores.'),
          more,
        ),
      );
    }),
  ];
  $('events').replaceChildren(
    items.length
      ? h('ul', {}, items)
      : h('p', { class: 'sx-quiet' }, 'Some pairs of choices change each other’s effects, and some run into a law. When yours do, it shows here.'),
  );
}

// Phones: a strip of the eight scores fixed to the bottom while the meter itself is out of view.
function renderDock() {
  $('dock-scores').replaceChildren(
    ...IND.map((ind) =>
      h(
        'span',
        { class: `sx-dockitem ${result.raw[ind.key] > B ? 'above' : result.raw[ind.key] < B ? 'below' : ''}`, title: ind.short },
        icon(IND_ICON[ind.key]),
        h('b', { class: 'num' }, result.scores[ind.key], underNote(result.raw[ind.key])),
      ),
    ),
  );
}

let meterInView = false;
function syncDock() {
  // Before the first choice the dock would only repeat the starting 50s, and cover the first option.
  const nothingChosen = VARS.every((v) => !config[v.id]);
  $('dock').classList.toggle('away', meterInView || view === 'results' || nothingChosen);
  syncDockNext();
}

/**
 * On a phone a long explanation can push Next below the screen. While the page's own Next is out of
 * view (or under the dock), the dock carries a copy of it, so the next move is always one tap away.
 */
function syncDockNext() {
  const btn = $('dock-next');
  const dock = $('dock');
  const fwd = view === 'results' ? null : $('step').querySelector('.sx-fwd');
  let need = false;
  if (fwd && !fwd.disabled && !dock.classList.contains('away') && getComputedStyle(dock).display !== 'none') {
    // Layout position, not the drawn one: the button may still be gliding into place.
    const top = layoutTop(fwd);
    need = top < 0 || top + fwd.offsetHeight > window.innerHeight - dock.offsetHeight;
  }
  if (need) {
    const label = fwd.textContent.trim();
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }
  if (need === !btn.hidden) return;
  btn.hidden = !need;
  if (need && !reduced()) btn.animate([{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: EASE_OUT });
}

function watchDock() {
  $('dock').replaceChildren(
    // The scores repeat the meter for sighted readers; assistive tech already has the meter itself.
    h('div', { id: 'dock-scores', class: 'sx-dockscores', 'aria-hidden': 'true' }),
    h('button', { type: 'button', id: 'dock-next', class: 'sx-docknext', hidden: true }, 'Next', icon('arrow-right')),
  );
  $('dock-next').addEventListener('click', () => $('step').querySelector('.sx-fwd')?.click());
  let queued = false;
  addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        syncDockNext();
      });
    },
    { passive: true },
  );
  addEventListener('resize', syncDockNext, { passive: true });
  new IntersectionObserver(
    ([entry]) => {
      meterInView = entry.isIntersecting;
      syncDock();
    },
    { threshold: 0.15 },
  ).observe($('meter-wrap'));
}

// ---------------------------------------------------------------- Results

function ruleName(f) {
  if (f.kind === 'interaction') return `${f.id} ${model.interactions.find((x) => x.id === f.id).title}`;
  const v = VARS.find((x) => f.id.startsWith(`${x.id}-`));
  return `${v.label}: ${f.label}`;
}

function summary() {
  const s = result.scores;
  const ranked = [...IND].sort((a, b) => s[b.key] - s[a.key]);
  const gains = ranked.filter((i) => s[i.key] > model.baseline);
  const losses = ranked.filter((i) => s[i.key] < model.baseline).reverse();
  const names = (list) => list.map((i) => i.short.toLowerCase()).join(' and ');
  let line;
  if (gains.length && losses.length) line = `${cap(names(gains.slice(0, 2)))} ${gains.length > 1 ? 'rise' : 'rises'}, at the cost of ${names(losses.slice(0, 2))}.`;
  else if (losses.length) line = `Nothing rises above ${model.baseline}; ${names(losses.slice(0, 2))} fall furthest.`;
  else line = `Nothing falls below ${model.baseline}.`;
  return { line, gains, losses };
}

/* The project's point, checked rather than claimed: across every possible setup, none scores above the starting
   point on all eight indicators, and none is the best on all eight. Worked out from the model, so the line stays
   true if a rule changes, and is not shown if it ever stops being true. */
const NO_WINNER = (() => {
  const keys = model.indicators.map((i) => i.key);
  const all = allConfigs(model).map((c) => evaluate(model, c).scores);
  const best = Object.fromEntries(keys.map((k) => [k, Math.max(...all.map((s) => s[k]))]));
  const allAbove = all.some((s) => keys.every((k) => s[k] > model.baseline));
  const bestAll = all.some((s) => keys.every((k) => s[k] === best[k]));
  const n = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][keys.length] ?? String(keys.length);
  return allAbove || bestAll
    ? null
    : `None of the ${all.length} possible setups scores above ${model.baseline} on all ${n} indicators, and none is the best on all ${n}: every setup gives something up.`;
})();

function renderResults() {
  const { line, gains, losses } = summary();
  $('results-h').textContent = line;

  const match = renderPresets();
  $('preset-match').replaceChildren(
    match
      ? h('p', {}, h('strong', {}, `This is the “${match.label}” preset. `), `${match.inspiredBy}. ${match.note}`, match.evidence ? [' ', citeLinks(match.evidence)] : null)
      : h('p', { class: 'muted' }, 'Your own combination. Compare it with the example setups below the scores.'),
  );
  $('no-winner').hidden = !NO_WINNER;
  if (NO_WINNER) $('no-winner').replaceChildren(icon('scale'), h('span', { text: NO_WINNER }));
  $('undo').hidden = !undo;
  if (undo) {
    $('undo').replaceChildren(
      `Loaded “${match?.label ?? 'the example'}” in place of your own choices. `,
      h('button', { type: 'button', class: 'sx-undobtn', 'data-undo': '' }, icon('rotate-ccw'), 'Undo'),
    );
  }
  renderCompare();

  // Tiles: one per indicator. Selecting one opens its calculation and marks the decisions behind it.
  $('tiles').replaceChildren(
    ...IND.map((ind) => {
      const score = result.scores[ind.key];
      const raw = result.raw[ind.key];
      return h(
        'button',
        { type: 'button', class: `sx-tile ${bandClass(score)}`, 'data-k': ind.key, 'aria-expanded': String(selectedTile === ind.key), 'aria-controls': 'calc' },
        h('span', { class: 'sx-tiletop' }, h('span', { class: 'sx-tileicon' }, icon(IND_ICON[ind.key])), h('span', { class: 'sx-tilename' }, ind.short)),
        h('span', { class: 'sx-tilescore' }, h('b', { class: 'num' }, score), h('span', { class: 'sx-band' }, band(score))),
        h('span', { class: 'sx-track sx-tilebar', 'aria-hidden': 'true' }, barParts()),
        raw < 0 ? h('span', { class: 'sx-below' }, `${-raw} below the scale`) : null,
      );
    }),
  );
  renderUnder($('results-under'));
  for (const tile of $('tiles').children) setBar(tile.querySelector('.sx-tilebar'), result.scores[tile.dataset.k], result.raw[tile.dataset.k]);
  renderCalc();

  const selShort = IND.find((i) => i.key === selectedTile)?.short;
  $('mine').replaceChildren(
    ...VARS.map((v, i) => {
      const n = selectedTile ? optionOf(v).effects[selectedTile] : 0;
      return h(
        'li',
        { class: n ? 'lit' : '' },
        h('span', { class: 'sx-mineicon' }, icon(VAR_ICON[v.id])),
        h('span', { class: 'sx-minetext' }, h('span', { class: 'sx-minelabel' }, v.label), h('strong', {}, optionOf(v).label)),
        n ? h('span', { class: `sx-push num ${n > 0 ? 'up' : 'down'}` }, `${signed(n)} ${selShort}`) : null,
        h('button', { type: 'button', class: 'sx-change', 'data-change': i }, icon('pencil'), h('span', { class: 'sx-changeword' }, 'Change'), h('span', { class: 'visually-hidden' }, ` ${v.label}`)),
      );
    }),
  );

  const fired = result.fired.filter((f) => f.kind === 'interaction');
  $('int-h').replaceChildren(icon('zap', 'amber'), `Interactions · ${fired.length} of ${model.interactions.length} active`);
  $('interactions').replaceChildren(
    fired.length
      ? h(
          'ul',
          { class: 'sx-list' },
          fired.map((f) => {
            const it = model.interactions.find((x) => x.id === f.id);
            return h(
              'li',
              {},
              h('strong', {}, `${it.id} · ${it.title}`),
              h('p', { class: 'sx-eff num' }, effectText(f.effects)),
              h('details', {}, h('summary', {}, 'Why'), h('p', {}, it.rationale.why), h('p', { class: 'small' }, citeLinks(it.rationale.evidence), ' · ', h('a', { href: `./model.html#${it.id}` }, 'The full rule'))),
            );
          }),
        )
      : h('p', { class: 'muted' }, 'None of the pairs of choices that change each other’s effects is selected.'),
  );

  $('flags-h').replaceChildren(icon('triangle-alert', 'harm'), `Warnings · ${result.flags.length}`);
  $('flags').replaceChildren(
    result.flags.length
      ? h('ul', { class: 'sx-list' }, result.flags.map((f) => h('li', {}, h('strong', {}, f.title), h('p', {}, f.body), h('p', { class: 'small' }, citeLinks(f.evidence)))))
      : h('p', { class: 'muted' }, 'No legal or ethical warning for this combination. That does not make it right: check the scores.'),
  );

  $('who-h').replaceChildren(icon('users', 'action'), 'Who gains, who pays');
  const item = (i) => h('li', {}, h('strong', {}, `${i.short} ${result.scores[i.key]}`), ` · ${cap(i.who)}.`);
  $('who').replaceChildren(
    h(
      'div',
      {},
      h('h4', { class: 'sx-gainhead' }, `Gains · above ${model.baseline}`),
      gains.length ? h('ul', { class: 'sx-wholist' }, gains.map(item)) : h('p', { class: 'muted' }, 'No indicator is above the baseline.'),
    ),
    h(
      'div',
      {},
      h('h4', { class: 'sx-pay' }, `Pays · below ${model.baseline}`),
      losses.length ? h('ul', { class: 'sx-wholist' }, losses.map(item)) : h('p', { class: 'muted' }, 'No indicator is below the baseline.'),
    ),
  );

  $('share-h').replaceChildren(icon('share-2', 'action'), 'Share this setup');
}

function renderCalc() {
  const box = $('calc');
  const ind = IND.find((i) => i.key === selectedTile);
  box.hidden = !ind;
  if (!ind) return box.replaceChildren();
  const score = result.scores[ind.key];
  const raw = result.raw[ind.key];
  const parts = result.fired.filter((f) => f.effects[ind.key]).map((f) => ({ f, n: f.effects[ind.key] }));
  box.replaceChildren(
    h(
      'div',
      { class: 'sx-calc-about' },
      h('h4', {}, icon(IND_ICON[ind.key]), `How ${ind.name} reaches ${score}`),
      h('p', { class: 'muted' }, ind.measures),
      h('p', { class: 'sx-calc-who' }, h('strong', {}, 'Who it affects most'), cap(ind.who), '.'),
    ),
    h(
      'table',
      { class: 'sx-table' },
      h('caption', { class: 'visually-hidden' }, `Calculation of ${ind.name}`),
      h('tbody', {}, [
        h('tr', {}, h('td', {}, 'Starting point for every indicator: a middle-of-the-road setup, not a campus without facial recognition'), h('td', { class: 'num' }, model.baseline)),
        ...parts.map(({ f, n }) => h('tr', {}, h('td', {}, h('a', { href: `./model.html#${f.id}` }, ruleName(f))), h('td', { class: `num ${n > 0 ? 'up' : 'down'}` }, signed(n)))),
        parts.length ? null : h('tr', {}, h('td', { class: 'muted' }, 'No rule changes this indicator in this setup.'), h('td')),
        h('tr', { class: 'total' }, h('th', { scope: 'row' }, 'Total'), h('td', { class: 'num' }, raw < 0 ? `−${-raw}` : raw)),
        raw !== score ? h('tr', {}, h('td', {}, raw < 0 ? `Shown as ${score}, ${-raw} below the scale: scores are capped at 0–100.` : `Shown as ${score}: scores are capped at 0–100.`), h('td', { class: 'num' }, score)) : null,
      ]),
    ),
  );
}

function wireResults() {
  $('tiles').addEventListener('click', (e) => {
    const t = e.target.closest('[data-k]');
    if (!t) return;
    const key = t.dataset.k;
    selectedTile = selectedTile === key ? null : key;
    renderResults();
    if (selectedTile) {
      enter($('calc').querySelectorAll('tr'), { x: -10, y: 0, delay: 90, stagger: 45, duration: 280 });
      enter($('mine').querySelectorAll('.sx-push'), { x: 8, y: 0, scale: 0.9, delay: 120, stagger: 45, duration: 260 });
    }
    document.querySelector(`.sx-tile[data-k="${key}"]`).focus({ preventScroll: true });
  });
  $('mine').addEventListener('click', (e) => {
    const b = e.target.closest('[data-change]');
    if (!b) return;
    backToResults = true;
    go(Number(b.dataset.change));
  });
  $('restart').replaceChildren(icon('rotate-ccw'), 'Start over');
  $('undo').addEventListener('click', (e) => {
    if (e.target.closest('[data-undo]')) undoPreset();
  });
  $('compare').addEventListener('click', (e) => {
    const b = e.target.closest('[data-preset]');
    if (b) loadPreset(model.presets.find((x) => x.id === b.dataset.preset));
  });
  $('restart').addEventListener('click', () => {
    undo = null;
    config = {};
    result = evaluate(model, config);
    selectedTile = null;
    backToResults = false;
    writeAddress();
    go(0);
  });
  $('copy').replaceChildren(icon('copy'), 'Copy link');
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
}

// ---------------------------------------------------------------- Address, announcements, main

function writeAddress() {
  const url = new URL(location.href);
  url.search = isComplete(config) ? configToSearch(config, model) : '';
  history.replaceState(null, '', url);
  $('share-url').value = url.href;
}

function announce() {
  if (!previous) return;
  const changed = IND.filter((i) => previous.raw[i.key] !== result.raw[i.key]).map((i) => {
    const d = result.raw[i.key] - previous.raw[i.key];
    const now = result.raw[i.key];
    const below = now < 0 ? `, ${-now} below the scale` : '';
    return `${i.short} ${result.scores[i.key]}${below} (${d > 0 ? 'up' : 'down'} ${Math.abs(d)})`;
  });
  const newInts = result.fired.filter((f) => f.kind === 'interaction' && !previous.fired.some((p) => p.id === f.id));
  $('live').textContent = [changed.length ? `Scores updated: ${changed.join(', ')}.` : 'No score changed.', ...newInts.map((f) => `Interaction ${f.id} is now active.`)].join(' ');
}

function render() {
  const results = view === 'results';
  $('stage').hidden = results;
  $('results').hidden = !results;
  renderSteps();
  renderPresets();
  const changed = shown !== view;
  if (results) {
    renderResults();
    if (changed) animateResults();
  } else {
    renderStep();
    renderMeter();
    renderEvents();
    renderWhy();
    if (changed) animateStep(typeof shown === 'number' && view < shown ? -1 : 1);
  }
  shown = view;
  syncDock();
}

buildMeter();
wireStep();
wireWhy();
wireResults();
$('steps').addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (!b || b.disabled) return;
  const to = b.dataset.step;
  backToResults = to !== 'results' && isComplete(config);
  go(to === 'results' ? 'results' : Number(to));
});
writeAddress();
watchDock(); // builds the dock, which render() fills
render();
