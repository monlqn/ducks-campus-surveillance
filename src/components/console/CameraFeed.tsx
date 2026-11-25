// What the camera saw: a small CCTV monitor in the map's corner for the event in view. Drawn, never photographed:
// a flat figure with no face, a detection box that locks on, and the system's verdict. Under on-card templates the
// gate has a card reader instead, and the monitor says so.
import { CreditCard } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { DayEvent } from '@/model/types';
import { looks, lookOf } from './Walker';

interface Props {
  event: DayEvent;
  /** The camera's number in the console's list. */
  number: number;
  /** The gate checks a template on the student's card: there is no camera feed to show. */
  reader: boolean;
  /** Overrides the verdict on the tag, e.g. "FLAGGED" while the operator has not decided (the stamp would tell). */
  tag?: string;
  /** A live picture from the 3D campus, drawn in place of the flat frame. */
  live?: ReactNode;
  className?: string;
}

const tone = {
  harm: { box: 'stroke-alarm', tag: 'fill-alarm', ink: 'fill-on-alarm' },
  help: { box: 'stroke-relief', tag: 'fill-relief', ink: 'fill-world-sheet-ink' },
  gain: { box: 'stroke-world-sheet', tag: 'fill-world-sheet', ink: 'fill-world-sheet-ink' },
  neutral: { box: 'stroke-world-sheet', tag: 'fill-world-sheet', ink: 'fill-world-sheet-ink' },
} as const;

const verdict = (e: DayEvent) => e.stamp ?? (e.outcome === 'help' ? 'VERIFIED' : e.outcome === 'harm' ? 'FLAGGED' : 'MATCHED');

export function CameraFeed({ event, number, reader, tag, live, className }: Props) {
  const scan = useId();
  const person = event.who[0];
  const cam = `CAM ${String(number).padStart(2, '0')}`;
  const said = tag ?? verdict(event);
  // The tag on the picture is a CCTV label, short enough for the feed: You, unnamed, are only the 07:15 entry.
  const tagName = event.alert?.id === 'you' ? `Entered ${event.time}` : person?.name;
  const label = reader
    ? `Card reader at ${event.place}: the template is checked on the card, nothing stored`
    : `Camera ${number} at ${event.place} sees ${person?.name ?? 'someone'}: ${said.toLowerCase()}`;
  const { shirt, skin } = looks(person ? lookOf(person.id) : 0);
  const t = tone[event.outcome];

  return (
    <figure
      role="img"
      aria-label={label}
      className={cn(
        'pointer-events-none w-[248px] overflow-hidden rounded-[12px] border border-white/20 bg-world-scene-edge-dark shadow-[0_12px_32px_rgb(5_12_50/0.45)] max-sm:w-[172px] motion-safe:animate-[feed-in_.28s_cubic-bezier(.2,.8,.2,1)_both]',
        className,
      )}
    >
      <figcaption aria-hidden="true" className="flex items-center gap-1.5 border-b border-white/10 px-2.5 py-1.5 text-[11px] font-medium tabular-nums text-world-scene-muted">
        <span className="size-1.5 rounded-full bg-alarm motion-safe:animate-[rec-blink_1.6s_steps(2)_infinite]" />
        <span className="text-white">{reader ? 'READER' : cam}</span>
        <span className="truncate">· {event.place}</span>
        <span className="ml-auto">{event.time}</span>
      </figcaption>

      {live && !reader ? (
        <div className="relative">
          {live}
          <span aria-hidden="true" className="absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-world-sheet px-1.5 text-[10px] font-semibold text-world-sheet-ink">
            {tagName} · {said}
          </span>
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 border-2 border-world-sheet [clip-path:polygon(0_0,30%_0,30%_6%,6%_6%,6%_30%,0_30%,0_70%,6%_70%,6%_94%,30%_94%,30%_100%,70%_100%,70%_94%,94%_94%,94%_70%,100%_70%,100%_30%,94%_30%,94%_6%,70%_6%,70%_0,100%_0,100%_100%,0_100%)] motion-safe:animate-[lock-on_.4s_cubic-bezier(.2,.8,.2,1)_both]" />
        </div>
      ) : reader ? (
        <div aria-hidden="true" className="grid h-[132px] place-items-center px-4 text-center max-sm:h-[96px]">
          <div>
            <CreditCard className="mx-auto size-7 text-relief" />
            <p className="mt-2 text-[12px] leading-snug text-white">Template checked on the card</p>
            <p className="text-[11px] text-world-scene-muted">Nothing stored on campus</p>
          </div>
        </div>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 248 132" className="block h-auto w-full">
          <defs>
            <pattern id={scan} width="4" height="3" patternUnits="userSpaceOnUse">
              <rect width="4" height="1" className="fill-white/[0.05]" />
            </pattern>
          </defs>
          {/* a corridor seen from above the gate: back wall, floor lines to a vanishing point */}
          <rect width="248" height="46" className="fill-world-scene-edge" />
          {[-150, -70, 0, 70, 150].map((dx) => (
            <line key={dx} x1={124 + dx * 0.25} y1="46" x2={124 + dx * 1.4} y2="132" strokeWidth="1" className="stroke-white/10" />
          ))}
          {/* passers-by, out of focus */}
          <g className="fill-white/[0.12]">
            <circle cx="36" cy="64" r="9" />
            <rect x="24" y="74" width="24" height="40" rx="10" />
            <circle cx="214" cy="60" r="8" />
            <rect x="203" y="69" width="22" height="36" rx="9" />
          </g>
          {/* the person, from the front: no face is drawn */}
          <rect x="82" y="96" width="84" height="48" rx="22" className={shirt} />
          <rect x="116" y="84" width="16" height="16" className={skin} />
          <ellipse cx="124" cy="70" rx="20" ry="23" className={skin} />
          <path d="M104 66 Q106 44 124 45 Q142 44 144 66 Q138 55 124 55 Q110 55 104 66 Z" className="fill-hair" />
          {person?.traits.masked && (
            <g data-part="mask">
              <rect x="108" y="72" width="32" height="16" rx="6" className="fill-world-sheet" />
              <line x1="104" y1="70" x2="109" y2="76" strokeWidth="1.5" className="stroke-world-sheet" />
              <line x1="144" y1="70" x2="139" y2="76" strokeWidth="1.5" className="stroke-world-sheet" />
            </g>
          )}
          {/* the detection box locks on: corner brackets round the head */}
          <g className={cn('fill-none [transform-box:fill-box] [transform-origin:center] motion-safe:animate-[lock-on_.4s_cubic-bezier(.2,.8,.2,1)_both]', tag ? 'stroke-world-sheet' : t.box)} strokeWidth="2.5">
            <path d="M94 52 v-12 h12 M142 40 h12 v12 M154 88 v12 h-12 M106 100 h-12 v-12" />
          </g>
          <g transform="translate(94 22)">
            <rect width={Math.min(154, 14 + (tagName?.length ?? 0) * 6.2 + said.length * 6.4)} height="16" rx="3" className={tag ? 'fill-world-sheet' : t.tag} />
            <text x="6" y="11.5" className={cn('text-[10px] font-semibold', tag ? 'fill-world-sheet-ink' : t.ink)}>
              {tagName} · {said}
            </text>
          </g>
          <rect width="248" height="132" fill={`url(#${scan})`} />
        </svg>
      )}
    </figure>
  );
}
