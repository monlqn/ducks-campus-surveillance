import { useLayoutEffect, useRef, useState } from 'react';
import type { DayEvent } from '@/model/types';
import { DAY_END, formatClock } from './useDay';

interface Props {
  clock: number;
  event?: DayEvent;
  /** True when showing the whole day rather than a moment in it. */
  ended: boolean;
}

/** Harm sits on an alarm fill with ink (orange text on cobalt is 2.9:1); help and gain are light text on cobalt. */
const toneText = { harm: 'bg-alarm text-on-alarm border-alarm', help: 'text-relief-ink border-relief-ink', gain: 'text-ink-muted border-ink-muted', neutral: 'text-ink-muted border-ink-muted' } as const;

/** Type sizes from largest to smallest; the headline takes the largest one its content fits at. */
const SIZES = ['text-[clamp(26px,2.9vw,44px)]', 'text-[clamp(22px,2.3vw,34px)]', 'text-[clamp(20px,1.9vw,28px)]', 'text-[clamp(17px,1.5vw,22px)]'];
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
        'relative w-full max-w-[920px] ' +
        (fit === 'grow' ? 'min-h-[176px] lg:min-h-[clamp(104px,15vh,170px)]' : 'h-[176px] overflow-hidden lg:h-[clamp(104px,15vh,170px)]')
      }
    >
      {/* The meta line carries the stamp, so the line itself keeps the band's height for its words. */}
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] font-medium text-ink-muted">
        <span>
          {ended || clock >= DAY_END ? 'Monday, the whole day' : `Monday ${formatClock(clock)}`}
          {event && <span className="text-ink/80"> · {ended || clock >= DAY_END ? 'featured: ' : ''}{event.time}, {event.place}</span>}
        </span>
        {event?.stamp && (
          <span
            key={event.id}
            className={`inline-block -rotate-2 rounded-[4px] border-2 px-2 py-px text-[12px] font-semibold tracking-[0.12em] motion-safe:animate-[stamp-in_.35s_cubic-bezier(.2,1.4,.4,1)] ${toneText[event.outcome]}`}
          >
            {event.stamp}
          </span>
        )}
      </p>
      <h1 className={`mt-1.5 font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-ink ${size}`}>
        {event ? event.line : 'The campus wakes up. The cameras are already on.'}
      </h1>
      {/* Screen readers hear each new event once, not the clock ticking. */}
      <p aria-live="polite" className="sr-only">
        {event ? `${event.who[0] && !event.line.includes(event.who[0].name) ? `${event.who[0].name}. ` : ''}${event.line}${event.stamp ? ` Marked: ${event.stamp.toLowerCase()}.` : ''}` : ''}
      </p>
    </div>
  );
}
