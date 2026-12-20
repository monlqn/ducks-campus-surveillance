// A member's circle, shared by Home and References: their photo where they sent one (js/team.js `photo`), their
// initials otherwise. The photo is a CSS background rather than an <img>, so the browser's right-click menu offers no
// "Save image" or "Open image in new tab". That is a deterrent only: anything a page shows can still be captured.
import { h } from './dom.js';

/** "Laquian, Rheimon J." → "RL": first name, then surname. */
export function initials(name) {
  const [last, rest = ''] = name.split(', ');
  return (rest.charAt(0) + last.charAt(0)).toUpperCase();
}

/** The circle is decorative: the member's name always sits beside it. */
export function avatar(member, cls = '') {
  const el = h('span', { class: `avatar${member.photo ? ' has-photo' : ''}${cls ? ` ${cls}` : ''}`, 'aria-hidden': 'true' });
  if (member.photo) el.style.backgroundImage = `url("${member.photo}")`;
  else el.textContent = initials(member.name);
  return el;
}
