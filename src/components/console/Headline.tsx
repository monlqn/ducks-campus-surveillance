import { useLayoutEffect, useRef, useState } from 'react';
import type { DayEvent } from '@/model/types';
import { DAY_END, formatClock } from './useDay';

interface Props {
  clock: number;
  event?: DayEvent;
  /** True when showing the whole day rather than a moment in it. */
  ended: boolean;
}

const toneText = { harm: 'text-alarm border-alarm', help: 'text-relief border-relief', gain: 'text-gain border-gain', neutral: 'text-gain border-gain' } as const;

/** Type sizes from largest to smallest; the headline takes the largest one its content fits at. */
const SIZES = ['text-[clamp(26px,3.3vw,50px)]', 'text-[clamp(22px,2.5vw,38px)]', 'text-[clamp(20px,2vw,30px)]', 'text-[clamp(17px,1.6vw,24px)]'];
type Fit = number | 'grow';

/**
 * The current moment in huge type. Fixed height, so changing text never moves the page: the type steps down until the
 * line and its stamp fit (measured, not guessed from the character count). Only if the smallest size still overflows
 * does the box grow, because hiding part of what the system wrote is worse than a moved page.
 */
export function Headline({ clock, event, ended }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  // A new line, stamp or width starts again from the largest size: the reset is derived while rendering, so the
  // new content is always measured, even when the size was already the largest.
  const sig = `${event?.id}|${event?.line}|${event?.stamp}|${width}`;
  const [state, setState] = useState<{ sig: string; fit: Fit }>({ sig, fit: 0 });
  const fit: Fit = state.sig === sig ? state.fit : 0;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el || fit === 'grow' || el.scrollHeight <= el.clientHeight + 1) return;
    setState({ sig, fit: fit < SIZES.length - 1 ? fit + 1 : 'grow' });
  }, [sig, fit]);

  useLayoutEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const size = SIZES[fit === 'grow' ? SIZES.length - 1 : fit];
  return (
    <div
      ref={box}
      data-fit={String(fit)}
      className={
        'pointer-events-none relative z-10 w-[min(620px,100%)] ' +
        (fit === 'grow' ? 'min-h-[200px] lg:min-h-[clamp(200px,34vh,300px)]' : 'h-[200px] overflow-hidden lg:h-[clamp(200px,34vh,300px)]')
      }
    >
      <p className="text-sm font-extrabold tracking-wide text-scene-muted">
        {ended || clock >= DAY_END ? 'Monday, the whole day' : `Monday ${formatClock(clock)}`}
        {event && <span className="text-white/80"> · {ended || clock >= DAY_END ? 'featured: ' : ''}{event.time}, {event.place}</span>}
      </p>
      <h1 className={`mt-1.5 font-extrabold leading-[1.04] tracking-[-0.025em] text-balance text-white ${size}`}>
        {event ? event.line : 'The campus wakes up. The cameras are already on.'}
      </h1>
      {/* Screen readers hear each new event once, not the clock ticking. */}
      <p aria-live="polite" className="sr-only">
        {event ? `${event.who[0] ? `${event.who[0].name}. ` : ''}${event.line}${event.stamp ? ` Marked: ${event.stamp.toLowerCase()}.` : ''}` : ''}
      </p>
      {event?.stamp && (
        <span
          key={event.id}
          className={`mt-3 inline-block -rotate-2 rounded-[4px] border-[3px] px-3 py-1 text-sm font-black tracking-[0.14em] motion-safe:animate-[stamp-in_.35s_cubic-bezier(.2,1.4,.4,1)] ${toneText[event.outcome]}`}
        >
          {event.stamp}
        </span>
      )}
    </div>
  );
}
