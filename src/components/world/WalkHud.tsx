// Seat 1's words, in HTML over the 3D world: the morning, how to move, the tag when a camera catches You, and the
// two ways to the desk. The tag never says who You were taken for: only the verdict does.
import { ArrowRight, SkipForward } from 'lucide-react';
import type { Config } from '@/model/types';
import { formatClock } from '@/components/console/useDay';

/** What a camera shows over You: a 1:N match score, or a card check at the gate. */
export function tagFor(c: Config): string {
  return c.matching === 'one-to-one' || c.processing === 'on-device' ? 'Verified · card' : 'Identified · 0.88';
}

interface Props {
  /** The tag over You right now, or none. */
  tag: string | null;
  /** You are at the Security office door. */
  nearOffice: boolean;
  onTakeDesk: () => void;
  onSkip: () => void;
  /** The walk's clock, in minutes after midnight. */
  clock?: number;
}

export function WalkHud({ tag, nearOffice, onTakeDesk, onSkip, clock }: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col p-4 text-white sm:p-6">
      <div className="flex flex-wrap-reverse items-start gap-3 max-sm:flex-col-reverse">
        <div className="max-w-[44ch] rounded-[var(--r-lg)] max-sm:max-w-none max-sm:self-stretch bg-scene-edge/85 px-4 py-3 shadow-[0_12px_32px_rgb(5_12_50/0.35)] backdrop-blur">
          <p className="text-[13px] font-medium tabular-nums text-scene-muted">{clock !== undefined ? `Monday ${formatClock(clock)}` : 'Monday'} · on foot</p>
          <p className="mt-1 text-[20px] font-semibold leading-tight">Monday. You have IS 201 at 08:00.</p>
          <p className="mt-1.5 text-[14px] leading-snug text-scene-muted">Walk with the arrow keys or WASD, or tap where to go. The Security office is by the gate.</p>
        </div>
        <button type="button" onClick={onSkip} className="pointer-events-auto ml-auto inline-flex max-sm:self-end h-10 shrink-0 items-center gap-2 rounded-full border border-white/30 bg-scene-edge/70 px-4 text-[14px] font-medium text-white backdrop-blur transition-colors hover:border-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alarm">
          <SkipForward aria-hidden="true" className="size-4" /> Skip to the desk
        </button>
      </div>

      <p role="status" aria-live="polite" className="mx-auto mt-6 empty:hidden">
        {tag && (
          <span className="inline-flex items-center gap-2 rounded-full bg-sheet px-4 py-2 text-[16px] font-semibold tabular-nums text-sheet-ink shadow-[0_12px_32px_rgb(5_12_50/0.45)] motion-safe:animate-[feed-in_.2s_ease-out_both]">
            <span aria-hidden="true" className="size-2 rounded-full bg-alarm" />
            {tag}
          </span>
        )}
      </p>

      {nearOffice && (
        <div className="mt-auto flex justify-center pb-2">
          <button type="button" onClick={onTakeDesk} className="btn btn--primary pointer-events-auto h-12 px-6 text-[16px] shadow-[0_12px_32px_rgb(5_12_50/0.45)]">
            Take the desk <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
