// Home's scroll and arrival motion, one interaction per area, each fitted to what the area holds:
//   - lines that draw down a list as it is read (the committee's decisions, the timeline, the steps), each item
//     lighting up as the line reaches it, and going back when the reader scrolls up;
//   - groups that arrive one item after another, each time they come into view (the people, the rule-by-rule trace);
//   - counts that run up to their value (the hero's three facts, the trace's score), again on each return.
// Everything starts from the finished page: the waiting states are set here, by script, so without script nothing is
// hidden. Under reduced motion none of it runs. The gate picture's focus is pure CSS (css/home.css).

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Counts: run a number up to its own value ---- */
function countUp(el, from, to, ms, delay = 0) {
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const run = (el.dataset.run = String(Number(el.dataset.run || 0) + 1)); // a newer count stops this one
  el.textContent = String(from);
  setTimeout(() => {
    const t0 = performance.now();
    const step = (now) => {
      if (el.dataset.run !== run) return;
      const t = Math.min(1, (now - t0) / ms);
      el.textContent = String(Math.round(from + (to - from) * ease(t)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, delay);
}

/* Set a number at once, stopping any count still running on it. */
function setNow(el, n) {
  el.dataset.run = String(Number(el.dataset.run || 0) + 1);
  el.textContent = String(n);
}

/* ---- Lines that draw as a list is read ----
   The reading line sits 65% of the way down the screen. --p on the list is how far the line has drawn (0 to 1);
   each item past the reading line gets .is-reached. */
const tracked = [];
function trackLine(list, items) {
  if (!list || !items.length) return;
  list.classList.add('is-tracking');
  tracked.push({ list, items });
}
let raf = 0;
function drawLines() {
  raf = 0;
  checkArrivals();
  const line = innerHeight * 0.65;
  for (const { list, items } of tracked) {
    const r = list.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    const first = items[0].getBoundingClientRect();
    const last = items[items.length - 1].getBoundingClientRect();
    const start = first.top - r.top;
    const end = last.top - r.top + Math.min(24, last.height / 2);
    const drawn = Math.min(end, Math.max(0, line - r.top));
    list.style.setProperty('--p', String(Math.max(0, Math.min(1, (drawn - start) / Math.max(1, end - start)))));
    for (const it of items) it.classList.toggle('is-reached', it.getBoundingClientRect().top + 12 < line);
  }
}
const requestDraw = () => {
  if (!raf) raf = requestAnimationFrame(drawLines);
};

/* ---- Groups that arrive, one item after another, every time they come into view ----
   From below or from above: a group that has left the screen entirely waits again, so scrolling back up replays
   it too. A group already on screen when the page opens is left finished. */
const arrivals = [];
function arrive(container, items, gap = 55, onIn, onReset) {
  if (!container || !items.length) return;
  items.forEach((it, i) => it.style.setProperty('--i', String(i)));
  container.style.setProperty('--gap', `${gap}ms`);
  const r = container.getBoundingClientRect();
  const onScreen = r.top < innerHeight && r.bottom > 0;
  arrivals.push({ container, onIn, onReset, shown: onScreen });
  if (!onScreen) {
    container.classList.add('is-waiting');
    onReset?.();
  }
}
// Checked on scroll, not by an observer: a jump past a group (a link, the End key) still settles it.
function checkArrivals() {
  const vh = innerHeight;
  for (const a of arrivals) {
    const r = a.container.getBoundingClientRect();
    if (a.container.offsetParent === null) continue; // inside a closed group on a phone
    const inView = r.top < vh * 0.94 && r.bottom > vh * 0.06;
    const gone = r.top > vh || r.bottom < 0;
    if (!a.shown && inView) {
      a.shown = true;
      a.container.classList.add('is-waiting', 'is-in');
      a.onIn?.();
    } else if (a.shown && gone) {
      a.shown = false;
      a.container.classList.add('is-waiting');
      a.container.classList.remove('is-in');
      a.onReset?.();
    }
  }
}

export default function mount() {
  if (reduced) return;

  // The hero's three facts run up from zero on load, and again whenever the hero comes back into view.
  const counts = document.querySelector('.hp-counts');
  const nums = [...document.querySelectorAll('.hp-counts [data-count]')].map((el) => ({ el, to: Number(el.textContent) }));
  const runCounts = () => nums.forEach(({ el, to }, i) => Number.isFinite(to) && countUp(el, 0, to, 900, 120 + i * 90));
  nums.forEach(({ el, to }, i) => Number.isFinite(to) && countUp(el, 0, to, 900, 350 + i * 90));
  if (counts) arrivals.push({ container: counts, shown: true, onIn: runCounts, onReset: () => nums.forEach(({ el }) => setNow(el, 0)) });

  // The committee's decisions, the timeline and the steps: a line draws down each as it is read.
  const branches = document.querySelector('.hp-decisions .branches');
  trackLine(branches, branches ? [...branches.children] : []);
  const years = document.querySelector('.hp-timeline ol');
  trackLine(years, years ? [...years.children] : []);
  const steps = document.querySelector('.hp-steps');
  trackLine(steps, steps ? [...steps.children] : []);

  // The people affected: each group's people arrive one after another whenever the group comes into view.
  for (const list of document.querySelectorAll('.hp-stakes')) arrive(list, [...list.children], 60);

  // The trace: its rules add up one by one, and the score runs from the starting point to the result.
  const rows = document.querySelector('.hp-trace .trace-rows');
  const score = document.querySelector('.hp-trace .trace-score');
  if (rows && score) {
    const items = [...rows.children];
    const to = Number(score.textContent);
    const from = Number(rows.querySelector('.trace-start .num')?.textContent);
    if (Number.isFinite(to) && Number.isFinite(from)) {
      arrive(rows, items, 140, () => countUp(score, from, to, 140 * items.length + 300, 120), () => setNow(score, from));
    }
  }

  addEventListener('scroll', requestDraw, { passive: true });
  addEventListener('resize', requestDraw);
  drawLines();
}
