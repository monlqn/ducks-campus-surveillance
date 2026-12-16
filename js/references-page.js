// References, AI Use, and Contributions: the reference list is generated from js/references.js and
// js/model.js, the contributions table from js/team.js.
import { model } from './model.js';
import { references } from './references.js';
import { group, members } from './team.js';
import { h } from './dom.js';

const $ = (id) => document.getElementById(id);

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
            rules.length
              ? h(
                  'span',
                  { class: 'muted' },
                  'Used by: ',
                  rules.flatMap((x, n) => [n ? ', ' : '', h('a', { href: `./model.html#${x.anchor}` }, x.label)]),
                )
              : h('span', { class: 'muted' }, 'Cited on the site, but not used by a scoring rule'),
          ),
        );
      }),
    ),
  );
  $('ref-count').textContent = String(entries.length);
}

function renderContributions() {
  $('contributions').replaceChildren(
    h(
      'table',
      {},
      h('caption', { class: 'visually-hidden' }, `Contributions of each member of group ${group.name}`),
      h('thead', {}, h('tr', {}, ['Member', 'Contributions'].map((t) => h('th', { scope: 'col' }, t)))),
      h(
        'tbody',
        {},
        members.map((m) =>
          h(
            'tr',
            {},
            h('th', { scope: 'row' }, m.name),
            h('td', {}, m.parts.length ? h('ul', {}, m.parts.map((p) => h('li', {}, p))) : h('span', { class: 'muted' }, 'To be filled in by the member.')),
          ),
        ),
      ),
    ),
  );
}

renderReferences();
renderContributions();
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
