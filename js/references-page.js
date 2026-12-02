// References, AI Use, and Contributions: the reference list and the contributions table are generated from
// js/references.js, js/model.js and js/team.js.
import { model } from './model.js';
import { references } from './references.js';
import { group, members } from './team.js';
import { h } from './dom.js';

const $ = (id) => document.getElementById(id);

const STATUS_TEXT = {
  VERIFIED: 'Verified: we opened the source and found the cited claim',
  'VERIFIED (secondary)': 'Verified through a reputable secondary source: the primary text could not be opened',
  'Course lesson': 'IS 201 course lesson, or a source the lessons themselves cite',
};

/** Which rules cite each reference, for back-links to the model page. */
function citedBy() {
  const map = new Map();
  const add = (key, anchor, label) => {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push({ anchor, label });
  };
  for (const v of model.variables) {
    for (const o of v.options) for (const k of o.rationale.evidence) add(k, `${v.id}-${o.id}`, `${v.label}: ${o.label}`);
  }
  for (const i of model.interactions) for (const k of i.rationale.evidence) add(k, i.id, i.id);
  for (const f of model.flags) for (const k of f.evidence) add(k, `flag-${f.id}`, `Warning: ${f.title}`);
  return map;
}

function renderReferences() {
  const cites = citedBy();
  // APA 7: alphabetical by the reference text.
  const entries = Object.entries(references).sort(([, a], [, b]) => a.apa.localeCompare(b.apa, 'en', { sensitivity: 'base' }));
  $('reference-list').replaceChildren(
    h(
      'ol',
      { class: 'references' },
      entries.map(([key, r]) => {
        const rules = cites.get(key) ?? [];
        return h(
          'li',
          { id: `ref-${key}` },
          h('p', { class: 'apa' }, r.apa, ' ', h('a', { href: r.url, rel: 'noopener' }, r.url)),
          h(
            'p',
            { class: 'ref-meta small' },
            h('span', { class: `status ${r.status === 'VERIFIED' ? 'ok' : 'note'}` }, STATUS_TEXT[r.status]),
            rules.length
              ? h(
                  'span',
                  { class: 'muted' },
                  ` · Used by: `,
                  rules.flatMap((x, n) => [n ? ', ' : '', h('a', { href: `./model.html#${x.anchor}` }, x.label)]),
                )
              : h('span', { class: 'muted' }, ' · Cited in the text of the site'),
          ),
        );
      }),
    ),
  );
  $('ref-count').textContent = String(entries.length);
}

function renderContributions() {
  const owned = new Map();
  for (const v of model.variables) for (const o of v.options) {
    const name = o.rationale.owner;
    if (!owned.has(name)) owned.set(name, []);
    owned.get(name).push(h('a', { href: `./model.html#${v.id}-${o.id}` }, `${v.label}: ${o.label}`));
  }
  for (const i of model.interactions) {
    const name = i.rationale.owner;
    if (!owned.has(name)) owned.set(name, []);
    owned.get(name).push(h('a', { href: `./model.html#${i.id}` }, i.id));
  }
  $('contributions').replaceChildren(
    h(
      'table',
      {},
      h('caption', { class: 'visually-hidden' }, `Contributions of each member of group ${group.name}`),
      h('thead', {}, h('tr', {}, ['Member', 'Contributions', 'Rules reviewed and defended on video'].map((t) => h('th', { scope: 'col' }, t)))),
      h(
        'tbody',
        {},
        members.map((m) => {
          const rules = owned.get(m.name) ?? [];
          return h(
            'tr',
            {},
            h('th', { scope: 'row' }, m.name),
            h('td', {}, m.parts.length ? h('ul', {}, m.parts.map((p) => h('li', {}, p))) : h('span', { class: 'muted' }, 'To be filled in by the member.')),
            h('td', { class: 'small' }, rules.length ? rules.flatMap((a, n) => (n ? ['; ', a] : [a])) : h('span', { class: 'muted' }, 'None assigned yet.')),
          );
        }),
      ),
    ),
  );
  const unassigned = owned.get('unassigned')?.length ?? 0;
  $('unassigned').textContent = unassigned
    ? `${unassigned} of ${model.variables.reduce((n, v) => n + v.options.length, 0) + model.interactions.length} rules have not yet been assigned to a member.`
    : 'Every rule has a named reviewer.';
}

renderReferences();
renderContributions();
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
