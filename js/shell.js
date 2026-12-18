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

  function footer() {
    const links = PAGES.map((p) => `<li><a href="${p.href}">${p.label}</a></li>`).join('');
    return (
      '<footer class="site-footer"><div class="inner">' +
      '<div class="foot-top">' +
      brand('footer-brand', 'footer-logo', 48, ' loading="lazy"') +
      `<nav class="foot-nav" aria-label="Footer"><ul>${links}</ul></nav>` +
      '</div>' +
      '<p class="foot-note">This is a student project and is not affiliated with any technology vendor or officially ' +
      'endorsed by a university. The simulator does not collect or process real facial images, live camera feeds, ' +
      'or biometric information from visitors.</p>' +
      '<p class="foot-course">IS 201 Computer Ethics · University of the Philippines Open University · Final project, AY 2026–2027</p>' +
      '</div></footer>'
    );
  }

  globalThis.SiteShell = { PAGES, header, footer };

  if (typeof customElements === 'undefined') return; // read by the tests in Node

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
        if (!this.firstElementChild) this.innerHTML = footer();
      }
    },
  );
})();
