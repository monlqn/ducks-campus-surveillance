// The page scrollbar's strip continues the page beside it.
//
// On Windows the scrollbar has a strip of its own that the page cannot run under, so every full-width
// band (the header's lake line, the banner, the home page's dark statement, the dark footer) used to
// stop short of it and leave a light stripe. This paints the strip's background (--gutter, read by
// ::-webkit-scrollbar-track in site.css) as hard-stop bands at the same heights, and repaints on scroll.
//
// The bands are found, not listed: any element that runs the page's full width and paints a
// background, plus the full-width lines its ::before / ::after draw at its top or bottom.

const root = document.documentElement;

const visible = (c) => Boolean(c) && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);

let bands = []; // [{ el, pseudo, fixed }], in painting order

function findBands() {
  const W = root.clientWidth;
  const found = [];
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.left > 0.5 || r.right < W - 0.5 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    const fixed = cs.position === 'fixed' || cs.position === 'sticky';
    if (visible(cs.backgroundColor) || (parseFloat(cs.borderTopWidth) > 0 && visible(cs.borderTopColor))) {
      found.push({ el, pseudo: null, fixed });
    }
    for (const pseudo of ['::before', '::after']) {
      const ps = getComputedStyle(el, pseudo);
      if (ps.content === 'none' || ps.display === 'none' || ps.position === 'absolute' || ps.position === 'fixed') continue;
      if (visible(ps.backgroundColor)) found.push({ el, pseudo, fixed });
    }
  }
  // Document order paints later bands over earlier ones; a fixed or sticky band (the home header)
  // sits over everything that scrolls under it.
  bands = [...found.filter((b) => !b.fixed), ...found.filter((b) => b.fixed)];
}

// [top, bottom, colour] in viewport pixels.
function segments({ el, pseudo }) {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  if (!pseudo) {
    const out = [];
    if (visible(cs.backgroundColor)) out.push([r.top, r.bottom, cs.backgroundColor]);
    const bt = parseFloat(cs.borderTopWidth);
    if (bt > 0 && visible(cs.borderTopColor)) out.push([r.top, r.top + bt, cs.borderTopColor]);
    return out;
  }
  const ps = getComputedStyle(el, pseudo);
  const h = parseFloat(ps.height) || 0;
  // A line drawn at less than full opacity shows the element's own colour through it.
  const op = parseFloat(ps.opacity);
  const colour =
    op < 1 && visible(cs.backgroundColor)
      ? `color-mix(in srgb, ${ps.backgroundColor} ${Math.round(op * 100)}%, ${cs.backgroundColor})`
      : ps.backgroundColor;
  // In flow, ::before is the element's first box and ::after its last.
  return pseudo === '::before' ? [[r.top, r.top + h, colour]] : [[r.bottom - h, r.bottom, colour]];
}

function paint() {
  const H = innerHeight;
  const segs = [];
  for (const b of bands) {
    if (!b.el.isConnected) continue;
    for (const [a, z, c] of segments(b)) {
      // Snapped to whole pixels, as the page snaps the band's own edges, so the two meet without a seam.
      const top = Math.max(0, Math.round(a));
      const bottom = Math.min(H, Math.round(z));
      if (bottom > top) segs.push([top, bottom, c]);
    }
  }
  // Every edge splits the strip; each piece takes the last band that covers it, else the ground.
  const edges = [...new Set([0, H, ...segs.flatMap(([a, z]) => [a, z])])].sort((x, y) => x - y);
  const stops = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i];
    const z = edges[i + 1];
    const mid = (a + z) / 2;
    const hit = segs.findLast(([t, u]) => t <= mid && mid < u);
    stops.push(`${hit ? hit[2] : 'var(--ground)'} ${a}px ${z}px`);
  }
  root.style.setProperty('--gutter', `linear-gradient(${stops.join(', ')})`);
}

// No classic scrollbar (phones, macOS overlay bars, Firefox): nothing to paint.
const hasStrip = () => innerWidth - root.clientWidth > 0;

let queued = false;
let refind = true;
function schedule(again = false) {
  refind ||= again;
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    if (!hasStrip()) return;
    if (refind) {
      findBands();
      refind = false;
    }
    paint();
  });
}

addEventListener('scroll', () => schedule(), { passive: true });
addEventListener('resize', () => schedule(true));
// Content that grows, shrinks or swaps (the simulator's steps and results) can add or move bands.
new ResizeObserver(() => schedule(true)).observe(document.body);
new MutationObserver(() => schedule(true)).observe(document.body, { childList: true, subtree: true });
schedule(true);
