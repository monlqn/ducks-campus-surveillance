import type { DayEvent } from '@/model/types';
import { DAY_END, formatClock } from './useDay';

interface Props {
  clock: number;
  event?: DayEvent;
  /** True when showing the whole day rather than a moment in it. */
  ended: boolean;
}

const toneText = { harm: 'text-alarm border-alarm', help: 'text-relief border-relief', gain: 'text-gain border-gain', neutral: 'text-gain border-gain' } as const;

/** The current moment in huge type. Fixed height: changing text never moves the page. */
export function Headline({ clock, event, ended }: Props) {
  const long = (event?.line.length ?? 0) > 95;
  return (
    <div className="pointer-events-none relative z-10 h-[200px] lg:h-[clamp(200px,34vh,300px)] w-[min(620px,100%)] overflow-hidden">
      <p className="text-sm font-extrabold tracking-wide text-scene-muted">
        {ended || clock >= DAY_END ? 'Monday, the whole day' : `Monday ${formatClock(clock)}`}
        {event && <span className="text-white/80"> · {ended || clock >= DAY_END ? 'featured: ' : ''}{event.time}, {event.place}</span>}
      </p>
      <h1
        className={
          'mt-1.5 font-extrabold leading-[1.04] tracking-[-0.025em] text-balance text-white ' +
          (long ? 'text-[clamp(22px,2.5vw,38px)]' : 'text-[clamp(26px,3.3vw,50px)]')
        }
      >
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
