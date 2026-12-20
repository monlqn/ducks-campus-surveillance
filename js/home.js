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
  );
}
if (list) list.replaceChildren(...members.map((m) => h('li', {}, memberCard(m))));

/* ---- The lake film: the lake painting, moving (fifteen seconds, its first and last frame the painting, so it
   loops without a seam; the ducks stay on the water, the tree, reeds and lake move in a breeze). It plays in two
   place: the close's backdrop, pinned behind the guiding question, the presentation and the group. The
   painting itself stays in the page underneath: it is what shows without script and under reduced motion. The film
   loads as its place nears the screen and plays only while it is on screen. A backdrop, it loops on with no pause
   button (the owner's call, 20 Dec 2026); `pausable` gives it one where a film is the subject. ---- */
function lakeFilm(scene, still, pausable) {
  if (!scene || !still || reduced || !('IntersectionObserver' in window)) return;
  const phone = matchMedia('(max-width: 900px)').matches;
  const video = h('video', { class: `${still.className} lake-film`, muted: true, loop: true, playsinline: true, preload: 'none', 'aria-hidden': 'true' });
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
      still.after(video);
      if (pausable) scene.append(button);
    }
    if (seen) play(); else video.pause();
  }, { rootMargin: '200px 0px' }).observe(scene);
}
const walkStage = document.querySelector('.hp-cwalk-stage');
lakeFilm(walkStage, walkStage?.querySelector('.hp-cwalk-media'));

/* ---- The presentation (css/home.css, "Our presentation"): a play button over the cover, and the five parts beside
   the picture from js/team.js. A part opens the video there and plays it. As the video plays, the part playing is
   marked current and its own line fills with that part. Nothing plays by itself. ---- */
function presentationPlayer(video, list) {
  if (!video || !list) return;
  const { parts, length } = presentation;
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const byName = new Map(members.map((m) => [m.name, m]));

  // The cover: the browser's controls come in once the video starts, so the first look is the frame itself.
  const cover = h('button', { type: 'button', class: 'hp-player-play', 'aria-label': `Play the presentation, ${clock(length)}` },
    h('span', { class: 'hp-player-cta' },
      h('span', { class: 'hp-player-ring' }, icon('play')),
      h('span', { class: 'hp-player-label', 'aria-hidden': 'true', text: 'Play the presentation' })));
  video.controls = false;
  video.after(cover);

  // The captions, drawn by the site: one rounded box in the site's face over the picture's foot, rising clear of the
  // browser's controls when they show (paused, or the pointer on the picture) and above the video's own name card
  // while it shows. The track stays the source (video/ducks-presentation.en.vtt); the browser's captions menu still
  // turns them on and off. In the video's own fullscreen the browser draws the track itself (css ::cue).
  const track = video.textTracks[0];
  const box = h('p', { class: 'hp-captions', 'aria-hidden': 'true', hidden: true });
  cover.after(box);
  let wanted = true; // captions on: the track is marked default
  let fixing = false;
  const fullscreenHere = () => (document.fullscreenElement || document.webkitFullscreenElement) === video;
  const setMode = () => {
    if (!track) return;
    fixing = true;
    track.mode = !wanted ? 'disabled' : fullscreenHere() ? 'showing' : 'hidden';
    fixing = false;
    draw();
  };
  const draw = () => {
    const cues = wanted && track && !fullscreenHere() ? [...(track.activeCues || [])] : [];
    const text = cues.map((c) => c.text).join('\n');
    box.textContent = text;
    box.hidden = !text;
    const t = video.currentTime;
    box.classList.toggle('is-over-card', parts.some((p) => p.card && t >= p.card[0] && t < p.card[1]));
  };
  if (track) {
    // the browser's captions menu sets the mode: 'showing' means on, 'disabled' off; 'hidden' is the site's own
    video.textTracks.addEventListener('change', () => {
      if (fixing || track.mode === 'hidden') return;
      wanted = track.mode === 'showing';
      setMode();
    });
    track.addEventListener('cuechange', draw);
    // where the browser draws them (fullscreen), a cue spoken over a name card stands above the card too
    const lift = () => {
      [...(track.cues || [])].forEach((c) => {
        if (parts.some((p) => p.card && c.startTime < p.card[1] && c.endTime > p.card[0])) {
          c.snapToLines = false;
          c.line = 76;
        }
      });
    };
    const el = video.querySelector('track');
    if (track.cues?.length) lift();
    else el?.addEventListener('load', lift, { once: true });
    setMode();
  }
  video.addEventListener('timeupdate', () => box.classList.toggle('is-over-card', parts.some((p) => p.card && video.currentTime >= p.card[0] && video.currentTime < p.card[1])));
  const paused = () => video.parentElement.classList.toggle('is-paused', video.paused);
  ['play', 'pause', 'ended'].forEach((e) => video.addEventListener(e, paused));
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((e) => document.addEventListener(e, setMode));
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
  cover.addEventListener('click', () => start()); // the cover hides itself, so its focus goes with it

  // Space plays and pauses the presentation while it holds the screen, as a video site's does. Anywhere else on Home
  // it does nothing: its page-long jump threw the reader through the scroll scenes (the owner's call, 20 Dec 2026);
  // the arrow keys, Page Up and Page Down still scroll. Not when a control has the key (a button, a link, a field:
  // Space is theirs) and not when the video itself has focus (the browser's own controls answer it there).
  const holdsScreen = () => {
    const step = video.closest('.hp-cwalk-step');
    if (step && getComputedStyle(step).visibility === 'hidden') return false;
    const r = video.getBoundingClientRect();
    return r.height > 0 && r.top < innerHeight / 2 && r.bottom > innerHeight / 2;
  };
  addEventListener('keydown', (e) => {
    if (e.key !== ' ' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target === video || e.target.closest?.('a, button, input, textarea, select, summary, [contenteditable], [role="button"]')) return;
    e.preventDefault();
    if (e.repeat || e.shiftKey || !holdsScreen()) return;
    if (!video.paused) video.pause();
    else if (!cover.hidden) start();
    else video.play();
  });
  video.addEventListener('play', () => {
    cover.hidden = true;
    video.controls = true;
  });

  // The five parts as the video's own timeline: each part's segment as long as the part, so the segments join into
  // one line that fills as the video plays. Each presenter's photo sits on the line where their part starts, with the
  // time, the part and their name under it. The part playing is marked current.
  const lines = [];
  const buttons = parts.map((part, i) => {
    const end = parts[i + 1]?.at ?? length;
    const member = byName.get(part.by);
    const line = h('span', { class: 'hp-part-line' });
    lines.push({ line, from: part.at, to: end });
    const button = h('button', { type: 'button', class: 'hp-part', 'aria-label': `${part.title}, presented by ${part.by}. Play from ${clock(part.at)}` },
      h('span', { class: 'hp-part-track', 'aria-hidden': 'true' }, line),
      h('span', { class: 'hp-part-node', 'aria-hidden': 'true' }, member ? avatar(member) : null),
      h('span', { class: 'hp-part-body', 'aria-hidden': 'true' },
        h('span', { class: 'hp-part-at', text: clock(part.at) }),
        h('span', { class: 'hp-part-title', text: part.title }),
        personName(part.by, 'span', 'hp-part-by')));
    button.addEventListener('click', (e) => {
      start(part.at);
      if (e.detail) button.blur(); // a pointer's click lets Space go to the video; a key's keeps its place
    });
    button.addEventListener('pointerenter', () => place(button));
    button.addEventListener('focus', () => place(button));
    return button;
  });
  // a part's card stands centred over its face, moved only as far as keeps it inside the line's width; its point
  // stays on the face (on a phone the card spans the line instead, css/home.css)
  const wide = matchMedia('(min-width: 40.0625rem)');
  function place(button) {
    const card = button.querySelector('.hp-part-body');
    const face = button.querySelector('.hp-part-node');
    if (!wide.matches || !card || !face) {
      card?.style.removeProperty('left');
      return;
    }
    const box = list.getBoundingClientRect();
    const li = button.parentElement.getBoundingClientRect();
    const f = face.getBoundingClientRect();
    const middle = f.left + f.width / 2;
    const w = card.offsetWidth;
    const left = Math.min(Math.max(middle - w / 2, box.left), box.right - w);
    card.style.left = `${left - li.left}px`;
    card.style.setProperty('--tip', `${middle - left}px`);
  }
  list.style.setProperty('--cols', parts.map((part, i) => `${(parts[i + 1]?.at ?? length) - part.at}fr`).join(' '));
  list.replaceChildren(...buttons.map((b) => h('li', {}, b)));

  let current = -1;
  const show = () => {
    const t = video.currentTime;
    let now = 0;
    lines.forEach(({ line, from, to }, i) => {
      if (t >= from) now = i;
      // the part's face covers the start of its stretch, so the part's time fills the stretch from the face's edge:
      // the line moves beside the face from the part's first second, and reaches the stretch's end with the part
      const p = Math.max(0, Math.min(1, (t - from) / (to - from)));
      const track = line.parentElement;
      const face = track.parentElement.querySelector('.hp-part-node');
      const hidden = track.offsetWidth ? Math.min(1, (face.offsetWidth + 4) / track.offsetWidth) : 0;
      line.style.setProperty('--p', t < from ? 0 : hidden + (1 - hidden) * p);
    });
    if (now !== current && (t > 0 || !video.paused)) {
      buttons[current]?.removeAttribute('aria-current');
      buttons[now].setAttribute('aria-current', 'true');
      current = now;
    }
  };
  video.addEventListener('timeupdate', show);
  video.addEventListener('seeked', show);
  // while the video plays no card stands open (the video names its own part); the ringed face says whose part it is
  const playing = () => list.classList.toggle('is-playing', !video.paused && !video.ended);
  ['play', 'pause', 'ended'].forEach((e) => video.addEventListener(e, playing));
}
presentationPlayer(document.querySelector('.hp-player-video'), document.getElementById('video-parts'));

/* ---- The page's menu, floating (css/home.css "The page's menu") ----
   It rises once the first screen is scrolled past, marks the part on screen, and steps aside over the presentation,
   the member cards and the footer. A part inside the closing walk (js/home-walk.js) has no place of its own on the
   page while the walk is live: its link lands at the walk's top plus the step's data-start of the walk's length. */
function pageMenu(nav) {
  if (!nav) return;
  const toggle = nav.querySelector('.hp-dock-toggle');
  const go = nav.querySelector('.hp-dock-go');
  const links = [...nav.querySelectorAll('.hp-dock-parts a')];
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  go.append(h('span', { class: 'hp-float-go', 'aria-hidden': 'true' }, icon('arrow-right')));
  toggle.append(icon('chevron-down'));

  // a step of the live walk (not the group, which follows the walk in the page)
  const walkOf = (el) => el.closest('.hp-cwalk-step') && el.closest('[data-cwalk].is-live');
  const placeOf = (el) => {
    const walk = walkOf(el);
    if (!walk) return el.getBoundingClientRect().top + scrollY;
    const top = walk.getBoundingClientRect().top + scrollY;
    return top + Number(el.dataset.start || 0) * Number(walk.dataset.range || 0);
  };

  const close = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) close(); });
  nav.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { close(); toggle.focus(); }
  });
  links.forEach((a, i) => a.addEventListener('click', (e) => {
    const el = targets[i];
    if (!el) return;
    e.preventDefault();
    close();
    const gap = walkOf(el) ? 0 : 16; // a section lands a little under the window's top; a walk step at the top
    scrollTo({ top: Math.max(0, placeOf(el) - gap), behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.hash);
    const heading = el.querySelector('h2');
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }));

  const covers = new Set(); // what it would lie on is on screen
  const io = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) covers.add(e.target);
      else covers.delete(e.target);
    }
    request();
  }, { rootMargin: '0px 0px -72px 0px' });
  const player = document.querySelector('.hp-player');
  [player, document.getElementById('members'), document.querySelector('site-footer')].filter(Boolean).forEach((el) => io?.observe(el));

  let raf = 0;
  const frame = () => {
    raf = 0;
    // inside the live walk the player is always in the window's box; there the walk says when it shows
    const lying = [...covers].some((el) => !(el === player && walkOf(el)));
    // the presentation's part of the live walk, read from where the walk is (not from the walk's own last frame)
    const walk = document.querySelector('[data-cwalk].is-live');
    const wr = walk?.getBoundingClientRect();
    const wp = walk ? -wr.top / Math.max(1, Number(walk.dataset.range)) : 0;
    const showing = walk && wp >= Number(walk.dataset.split) && wp < 1.2;
    nav.toggleAttribute('data-off', scrollY < innerHeight * 0.6 || lying || !!showing);
    if (nav.hasAttribute('data-off')) close();
    const line = scrollY + innerHeight * 0.45;
    let on = -1;
    targets.forEach((el, i) => { if (el && placeOf(el) <= line) on = i; });
    links.forEach((a, i) => (i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  const request = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  frame();

  // a link from elsewhere (index.html#presentation) lands where the menu's own link would, once the walks have
  // taken their length: the browser's own jump comes before that, and a step of the live walk has no place of its own
  return () => {
    const el = targets.find((t) => t && '#' + t.id === location.hash);
    if (el) scrollTo({ top: Math.max(0, placeOf(el) - (walkOf(el) ? 0 : 16)), behavior: 'auto' });
  };
}
const landOnHash = pageMenu(document.getElementById('dock'));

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
import('./home-walk.js').then((m) => {
  m.default();
  if (location.hash && landOnHash) requestAnimationFrame(landOnHash);
});
