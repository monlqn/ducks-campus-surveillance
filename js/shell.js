// The site's shell: the header (skip link, bar, notice) and the footer, written once for all four pages.
// The site has no build step, so a page cannot include a shared file; instead each page loads this classic
// (not module) script in its <head>, and writes only what is its own:
//
//   <site-header page="model" banner></site-header>     page: home | simulator | model | references
//   <site-header page="home" film></site-header>        film: Home's dark glass over the opening film
//   <site-footer></site-footer>
//
// The two elements are defined before the parser reaches them, so each is filled the moment it is read,
// before the first paint: no flash, no layout shift. The phone menu is wired by js/nav.js.
(function () {
  const PAGES = [
    { id: 'home', href: './index.html', label: 'Home' },
    { id: 'simulator', href: './simulator.html', label: 'Simulator' },
    { id: 'model', href: './model.html', label: 'How the model works', short: 'Model' },
    { id: 'references', href: './references.html', label: 'References, AI use &amp; contributions', short: 'Sources' },
  ];

  const brand = (cls, logo, size, extra = '') =>
    `<a class="${cls}" href="./index.html">` +
    `<img class="${logo}" src="./img/ducks-logo-180.png" alt="" width="${size}" height="${size}"${extra}>` +
    '<span class="brand-text"><span class="brand-name">Faces on Campus</span>' +
    '<span class="brand-by">by <span class="brand-word">DUCKS</span></span></span></a>';

  function header({ page, banner = false, film = false }) {
    const links = PAGES.map((p) => {
      const text = p.short ? `<span class="nav-full">${p.label}</span><span class="nav-short">${p.short}</span>` : p.label;
      return `<li><a href="${p.href}"${p.id === page ? ' aria-current="page"' : ''}>${text}</a></li>`;
    }).join('');
    return (
      '<a class="skip" href="#main">Skip to content</a>' +
      `<header class="site-header${film ? ' site-header--film' : ''}">` +
      '<div class="inner">' +
      brand('brand', 'brand-logo', 40) +
      '<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-nav" hidden>Menu</button>' +
      `<nav class="site-nav" id="site-nav" aria-label="Main"><ul>${links}</ul></nav>` +
      '</div>' +
      (banner
        ? '<div class="banner" role="note"><div class="inner"><strong>All scores are hypothetical.</strong> ' +
          '<span class="banner-more">This simulator illustrates ethical trade-offs; it does not predict real outcomes.</span> ' +
          'The university presented in this scenario is fictional.</div></div>'
        : '') +
      '</header>'
    );
  }

  // `note`: only the disclaimer and the course line (Home, where they close the members' section: the header and the
  // page's own menu already carry the brand and the links; the owner's call, 20 Dec 2026)
  function footer({ note = false } = {}) {
    const links = PAGES.map((p) => `<li><a href="${p.href}">${p.label}</a></li>`).join('');
    const disclaimer =
      '<p class="foot-note">This is a student project and is not affiliated with any technology vendor or officially ' +
      'endorsed by a university. The simulator does not collect or process real facial images, live camera feeds, ' +
      'or biometric information from visitors.</p>';
    const course =
      '<p class="foot-course"><span>IS 201 Computer Ethics · University of the Philippines Open University · Final project, AY 2026–2027</span></p>';
    const lockup =
      '<p class="foot-course foot-course--lockup"><span class="foot-course-text">' +
      '<strong>Final project, AY 2026–2027</strong> <span>IS 201 Computer Ethics</span> ' +
      '<span>University of the Philippines Open University</span></span>' +
      '<img class="foot-seal" src="./img/upou-seal-64.webp" srcset="./img/upou-seal-64.webp 1x, ./img/upou-seal-128.webp 2x" ' +
      'alt="" width="48" height="48" loading="lazy"></p>';
    return (
      `<footer class="site-footer${note ? ' site-footer--note' : ''}"><div class="inner">` +
      (note
        ? ''
        : '<div class="foot-top">' +
          brand('footer-brand', 'footer-logo', 48, ' loading="lazy"') +
          `<nav class="foot-nav" aria-label="Footer"><ul>${links}</ul></nav>` +
          '</div>') +
      // On Home's note the course is a lockup, not a line: the project and year first, then the course, then the
      // university, the UP Open University seal (Wikimedia Commons, CC BY 4.0; credited on References) under them,
      // and the disclaimer last, at the very foot (the owner's calls, 20 Dec 2026). Elsewhere the disclaimer comes
      // first and the course is one quiet line under it.
      (note ? lockup + disclaimer : disclaimer + course) +
      '</div></footer>'
    );
  }

  globalThis.SiteShell = { PAGES, header, footer };

  if (typeof customElements === 'undefined') return; // read by the tests in Node

  /* ---- The scan rail (css/site.css): the site's scrollbar. The window's own is hidden from the first paint, so
     nothing shifts; the rail is drawn once the page is read, measured whenever the page or the window changes
     size, and hidden when the page fits the window. ---- */
  document.documentElement.classList.add('has-rail');

  function scanRail() {
    const root = document.documentElement;
    const rail = document.createElement('div');
    rail.className = 'scan-rail';
    rail.setAttribute('aria-hidden', 'true'); // the keyboard and screen readers scroll the page itself
    const thumb = document.createElement('span');
    thumb.className = 'scan-rail-thumb';
    rail.append(thumb);
    document.body.append(rail);

    let size = 0;
    let travel = 0;
    let max = 0;
    const place = () => {
      thumb.style.transform = `translateY(${max > 0 ? (scrollY / max) * travel : 0}px)`;
    };
    const measure = () => {
      const view = innerHeight;
      const total = root.scrollHeight;
      max = total - view;
      rail.hidden = max < 1;
      size = Math.max(40, (view * view) / total);
      travel = view - size;
      thumb.style.height = `${size}px`;
      place();
    };
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
    measure();

    // Dragging: the segment follows the pointer from where it was grabbed; pressing the rail elsewhere centres it there.
    let grab = null;
    const go = (y) => scrollTo({ top: (travel > 0 ? (y - grab) / travel : 0) * max, behavior: 'instant' });
    rail.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      grab = e.target === thumb ? e.clientY - thumb.getBoundingClientRect().top : size / 2;
      rail.setPointerCapture(e.pointerId);
      rail.classList.add('is-dragging');
      if (e.target !== thumb) go(e.clientY);
    });
    rail.addEventListener('pointermove', (e) => {
      if (grab !== null) go(e.clientY);
    });
    const drop = () => {
      grab = null;
      rail.classList.remove('is-dragging');
    };
    rail.addEventListener('pointerup', drop);
    rail.addEventListener('pointercancel', drop);
  }

  if (document.body) scanRail();
  else document.addEventListener('DOMContentLoaded', scanRail, { once: true });

  customElements.define(
    'site-header',
    class extends HTMLElement {
      connectedCallback() {
        if (this.firstElementChild) return;
        this.innerHTML = header({ page: this.getAttribute('page'), banner: this.hasAttribute('banner'), film: this.hasAttribute('film') });
      }
    },
  );

  customElements.define(
    'site-footer',
    class extends HTMLElement {
      connectedCallback() {
        if (!this.firstElementChild) this.innerHTML = footer({ note: this.hasAttribute('note') });
      }
    },
  );
})();
