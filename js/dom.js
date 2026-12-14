// Small helpers shared by the page scripts. No framework.
import { references } from './references.js';

/**
 * Create an element. h('a', { href: '#', class: 'x' }, 'text', child)
 * Attributes: `class`, `text`, boolean `true` (bare attribute), `false`/null (omitted), anything else as a string.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v === null || v === undefined) continue;
    if (k === 'text') el.textContent = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

/** +10 / −10 with a true minus sign. */
export function signed(n) {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0';
}

/**
 * Scores are capped at 0, which hides how far below the scale a total fell. After a capped 0 this
 * shows the true total (e.g. "−25"), so a severe result reads differently from a mild one.
 */
export function underNote(raw) {
  if (raw >= 0) return null;
  return h('span', { class: 'under-note', title: `True total ${signed(raw)}: ${-raw} below the bottom of the scale` }, h('span', { class: 'visually-hidden' }, ', true total '), signed(raw));
}

/** One chip per effect: "+10 Equity". Direction is carried by the sign and the word, not colour alone. */
export function effectChips(effects, indicators) {
  return h(
    'span',
    { class: 'chips' },
    indicators
      .filter((i) => effects[i.key])
      .map((i) =>
        h('span', { class: `chip ${effects[i.key] > 0 ? 'up' : 'down'}` }, `${signed(effects[i.key])} ${i.short}`),
      ),
  );
}

/** "(Grother et al., 2019; NPC, 2024)" style links to the reference list. */
export function citeLinks(keys, base = './references.html') {
  const links = [];
  keys.forEach((key, n) => {
    const ref = references[key];
    if (!ref) return;
    if (n > 0) links.push('; ');
    links.push(h('a', { href: `${base}#ref-${key}` }, ref.cite));
  });
  return h('span', { class: 'cites' }, 'Sources: ', ...links);
}
