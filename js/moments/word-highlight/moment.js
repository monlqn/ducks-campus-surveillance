// The dealt moment "word-highlight" (taste-skill moments.md): one statement rests at half ink and turns to
// ink word by word as it crosses the screen, its strong words to the scan-line teal; it runs back on the way
// up. Reduced motion or no script: the whole statement in full ink. The section gets data-moment-mounted.
export default function mount(root) {
  const text = root.querySelector('[data-words]');
  if (!text) return;
  root.setAttribute('data-moment-mounted', '');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const sentence = text.textContent.trim();
  const words = sentence.split(/\s+/);
  const strong = new Set(['equity,', 'governance,', 'sustainability?']);
  text.setAttribute('aria-label', sentence);
  text.replaceChildren(
    ...words.flatMap((w, i) => {
      const span = document.createElement('span');
      span.className = strong.has(w) ? 'w strong' : 'w';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = w;
      return i < words.length - 1 ? [span, ' '] : [span];
    }),
  );
  text.classList.add('is-live');

  const spans = [...text.querySelectorAll('.w')];
  let queued = false;
  const update = () => {
    queued = false;
    const line = innerHeight * 0.62;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    for (const s of spans) s.classList.toggle('on', atEnd || s.getBoundingClientRect().top < line);
  };
  addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}
