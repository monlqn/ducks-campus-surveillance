// A member's circle, shared by Home and References: their photo where they sent one (js/team.js `photo`), their
// initials otherwise. The photo is a CSS background rather than an <img>, so the browser's right-click menu offers no
// "Save image" or "Open image in new tab". That is a deterrent only: anything a page shows can still be captured.
import { h } from './dom.js';
import { icon } from './icons.js';

// One Lucide icon per kind of work, keyed by the label before ': ' in js/team.js `parts`. The Home line and the
// References card both read this, so the same work carries the same icon on both pages.
export const WORK_ICONS = {
  'Project setup': 'folder-git-2',
  'Project planning': 'calendar-check',
  Research: 'search',
  'Website redesign': 'palette',
  'Website development': 'code-xml',
  'Website improvements': 'wrench',
  'Scoring matrix': 'grid-3x3',
  'Model content': 'sliders-horizontal',
  'Sources and checks': 'list-checks',
  Proofreading: 'spell-check',
  Documentation: 'file-text',
  'Visuals and AI use': 'image',
  'Video production': 'clapperboard',
  'Video presentation': 'presentation',
  'Script review': 'scroll-text',
  'Ethical analysis': 'scale',
  Feedback: 'message-square',
};

/** The icon for a contribution label (decorative: the label is always written beside it). */
export function workIcon(label, cls = '') {
  return icon(WORK_ICONS[label] ?? 'check', cls);
}

/** A member's two biggest contributions, each led by its icon. */
export function workList(member) {
  return h('ul', { class: 'work', 'aria-label': 'Main work' }, member.work.map((w) => h('li', {}, h('span', { class: 'work-icon' }, workIcon(w.part)), w.text)));
}

/** "Laquian, Rheimon J." → "RL": first name, then surname. */
export function initials(name) {
  const [last, rest = ''] = name.split(', ');
  return (rest.charAt(0) + last.charAt(0)).toUpperCase();
}

/** The circle is decorative: the member's name always sits beside it. The photo sits in its own layer inside the
 *  circle, so a card can zoom it within the frame on hover. */
export function avatar(member, cls = '') {
  const el = h('span', { class: `avatar${member.photo ? ' has-photo' : ''}${cls ? ` ${cls}` : ''}`, 'aria-hidden': 'true' });
  if (member.photo) {
    const face = h('span', { class: 'avatar-face' });
    face.style.backgroundImage = `url("${member.photo}")`;
    el.append(face);
  } else el.textContent = initials(member.name);
  return el;
}

/** A member's name with the surname leading: "Laquian, Rheimon J." → the surname on its own line, the given names
 *  under it (css/site.css `.person-name`). The comma stays in the text for screen readers and copying, hidden on
 *  screen where the two lines already part the names. */
export function personName(name, tag = 'strong', cls = '') {
  const cut = name.indexOf(', ');
  const el = h(tag, { class: `person-name${cls ? ` ${cls}` : ''}` });
  if (cut < 0) {
    el.append(h('span', { class: 'name-last', text: name }));
    return el;
  }
  el.append(
    h('span', { class: 'name-last', text: name.slice(0, cut) }),
    h('span', { class: 'visually-hidden', text: ', ' }),
    h('span', { class: 'name-given', text: name.slice(cut + 2) }),
  );
  return el;
}

/** "Laquian, Rheimon J." → "member-laquian": the id of the member's card on References, linked from Home. */
export function memberId(member) {
  return `member-${member.name.split(',')[0].toLowerCase().replace(/[^a-z]+/g, '-')}`;
}
