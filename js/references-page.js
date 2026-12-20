// References, AI Use, and Contributions: the reference list is generated from js/references.js and
// js/model.js, the contributions cards from js/team.js.
import { model } from './model.js';
import { references } from './references.js';
import { group, members } from './team.js';
import { h } from './dom.js';
import { avatar, memberId, personName, workIcon, workList } from './people.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id);

const VAR_ICON = { consent: 'hand', coverage: 'cctv', retention: 'hourglass', review: 'scan-eye', storage: 'server' };

// The kinds of source, for the filter. A page grouping only: the list itself stays one alphabetical APA list.
// A source missing here falls under "Other", so a new one never disappears from the page.
const KINDS = [
  { id: 'ph', label: 'Philippine sources', icon: 'gavel', keys: ['dpa2012', 'npcCctv2024', 'npcPia2017', 'npcBreach2016', 'constitution1987', 'ople1998', 'vivares2014', 'ra11055', 'ra10931', 'upDnd2021', 'dictCloud2020'] },
  { id: 'abroad', label: 'Cases abroad', icon: 'globe', keys: ['swedishDpa2019', 'nyclu2020', 'nyIts2023', 'nysed2023', 'euAiAct2024', 'biostar2019'] },
  { id: 'research', label: 'Research', icon: 'flask-conical', keys: ['nist8280', 'nist8311', 'white2014', 'buolamwini2018', 'skitka1999', 'nistAiRmf2023', 'cdt2023', 'iea2025', 'ewaste2024'] },
  { id: 'codes', label: 'Codes of ethics', icon: 'scroll-text', keys: ['acm2018', 'unesco2021'] },
  { id: 'lessons', label: 'Course lessons', icon: 'book-open', keys: ['topic1', 'topic2', 'topic3', 'topic4', 'topic5', 'topic6'] },
];
const OTHER = { id: 'other', label: 'Other', icon: 'book-open', keys: [] };
const kindOf = (key) => KINDS.find((k) => k.keys.includes(key)) ?? OTHER;

/** Which rules cite each reference, for back-links to the model page. */
function citedBy() {
  const map = new Map();
  const add = (key, x) => {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(x);
  };
  for (const v of model.variables) {
    for (const o of v.options) for (const k of o.rationale.evidence) add(k, { anchor: `${v.id}-${o.id}`, label: o.label, full: `${v.label}: ${o.label}`, icon: VAR_ICON[v.id] });
  }
  for (const i of model.interactions) for (const k of i.rationale.evidence) add(k, { anchor: i.id, label: `Interaction ${i.id}`, full: `Interaction ${i.id}`, icon: 'zap' });
  for (const f of model.flags) for (const k of f.evidence) add(k, { anchor: `flag-${f.id}`, label: f.title, full: `Warning: ${f.title}`, icon: 'triangle-alert' });
  return map;
}

/** "Author. (2019). Title…" → the author part and the rest, so the author can lead in heavier ink. */
function splitApa(apa) {
  const at = apa.indexOf(' (');
  return at > 0 ? [apa.slice(0, at), apa.slice(at)] : ['', apa];
}

// APA 7 italicises titles, journals and volumes; the data marks those spans as *like this*.
const italics = (text) => text.split('*').map((part, i) => (i % 2 ? h('em', {}, part) : part));
const plain = (text) => text.replaceAll('*', '');

const state = { kind: 'all', query: '' };
let rows = [];

function renderReferences() {
  const cites = citedBy();
  // APA 7: alphabetical by the reference text.
  const entries = Object.entries(references).sort(([, a], [, b]) => plain(a.apa).localeCompare(plain(b.apa), 'en', { sensitivity: 'base' }));

  rows = entries.map(([key, r]) => {
    const used = cites.get(key) ?? [];
    const kind = kindOf(key);
    const [author, rest] = splitApa(r.apa);
    const li = h(
      'li',
      { id: `ref-${key}`, class: 'rp-ref', 'data-kind': kind.id },
      h('span', { class: `rp-kind rp-kind--${kind.id}` }, icon(kind.icon), kind.label),
      h('p', { class: 'apa' }, author ? h('span', { class: 'rp-author' }, author) : null, italics(rest), ' ', h('a', { class: 'rp-url', href: r.url, rel: 'noopener' }, r.url)),
      used.length
        ? h(
            'div',
            { class: 'rp-used' },
            h('span', { class: 'rp-used-k' }, 'Used by'),
            h('ul', {}, used.map((x) => h('li', {}, h('a', { href: `./model.html#${x.anchor}`, title: x.full, 'aria-label': x.full }, icon(x.icon), h('span', {}, x.label))))),
          )
        : h('p', { class: 'rp-unused' }, 'Cited on the site, but not used by a scoring rule'),
    );
    return { key, kind: kind.id, text: `${plain(r.apa)} ${r.url} ${r.cite}`.toLowerCase(), li };
  });

  $('reference-list').replaceChildren(
    h('ol', { class: 'rp-ol' }, rows.map((x) => x.li)),
    h(
      'div',
      { class: 'rp-empty', id: 'ref-empty', hidden: true },
      h('p', {}, 'No source matches that search.'),
      h('button', { type: 'button', class: 'rp-clear' }, icon('x'), 'Show all sources'),
    ),
  );
  $('ref-count').textContent = String(entries.length);

  // Filter by kind: one pressed at a time, "All" first.
  const used = [...KINDS, OTHER].filter((k) => rows.some((x) => x.kind === k.id));
  const pill = (id, label, n, ic) =>
    h('button', { type: 'button', class: 'rp-kind-btn', 'data-kind': id, 'aria-pressed': String(state.kind === id) }, ic ? icon(ic) : null, h('span', {}, label), h('span', { class: 'rp-n' }, String(n)));
  $('ref-kinds').replaceChildren(pill('all', 'All sources', rows.length), ...used.map((k) => pill(k.id, k.label, rows.filter((x) => x.kind === k.id).length, k.icon)));
  $('ref-kinds').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-kind]');
    if (!b) return;
    state.kind = b.dataset.kind;
    applyFilter();
  });
  $('ref-search').addEventListener('input', (e) => {
    state.query = e.target.value.trim().toLowerCase();
    applyFilter();
  });
  $('ref-empty').querySelector('button').addEventListener('click', () => showAll(true));
  $('ref-tools').hidden = false;
  applyFilter();
}

function applyFilter() {
  let n = 0;
  for (const x of rows) {
    const on = (state.kind === 'all' || x.kind === state.kind) && (!state.query || x.text.includes(state.query));
    x.li.hidden = !on;
    if (on) n++;
  }
  for (const b of $('ref-kinds').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.kind === state.kind));
  $('ref-empty').hidden = n > 0;
  $('ref-shown').textContent = n === rows.length ? `Showing all ${n}` : `Showing ${n} of ${rows.length}`;
}

function showAll(focus) {
  state.kind = 'all';
  state.query = '';
  $('ref-search').value = '';
  applyFilter();
  if (focus) $('ref-search').focus();
}

/** The detail sits on its own line under its heading, so it starts with a capital; js/team.js keeps the member's own text. */
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** One wide card per member: their circle, name and main work on the left, every contribution line on the right. */
function renderContributions() {
  $('contributions').replaceChildren(
    h(
      'ul',
      { class: 'rp-members', 'aria-label': `Contributions of each member of group ${group.name}` },
      members.map((m) =>
        h(
          'li',
          { class: 'rp-member', id: memberId(m) },
          h('div', { class: 'rp-member-id' }, avatar(m, 'rp-avatar'), personName(m.name, 'h3'), workList(m)),
          m.parts.length
            ? h(
                'ul',
                { class: 'rp-parts' },
                m.parts.map((p) => {
                  const at = p.indexOf(': ');
                  return at > 0 ? h('li', {}, h('strong', {}, workIcon(p.slice(0, at)), p.slice(0, at)), h('span', {}, capital(p.slice(at + 2)))) : h('li', {}, h('span', {}, p));
                }),
              )
            : h('p', { class: 'rp-pending' }, icon('pencil'), 'To be filled in by the member.'),
        ),
      ),
    ),
  );
}

/** The chapter bar marks the part in view. */
function trackChapters() {
  const links = [...document.querySelectorAll('#chapters a')];
  const secs = links.map((a) => document.querySelector(a.hash));
  const io = new IntersectionObserver(
    (list) => {
      for (const e of list) {
        if (!e.isIntersecting) continue;
        for (const a of links) a.toggleAttribute('aria-current', a.hash === `#${e.target.id}`);
        // Keep the current part in view on a narrow bar, without moving the page.
        const on = links.find((a) => a.hash === `#${e.target.id}`);
        const bar = on?.closest('ol');
        if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  secs.forEach((s) => s && io.observe(s));
}

/** A link to one source shows it even if a filter would hide it, and marks it. */
function openTarget() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id.startsWith('ref-') && !id.startsWith('member-')) return;
  const el = document.getElementById(id);
  // A member's card, opened from Home. The cards are drawn by this script, after the browser's own jump, and the page
  // above them still changes height while fonts and pictures load, so the jump waits for both.
  if (id.startsWith('member-')) {
    if (!el) return;
    const go = () => document.fonts.ready.then(() => el.scrollIntoView({ block: 'start' }));
    if (document.readyState === 'complete') go();
    else addEventListener('load', go, { once: true });
    return;
  }
  if (!el) return;
  if (el.hidden) showAll(false);
  el.scrollIntoView({ block: 'center' });
}

for (const el of document.querySelectorAll('[data-icon]')) el.append(icon(el.dataset.icon));
renderReferences();
renderContributions();
trackChapters();
addEventListener('hashchange', openTarget);
if (location.hash) openTarget();
