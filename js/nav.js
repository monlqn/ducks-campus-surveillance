// The header's menu on a phone or a narrow window (css/site.css, "Phone header"). The page's own markup
// already lists every link, so with no script the links simply show in the bar; this only folds them
// behind one button, opens them as a panel under the bar, and closes it on Escape, a tap outside or a link.
import { icon } from './icons.js';

const header = document.querySelector('.site-header');
const btn = header?.querySelector('.nav-toggle');
const nav = header?.querySelector('.site-nav');

if (header && btn && nav) {
  const label = document.createElement('span');
  btn.replaceChildren(icon('menu'), label);

  const set = (open) => {
    header.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.replaceChildren(icon(open ? 'x' : 'menu'), label);
    label.textContent = open ? 'Close' : 'Menu';
  };

  set(false);
  btn.hidden = false;
  header.classList.add('has-menu');

  btn.addEventListener('click', () => {
    header.classList.add('menu-touched'); // the icon turns only once someone uses the button, not on load
    set(!header.classList.contains('menu-open'));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) {
      set(false);
      btn.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (header.classList.contains('menu-open') && !header.querySelector('.inner').contains(e.target)) set(false);
  });
  // Leaving the menu with Tab closes it, so it never hangs open over the page behind the focus.
  header.addEventListener('focusout', (e) => {
    if (header.classList.contains('menu-open') && !header.querySelector('.inner').contains(e.relatedTarget)) set(false);
  });
}
