// The page scrollbar's strip continues the page beside it.
//
// On Windows the scrollbar has a strip of its own that the page cannot run under, so a full-width
// band (the header's lake line, the banner, the dark footer) used to stop short of it and leave a
// light stripe. This paints the strip's background (--gutter, read by ::-webkit-scrollbar-track in
// site.css) as hard-stop bands at the same heights as those elements, and repaints on scroll.

// Full-width bands, in painting order: a later one covers an earlier one where they overlap.
// [selector, pseudo-element or null]
const BANDS = [
  ['.site-header', null],
  ['.site-header', '::after'],
  ['.banner', null],
  ['.site-footer', null],
  ['.site-footer', '::before'],
];

const root = document.documentElement;

const visible = (c) => c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c);

// [top, bottom, colour] in viewport pixels for one band, or [] when it paints nothing.
function segments(el, pseudo) {
  const r = el.getBoundingClientRect();
  if (!pseudo) {
    const cs = getComputedStyle(el);
    const out = [];
    if (visible(cs.backgroundColor)) out.push([r.top, r.bottom, cs.backgroundColor]);
    const bt = parseFloat(cs.borderTopWidth);
    if (bt > 0 && visible(cs.borderTopColor)) out.push([r.top, r.top + bt, cs.borderTopColor]);
    return out;
  }
  const ps = getComputedStyle(el, pseudo);
  if (ps.display === 'none' || !visible(ps.backgroundColor)) return [];
  const h = parseFloat(ps.height) || 0;
  // A line drawn at less than full opacity shows the element's own colour through it.
  const op = parseFloat(ps.opacity);
  const colour =
    op < 1 ? `color-mix(in srgb, ${ps.backgroundColor} ${Math.round(op * 100)}%, ${getComputedStyle(el).backgroundColor})` : ps.backgroundColor;
  // ::before sits at the element's top, ::after at its bottom (as the site draws them).
  return pseudo === '::before' ? [[r.top, r.top + h, colour]] : [[r.bottom - h, r.bottom, colour]];
}

function paint() {
  const H = innerHeight;
  // No classic scrollbar (phones, macOS, Firefox's thin one): nothing to paint.
  if (innerWidth - root.clientWidth === 0) return;
  const segs = [];
  for (const [sel, pseudo] of BANDS) {
    for (const el of document.querySelectorAll(sel)) {
      for (const [a, b, c] of segments(el, pseudo)) {
        const top = Math.max(0, a);
        const bottom = Math.min(H, b);
        if (bottom > top) segs.push([top, bottom, c]);
      }
    }
  }
  if (!segs.length) {
    root.style.removeProperty('--gutter');
    return;
  }
  // Every edge splits the strip; each piece takes the last band that covers it, else the ground.
  const edges = [...new Set([0, H, ...segs.flatMap(([a, b]) => [a, b])])].sort((x, y) => x - y);
  const stops = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i];
    const b = edges[i + 1];
    const mid = (a + b) / 2;
    const hit = segs.findLast(([t, u]) => t <= mid && mid < u);
    const c = hit ? hit[2] : 'var(--ground)';
    stops.push(`${c} ${a.toFixed(1)}px ${b.toFixed(1)}px`);
  }
  root.style.setProperty('--gutter', `linear-gradient(${stops.join(', ')})`);
}

let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    paint();
  });
}

addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
// Content that grows or shrinks (the simulator's steps and results) moves the footer without a scroll.
new ResizeObserver(schedule).observe(document.body);
schedule();
