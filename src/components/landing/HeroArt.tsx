// The landing hero's picture: the real console's campus in its window, cut by the frame, and one
// result card that replays a record entry (taste skill: the collage hero's card loop).
import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CampusScene } from '@/components/console/CampusScene';
import { camerasFor } from '@/components/console/campus';
import { prefersReducedMotion } from '@/components/console/useDay';
import { simulateDay } from '@/model/day';
import { model } from '@/model/model';

const lockport = model.presets.find((p) => p.id === 'lockport')!.config;
const ben = simulateDay(lockport).find((e) => e.id === 'ben-stands');

const STEPS = ['Face mask on at Gate 2', 'Matched to another student', 'No one reviews the flag'];
const STEP_MS = 700;
const HOLD_MS = 1800;

/** Shows finished, holds, then replays its steps; restarts on pointer enter; a disc pauses it. */
function ResultCard() {
  const [shown, setShown] = useState(STEPS.length + 1);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(true);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setStill(prefersReducedMotion() || window.matchMedia('(max-width: 639px)').matches);
  }, []);

  useEffect(() => {
    if (still || paused) return;
    const next = shown > STEPS.length ? HOLD_MS : STEP_MS;
    timer.current = window.setTimeout(() => setShown((n) => (n > STEPS.length ? 0 : n + 1)), next);
    return () => window.clearTimeout(timer.current);
  }, [shown, paused, still]);

  const restart = () => {
    if (!still && !paused) setShown(0);
  };

  return (
    <div onPointerEnter={restart} className="absolute left-6 top-14 z-10 hidden w-[300px] rounded-[16px] border border-line bg-ground p-4 text-ink shadow-[0_18px_40px_rgb(17_17_17/0.14)] lg:block">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink-muted">07:30 at Gate 2</p>
        <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play the card' : 'Pause the card'} className="grid size-7 place-items-center rounded-full bg-surface text-ink focus-visible:outline-2 focus-visible:outline-action">
          {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
        </button>
      </div>
      <p className="mt-1 text-lg font-medium">Ben T.</p>
      <ol className="mt-2 space-y-1.5 text-[14px]">
        {STEPS.map((s, i) => (
          <li key={s} className={'flex items-center gap-2 transition-opacity duration-300 ' + (shown > i ? 'opacity-100' : 'opacity-0')}>
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-alarm text-[11px] font-medium text-on-alarm">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <p className={'mt-3 flex items-center gap-2 border-t border-line pt-3 text-[15px] font-medium transition-opacity duration-300 ' + (shown > STEPS.length ? 'opacity-100' : 'opacity-0')}>
        <span aria-hidden="true" className="size-2.5 rounded-full bg-alarm" />
        Result: a false match
      </p>
    </div>
  );
}

export function HeroArt() {
  const [walk, setWalk] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      setWalk((w) => w + ((now - last) / 1000) * 0.012);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative h-full overflow-hidden">
      {/* the console's window, rising out of the hero's foot (the centred hero cuts it at the section's edge) */}
      <div className="absolute inset-x-0 top-0 bottom-[-28px] overflow-hidden rounded-t-[16px] border border-line bg-ground shadow-[0_-1px_0_var(--line),0_24px_60px_rgb(17_17_17/0.08)]">
        <div className="flex h-10 items-center gap-2 border-b border-line px-4 text-[13px] text-ink-muted">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-alarm" />
          <span className="font-medium text-ink">CampusID</span>
          <span className="min-w-0 truncate max-sm:hidden">Monday under Lockport's rules, {camerasFor(lockport).length} cameras</span>
        </div>
        <div className="h-[calc(100%-40px)] bg-world-scene-edge">
          <CampusScene config={lockport} focus={ben} follow={false} walk={walk} controls={false} initialZoom={1.5} />
        </div>
      </div>
      <ResultCard />
    </div>
  );
}
