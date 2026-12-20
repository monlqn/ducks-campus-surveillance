// Home page: the group's members (js/team.js), the hero's counts, and pieces read off the real model
// (js/model.js through js/engine.js): the hero's meter at the Balanced setup, and the people affected
// (model.stakeholders and each decision's reaches).
import { group, members, presentation } from './team.js';
import { model } from './model.js';
import { evaluate } from './engine.js';
import { h, signed } from './dom.js';
import { avatar, memberId, personName, workList } from './people.js';
import { icon } from './icons.js';
import { references } from './references.js';

const IND_ICON = { EQ: 'scale', GV: 'landmark', FO: 'wallet', CE: 'leaf', PR: 'lock', SA: 'eye-off', CS: 'shield', EF: 'target' };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The members, alphabetical as in js/team.js: each becomes a card (circle, name with the surname leading, main work) that opens their own
// card of full contributions on References.
const list = document.getElementById('members');
function memberCard(m) {
  return h(
    'a',
    // The accessible name says where the card goes; copying the section copies only what is on screen.
    { class: 'crew-card', href: `./references.html#${memberId(m)}`, 'aria-label': `${m.name}: ${m.work.map((w) => w.text).join(', ')}. Full contributions on References` },
    avatar(m),
    h('div', { class: 'crew-card-text' }, personName(m.name), workList(m)),
    h('span', { class: 'crew-card-go' }, icon('arrow-right')),
  );
}
if (list) list.replaceChildren(...members.map((m) => h('li', {}, memberCard(m))));

/* ---- The lake film: the painting at the end of the page, moving (fifteen seconds, its first and last frame the
   painting, so it loops without a seam; the ducks stay on the water, the tree, reeds and lake move in a breeze). The painting itself stays in the page underneath: it is what shows
   without script and under reduced motion. The film loads as the scene nears the screen, plays only while it is
   on screen, and carries a pause button that stays paused until pressed again. ---- */
function lakeFilm(scene) {
  if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const phone = matchMedia('(max-width: 900px)').matches;
  const video = h('video', { class: 'hp-crew-scene-media hp-crew-film', muted: true, loop: true, playsinline: true, preload: 'none', 'aria-hidden': 'true' });
  video.muted = true; // the attribute alone does not satisfy every browser's autoplay rule
  const button = h('button', { class: 'hp-crew-pause', type: 'button', 'aria-label': 'Pause the lake film' }, icon('pause'));
  let held = false; // the visitor paused it
  let seen = false;
  const play = () => { if (!held && seen) video.play().catch(() => {}); };
  button.addEventListener('click', () => {
    held = !held;
    if (held) video.pause(); else play();
    button.setAttribute('aria-label', held ? 'Play the lake film' : 'Pause the lake film');
    button.replaceChildren(icon(held ? 'play' : 'pause'));
  });
  video.addEventListener('playing', () => scene.classList.add('is-playing'), { once: true });
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !video.src) {
      video.src = phone ? './video/lake-water-1280.mp4' : './video/lake-water-1920.mp4';
      scene.querySelector('.hp-crew-scene-media').after(video);
      scene.append(button);
    }
    if (seen) play(); else video.pause();
  }, { rootMargin: '200px 0px' }).observe(scene);
}
lakeFilm(document.querySelector('.hp-crew-scene'));

/* ---- The presentation (css/home.css, "Our presentation"): a play button over the cover, and the five parts under
   the picture from js/team.js. A part opens the video there and plays it. As the video plays, the scan line along
   the viewfinder's top fills with the whole video, the part playing is marked current, and its own line fills
   with that part. Nothing plays by itself. ---- */
function presentationPlayer(video, list) {
  if (!video || !list) return;
  const { parts, length } = presentation;
  const scan = video.parentElement.querySelector('.hp-player-scan');
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const byName = new Map(members.map((m) => [m.name, m]));

  // The cover: the browser's controls come in once the video starts, so the first look is the frame itself.
  const cover = h('button', { type: 'button', class: 'hp-player-play', 'aria-label': `Play the presentation, ${clock(length)}` },
    h('span', { class: 'hp-player-cta' },
      h('span', { class: 'hp-player-ring' }, icon('play')),
      h('span', { class: 'hp-player-label', 'aria-hidden': 'true', text: `Play the presentation · ${clock(length)}` })));
  video.controls = false;
  video.after(cover);
  const start = (at) => {
    // The file loads nothing until played (preload="none"), and a jump asked for before the video knows its own
    // length is dropped, so the jump waits for that.
    if (at !== undefined) {
      if (video.readyState >= 1) video.currentTime = at;
      else video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true });
    }
    cover.hidden = true;
    video.controls = true;
    video.play();
  };
  cover.addEventListener('click', () => start());
  video.addEventListener('play', () => {
    cover.hidden = true;
    video.controls = true;
  });

  // The five parts as the video's own timeline: each part's column is as wide as the part is long, so the tracks
  // under them join into one line across the film. Each presenter's face sits in a detection box that locks on (cyan)
  // while their part plays.
  const lines = [];
  const buttons = parts.map((part, i) => {
    const end = parts[i + 1]?.at ?? length;
    const member = byName.get(part.by);
    const line = h('span', { class: 'hp-part-line' });
    lines.push({ line, from: part.at, to: end });
    const button = h('button', { type: 'button', class: 'hp-part', 'aria-label': `${part.title}, presented by ${part.by}. Play from ${clock(part.at)}` },
      h('span', { class: 'hp-part-face', 'aria-hidden': 'true' }, member ? avatar(member) : null),
      h('span', { class: 'hp-part-at', 'aria-hidden': 'true', text: clock(part.at) }),
      h('span', { class: 'hp-part-title', 'aria-hidden': 'true', text: part.title }),
      personName(part.by, 'span', 'hp-part-by'),
      h('span', { class: 'hp-part-track', 'aria-hidden': 'true' }, line));
    button.addEventListener('click', () => start(part.at));
    return button;
  });
  list.style.setProperty('--cols', parts.map((part, i) => `${(parts[i + 1]?.at ?? length) - part.at}fr`).join(' '));
  list.replaceChildren(...buttons.map((b) => h('li', {}, b)));

  let current = -1;
  const show = () => {
    const t = video.currentTime;
    const total = Number.isFinite(video.duration) ? video.duration : length;
    scan.style.transform = `scaleX(${Math.min(1, t / total)})`;
    let now = 0;
    lines.forEach(({ line, from, to }, i) => {
      if (t >= from) now = i;
      line.style.setProperty('--p', Math.max(0, Math.min(1, (t - from) / (to - from))));
    });
    if (now !== current && (t > 0 || !video.paused)) {
      buttons[current]?.removeAttribute('aria-current');
      buttons[now].setAttribute('aria-current', 'true');
      current = now;
    }
  };
  video.addEventListener('timeupdate', show);
  video.addEventListener('seeked', show);
}
presentationPlayer(document.querySelector('.hp-player-video'), document.getElementById('video-parts'));

/* ---- The way in, floating (css/home.css): out once the first screen (the hero, with its own button) is scrolled past,
   away again while something it would cover is on screen: the video's frame (its corner mark, and its controls
   once it plays), the member cards and the footer. ---- */
function floatingWayIn(link) {
  if (!link || !('IntersectionObserver' in window)) return;
  link.append(h('span', { class: 'hp-float-go', 'aria-hidden': 'true' }, icon('arrow-right')));
  const covers = new Set(); // what it would cover is on screen
  const update = () => link.toggleAttribute('data-off', window.scrollY < window.innerHeight * 0.6 || covers.size > 0);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) covers.add(e.target);
      else covers.delete(e.target);
    }
    update();
  }, { rootMargin: '0px 0px -64px 0px' }); // a little before the button's own corner reaches them
  [document.querySelector('.hp-player'), document.getElementById('members'), document.querySelector('site-footer')]
    .filter(Boolean)
    .forEach((el) => io.observe(el));
  window.addEventListener('scroll', update, { passive: true });
  update();
}
floatingWayIn(document.querySelector('.hp-float'));

/* ---- The chapter bar (site.css .chapters): the part in the middle band of the screen is marked current, and on a
   narrow screen the bar scrolls sideways to keep it in view. ---- */
function chapterBar(nav) {
  if (!nav || !('IntersectionObserver' in window)) return;
  const links = [...nav.querySelectorAll('a')];
  const parts = links.map((a) => document.getElementById(a.hash.slice(1)));
  const bar = nav.querySelector('ol');
  const mark = (n) => {
    links.forEach((a, k) => (k === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (n < 0 || bar.scrollWidth <= bar.clientWidth) return;
    // moved at once: a smooth scroll here would cancel the page's own smooth jump to a part in Chrome
    bar.scrollLeft = links[n].parentElement.offsetLeft - 16;
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) mark(parts.indexOf(e.target));
  }, { rootMargin: '-40% 0px -55% 0px' });
  parts.forEach((p) => p && io.observe(p));
  // above the first part (the hero), nothing is current
  new IntersectionObserver(([e]) => { if (e.isIntersecting) mark(-1); }, { rootMargin: '-40% 0px -55% 0px' })
    .observe(document.querySelector('.hp-hero'));
}
chapterBar(document.getElementById('chapters'));

const groupName = document.getElementById('group-name');
if (groupName) groupName.textContent = group.name;

// The hero's three facts count the model itself, so they stay true when the model changes.
const counts = { variables: model.variables.length, indicators: model.indicators.length, references: Object.keys(references).length };
for (const el of document.querySelectorAll('[data-count]')) el.textContent = String(counts[el.dataset.count]);

const balanced = model.presets.find((p) => p.id === 'balanced') ?? { label: 'Balanced', config: model.defaults };
const { scores } = evaluate(model, balanced.config);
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

/* ---- The people affected: ten groups, one profile at a time ----
   What a group wants and risks is the group's own text; each decision that reaches it brings the line and the source
   from that decision's rules (model.stakeholders and each variable's reaches, js/model.js). */
const VAR_ICON = { consent: 'hand', coverage: 'cctv', retention: 'hourglass', review: 'scan-eye', storage: 'server' };
const people = document.querySelector('[data-people]');
if (people) {
  const pick = people.querySelector('.hp-pick');
  const profile = people.querySelector('.hp-profile');
  const show = (id) => {
    const s = model.stakeholders.find((x) => x.id === id);
    for (const b of pick.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.who === id));
    const reach = model.variables.flatMap((v) => v.reaches.filter((r) => r.who === id).map((r) => ({ v, r })));
    profile.replaceChildren(
      h('h3', { text: s.name }),
      h('dl', { class: 'hp-facts' },
        h('dt', { class: 'want', text: 'Wants' }), h('dd', { text: s.want }),
        h('dt', { class: 'risk', text: 'Risks' }), h('dd', { text: s.risk })),
      h('p', { class: 'hp-reach-h', text: reach.length === 1 ? 'The decision that reaches them' : 'The decisions that reach them' }),
      h('ol', { class: 'hp-reach' }, reach.map(({ v, r }) => h('li', {},
        h('span', { class: 'hp-reach-ic', 'aria-hidden': 'true' }, icon(VAR_ICON[v.id])),
        h('h4', { text: v.label }),
        h('p', { text: r.line }),
        h('p', { class: 'cite' }, r.evidence
          ? h('a', { href: `./references.html#ref-${r.evidence}` }, references[r.evidence].cite)
          : h('a', { href: `./model.html#reaches-${v.id}` }, 'The option itself, in the model')),
      ))),
    );
  };
  pick.replaceChildren(...model.stakeholders.map((s) => h('li', {}, h('button', { type: 'button', 'data-who': s.id, 'aria-pressed': 'false' }, s.name))));
  pick.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) show(b.dataset.who);
  });
  show(model.stakeholders[0].id);
}

/* ---- Icons named in the markup ---- */
for (const el of document.querySelectorAll('[data-icon]')) el.replaceChildren(icon(el.dataset.icon));

/* ---- The dealt moment: the guiding question, word by word (js/moments/word-highlight/moment.js) ---- */
import('./moments/word-highlight/moment.js').then((m) => {
  for (const root of document.querySelectorAll('[data-moment="word-highlight"]')) m.default(root);
});


/* ---- The opening: the walk to the gate, the first decision, and the reset that only works once (js/home-walk.js) ---- */
import('./home-walk.js').then((m) => m.default());
