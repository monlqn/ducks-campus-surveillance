// Home's opening: the walk up to the gate (a video the scroll plays), the first decision answered on the page,
// and the reset that only works for a password. Everything the visitor reads about the decision comes from
// js/model.js. Without script the film stands on its first frame and the decision shows its default heading.
import { model } from './model.js';
import { h } from './dom.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- The walk ----
   Live (script, no reduced motion): the section is several screens tall and its stage sticks while the scroll
   plays the clip, forward going down and back going up. The clip is fetched whole into memory first, because
   scrubbing needs every moment at once and a plain static server does not answer partial requests. */
function walk(root) {
  const video = root.querySelector('video');
  const lines = [...root.querySelectorAll('.hp-walk-line')];
  const five = root.querySelector('.hp-walk-five');
  const list = root.querySelector('[data-walk-decisions]');
  if (list) list.replaceChildren(...model.variables.map((v, i) => h('li', { style: `--i:${i}` }, h('strong', { text: v.label }), h('span', { text: v.question }))));
  if (reduce || !video) return;

  root.classList.add('is-live');
  const phone = matchMedia('(max-width: 900px)').matches;
  let ready = false;
  fetch(phone ? './video/gate-walk-960.mp4' : './video/gate-walk-1600.mp4')
    .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
    .then((b) => {
      video.src = URL.createObjectURL(b);
      video.addEventListener('loadeddata', () => { ready = true; request(); }, { once: true });
    })
    .catch(() => {}); // no clip: the first frame stays, and the words still change with the scroll

  const END = 0.74; // the clip plays over the first three quarters; the last quarter dims it for the decisions
  let target = 0;
  let shown = 0;
  let raf = 0;
  const frame = () => {
    raf = 0;
    const r = root.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    root.style.setProperty('--p', p.toFixed(4));
    root.style.setProperty('--dim', (Math.min(1, Math.max(0, (p - END) / 0.16)) * 0.74).toFixed(3));
    target = Math.min(1, p / END);
    // ease toward the scroll, so a jerky wheel still walks smoothly
    shown += (target - shown) * 0.22;
    if (Math.abs(target - shown) < 0.002) shown = target;
    root.style.setProperty('--t', shown.toFixed(4));
    if (ready) {
      const t = shown * (video.duration - 0.05);
      if (Math.abs(video.currentTime - t) > 0.01) video.currentTime = t;
    }
    const at = p < 0.12 ? 0 : p < 0.34 ? 1 : p < 0.54 ? 2 : p < END ? 3 : 4;
    lines.forEach((l) => l.classList.toggle('is-on', Number(l.dataset.at) === at));
    five?.classList.toggle('is-on', at === 4);
    if (shown !== target) request();
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  frame();
}

/* ---- The close: one backdrop, a second walk (css/home.css "The close") ----
   Live (motion allowed, a screen big enough to hold the presentation): the steps lie over each other on the pinned
   lake and the scroll along .hp-cwalk-run moves from the guiding question (its words lighting as you go) to our
   presentation on the dimmed lake; then the group scrolls up over the same water and every shade lifts from it.
   Not live: the parts scroll over the pinned lake one after the other, the lake dimming under the presentation,
   and the word moment lights the question by itself. data-split and data-range (the walk's length in pixels) let
   the page's menu find the steps. */
const SPLIT = 0.42; // the question has the walk's first part; the presentation the rest
function closingWalk(root) {
  const steps = [...root.querySelectorAll('.hp-cwalk-step')];
  const run = root.querySelector('.hp-cwalk-run');
  const show = root.querySelector('.hp-cwalk-show');
  const group = root.querySelector('.hp-film');
  const video = root.querySelector('.hp-player-video');
  const live = !reduce && matchMedia('(min-width: 64rem) and (min-height: 40rem)').matches;
  if (live) {
    root.classList.add('is-live');
    root.dataset.split = String(SPLIT);
    steps.forEach((s) => { s.dataset.start = s.dataset.at === '1' ? String(SPLIT + 0.08) : '0'; });
  }

  let raf = 0;
  const frame = () => {
    raf = 0;
    // while the video is fullscreen the walk holds still: the window's new height changes every svh length above
    // it, and reading the scroll then would turn the walk away from the presentation and pause it (and Chrome
    // leaves fullscreen when its element is hidden)
    if (held) return;
    const r = root.getBoundingClientRect();
    if (!live) {
      // the lake dims while the presentation fills the screen's middle, and a little for the group
      const sr = show.getBoundingClientRect();
      const gr = group.getBoundingClientRect();
      const mid = innerHeight / 2;
      const dim = sr.top < mid && sr.bottom > mid ? 0.55 : 0;
      root.style.setProperty('--dim', String(dim));
      root.style.setProperty('--shade', gr.top < mid ? '0' : '1'); // the group lies on the clear lake
      return;
    }
    const range = Math.max(1, run.offsetHeight);
    root.dataset.range = String(range);
    const p = Math.min(1, Math.max(0, -r.top / range));
    lastP = p;
    lastIn = r.top <= 1 && -r.top <= range + 1; // inside the pinned walk
    // how far the group has come up over the lake, 0 to 1
    const g = Math.min(1, Math.max(0, (-r.top - range) / innerHeight));
    root.style.setProperty('--walk', p.toFixed(4)); // not --p: the parts' and the player's lines use that name
    const presDim = Math.min(1, Math.max(0, (p - SPLIT + 0.06) / 0.12)) * 0.55; // a lighter dim: the lake still reads
    // the group lies on the clear lake: the dim and the question's shade both lift as it comes up
    root.style.setProperty('--dim', (presDim * (1 - g)).toFixed(3));
    root.style.setProperty('--shade', (1 - g).toFixed(3));
    const at = p < SPLIT ? 0 : -r.top < range + innerHeight * 0.25 ? 1 : 2;
    steps.forEach((s) => s.classList.toggle('is-on', Number(s.dataset.at) === at));
    if (at !== 1) leaveTheatre(false);
    // the question's words light from when it rises into view until just before the walk turns
    const words = root.querySelectorAll('.hp-q-text .w');
    const lit = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / (innerHeight * 0.5 + range * SPLIT * 0.8)));
    words.forEach((w, i) => w.classList.toggle('on', i < Math.round(lit * words.length)));
    // the presentation never plays on where it cannot be seen
    if (video && !video.paused && at !== 1) video.pause();
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  // A change of the window's size (F11, maximising, a tablet turned, the video going fullscreen) changes every svh
  // length above and inside the walk while the scroll stays where it was, so the same scroll would read as another
  // point of the walk: the question instead of the presentation, which would then pause. So the walk holds still
  // through the change, and once the window has settled, the scroll returns to the same point of the walk.
  let lastP = 0;
  let lastIn = false;
  let held = false;
  let heldAt = 0;
  let heldIn = false;
  let settleTimer = 0;
  const fullscreen = () => document.fullscreenElement || document.webkitFullscreenElement;
  const hold = () => {
    if (held) return;
    held = true;
    heldAt = lastP;
    heldIn = lastIn;
  };
  const release = () => {
    if (!held || fullscreen()) return; // the video's own fullscreen holds until it ends
    if (live && heldIn) {
      const top = root.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + heldAt * Math.max(1, run.offsetHeight), behavior: 'instant' });
    }
    held = false;
    request();
  };
  const settle = (ms) => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(release, ms);
  };
  addEventListener('resize', () => { hold(); settle(150); });
  const onFullscreen = () => {
    hold();
    if (fullscreen()) clearTimeout(settleTimer);
    else settle(600);
  };
  addEventListener('fullscreenchange', onFullscreen);

  // Theatre: once the presentation plays, the lake goes almost dark and the picture grows (css/home.css). It stays
  // through a pause, so a slide can be read, and ends when the video ends, the walk turns away, Escape is pressed or
  // the dark around the picture is clicked
  let theatre = false;
  function leaveTheatre(ask = true) {
    if (!theatre) return;
    theatre = false;
    root.classList.remove('is-theatre');
    if (ask) request();
  }
  if (live && video) {
    video.addEventListener('play', () => {
      if (theatre) return;
      theatre = true;
      root.classList.add('is-theatre');
      request();
    });
    video.addEventListener('ended', () => leaveTheatre());
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !fullscreen()) leaveTheatre(); });
    show.addEventListener('click', (e) => { if (!e.target.closest('.hp-player, .hp-parts')) leaveTheatre(); });
  }
  addEventListener('webkitfullscreenchange', onFullscreen);
  root.addEventListener('words-ready', request);
  frame();
}

/* ---- The first decision ---- */
const INDICATOR = Object.fromEntries(model.indicators.map((i) => [i.key, i.short]));
const firstSentence = (t) => t.split(/(?<=[.!?])\s/)[0];

function decide(root) {
  const v = model.variables[0];
  const q = root.querySelector('[data-decide-q]');
  const opts = root.querySelector('[data-decide-opts]');
  const out = root.querySelector('[data-decide-out]');
  const card = root.querySelector('[data-decide-card]');
  if (!v || !q || !opts || !out || !card) return;
  q.textContent = v.question;
  const buttons = v.options.map((o) =>
    h('button', { type: 'button', class: 'hp-decide-opt', 'aria-pressed': 'false', 'data-id': o.id },
      h('strong', { text: o.label }), h('span', { text: o.detail }), h('em', { text: 'Choose this' })));
  opts.replaceChildren(...buttons);

  const show = (o) => {
    buttons.forEach((b) => {
      const on = b.dataset.id === o.id;
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('em').textContent = on ? 'Chosen' : 'Choose this instead';
    });
    opts.classList.add('has-pick');
    const rows = Object.entries(o.effects).sort((a, b) => b[1] - a[1]);
    const max = Math.max(...rows.map(([, d]) => Math.abs(d)), 1);
    card.replaceChildren(
      h('div', { class: 'hp-decide-why' },
        h('h3', { text: 'What this choice does' }),
        h('p', { text: firstSentence(o.rationale.why) }),
        h('p', { class: 'hp-decide-note', text: 'Hypothetical effects of this one choice in the model, before the other four decisions.' }),
        h('a', { class: 'button hp-decide-go', href: `./simulator.html?${v.id}=${o.id}&step=2` }, 'Make the other four decisions'),
      ),
      h('ul', { class: 'hp-decide-rows', 'aria-label': 'Effect of this choice on each indicator' },
        ...rows.map(([k, d], n) =>
          h('li', { style: `--n:${n}` },
            h('span', { text: INDICATOR[k] ?? k }),
            h('span', { class: 'hp-decide-track', 'aria-hidden': 'true' },
              h('b', { class: d > 0 ? 'up' : 'down', style: `--w:${(Math.abs(d) / max) * 50}%` })),
            h('em', { text: `${d > 0 ? '+' : '−'}${Math.abs(d)}` }),
          )),
      ),
    );
    out.classList.remove('is-open');
    requestAnimationFrame(() => requestAnimationFrame(() => out.classList.add('is-open')));
  };
  opts.addEventListener('click', (e) => {
    const b = e.target.closest('.hp-decide-opt');
    const o = b && v.options.find((x) => x.id === b.dataset.id);
    if (o) show(o);
  });
}

/* ---- Try it: the password resets to a new one, the face refuses ---- */
function tryReset(root) {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789#!?$';
  const pw = root.querySelector('[data-try-row="password"]');
  const face = root.querySelector('[data-try-row="face"]');
  pw?.querySelector('[data-try-reset]').addEventListener('click', () => {
    const val = pw.querySelector('[data-try-val]');
    const make = () => Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    let n = reduce ? 9 : 0;
    const roll = () => {
      val.textContent = make();
      if (++n < 10) setTimeout(roll, 45);
      else {
        pw.classList.add('is-done');
        pw.querySelector('[data-try-note]').textContent = 'Changed. The old password is worthless now.';
      }
    };
    roll();
  });
  face?.querySelector('[data-try-reset]').addEventListener('click', () => {
    face.classList.remove('is-refused');
    void face.offsetWidth; // restart the shake
    face.classList.add('is-refused');
    face.querySelector('[data-try-note]').textContent = 'Not possible. A face cannot be changed the way a password can.';
  });
}

export default function mount() {
  const w = document.querySelector('[data-walk]');
  if (w) walk(w);
  const c = document.querySelector('[data-cwalk]');
  if (c) closingWalk(c);
  const d = document.querySelector('.hp-decide');
  if (d) decide(d);
  const t = document.querySelector('[data-try]');
  if (t) tryReset(t);
}
