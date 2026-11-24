// The alert the operator must decide: what the camera saw, who the system thinks it is, the match score, and three
// calls. It shows only what the system shows: never whether the alert is right (the verdict reveals that). Locked out
// (no human review) it shows the same alert with the calls disabled and the reason.
import { useEffect, useRef } from 'react';
import { cameraFor } from './campus';
import { CameraFeed } from './CameraFeed';
import type { Choice, Config, DayEvent } from '@/model/types';

interface Props {
  event: DayEvent;
  config: Config;
  mode: 'locked' | 'sample' | 'all';
  onDecide: (choice: Choice) => void;
  /** Why the calls are disabled, when it is not "no human review" (e.g. a spot check passed this one over). */
  reason?: string;
  /** Move focus to the question on mount (yes for an alert that waits; no for one shown in passing). */
  focus?: boolean;
  /** A live picture from that camera in the 3D campus. */
  live?: React.ReactNode;
}

const KIND = { attendance: 'Attendance', identity: 'Identity match', watchlist: 'Watchlist match' } as const;
const ASK = {
  attendance: 'The system did not see this student in class.',
  identity: 'The system says this is someone else on its records.',
  watchlist: 'The system says this person is on the watchlist.',
} as const;
const KEYS: Record<string, Choice> = { c: 'confirm', r: 'review', d: 'dismiss' };

const quiet =
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/30 px-5 text-[15px] font-medium text-white transition-colors hover:border-white/80 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alarm';
const kbd = 'rounded border border-current/40 px-1 text-[11px] font-semibold opacity-70 max-sm:hidden';

export function AlertCard({ event, config, mode, onDecide, reason, focus = true, live }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const alert = event.alert!;
  const person = event.who[0];
  const seen = cameraFor(config, event.place);
  const locked = mode === 'locked';

  // Focus the question, not a button: a stray Enter must never make a call.
  useEffect(() => {
    if (focus) heading.current?.focus();
  }, [event.id, focus]);

  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.closest('input, select, textarea, [contenteditable="true"]') || t.isContentEditable)) return;
      const choice = KEYS[e.key.toLowerCase()];
      if (!choice) return;
      e.preventDefault();
      onDecide(choice);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, onDecide]);

  return (
    <section aria-labelledby={`alert-${event.id}`} className="rounded-[var(--r-lg)] bg-scene-edge p-4 text-white shadow-[0_16px_40px_rgb(5_12_50/0.35)] motion-safe:animate-[feed-in_.28s_cubic-bezier(.2,.8,.2,1)_both]">
      <div className="flex flex-col gap-4 sm:flex-row">
        {seen && <CameraFeed event={event} number={seen.number} reader={config.processing === 'on-device'} tag="FLAGGED" live={live} className="shrink-0 max-sm:w-full" />}
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[13px] font-medium text-scene-muted">
            <span aria-hidden="true" className="size-2 rounded-full bg-alarm motion-safe:animate-[rec-blink_1.6s_steps(2)_infinite]" />
            Alert · {KIND[alert.kind]} · {event.time}, {event.place}
          </p>
          <h2 id={`alert-${event.id}`} ref={heading} tabIndex={-1} className="mt-1.5 text-[22px] font-semibold leading-tight tracking-[-0.01em] outline-none">
            {alert.id === 'you' ? `Is this the student who entered at ${event.time}?` : `Is this ${person?.name ?? 'the person on record'}?`}
          </h2>
          <p className="mt-1.5 max-w-[46ch] text-[15px] leading-snug text-scene-muted">{ASK[alert.kind]}</p>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-[13px] text-scene-muted">Match score</span>
            <span className="text-[26px] font-semibold tabular-nums leading-none">{alert.score.toFixed(2)}</span>
            <span className="text-[13px] text-scene-muted">out of 1.00</span>
          </p>
        </div>
      </div>

      {locked ? (
        <p className="mt-4 text-[14px] font-medium text-white">{reason ?? 'Actioned automatically: no human review. The rules set review to None, so nobody can stop this.'}</p>
      ) : null}
      <div role="group" aria-label="Your call" className="mt-4 flex flex-wrap gap-2 max-sm:grid max-sm:grid-cols-1">
        <button type="button" disabled={locked} onClick={() => onDecide('confirm')} aria-keyshortcuts="C" className="btn btn--primary h-11 disabled:cursor-not-allowed disabled:opacity-45">
          Confirm <kbd aria-hidden="true" className={kbd}>C</kbd>
        </button>
        <button type="button" disabled={locked} onClick={() => onDecide('review')} aria-keyshortcuts="R" className={quiet}>
          Send for review <kbd aria-hidden="true" className={kbd}>R</kbd>
        </button>
        <button type="button" disabled={locked} onClick={() => onDecide('dismiss')} aria-keyshortcuts="D" className={quiet}>
          Dismiss <kbd aria-hidden="true" className={kbd}>D</kbd>
        </button>
      </div>
    </section>
  );
}
