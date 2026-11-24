import { cn } from '@/lib/utils';
import type { Choice, DayEvent, Outcome } from '@/model/types';
import { modelHref, ruleLabel } from '@/components/sim/format';
import { OUTCOME_WORD } from './labels';

export type Change = 'new' | 'gone';
export interface RecordRow {
  event: DayEvent;
  change?: Change;
  /** The operator's call on this alert. */
  call?: Choice;
}

const CALL_WORD: Record<Choice, string> = { confirm: 'Confirm', review: 'Send for review', dismiss: 'Dismiss' };

interface Props {
  rows: RecordRow[];
  selectedId?: string;
  onSelect: (id: string) => void;
  /** What "new" and "gone" are measured against, in words. */
  baseline: string | null;
  /** The whole day has been shown: an empty record then means nothing happened, not that nothing has yet. */
  ended?: boolean;
  /** The shift has not started: nothing can be written yet. */
  ready?: boolean;
}

/** One dot per outcome on the timeline's spine. Colour is a fill only; the outcome word is read out beside it. */
const DOT: Record<Outcome, string> = {
  harm: 'bg-alarm',
  help: 'bg-relief ring-1 ring-sheet-ink/25',
  gain: 'bg-sheet-muted',
  neutral: 'bg-sheet-muted',
};

/**
 * What the system wrote down today, newest first, as a timeline: time in a gutter, a dot on a hairline spine, the
 * person, the line. Changes since the baseline are marked. The selected entry (the one the headline shows) carries
 * the single link to the rule behind it, named after that rule.
 */
export function Record({ rows, selectedId, onSelect, baseline, ended = false, ready = false }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-col rounded-[var(--r-lg)] bg-sheet text-sheet-ink shadow-[0_20px_40px_rgb(5_12_50/0.35)]">
      <div className="border-b border-sheet-rule px-5 pb-3 pt-4">
        <h2 className="text-[20px] font-medium tracking-[-0.01em]">The record</h2>
        <p className="mt-0.5 text-[13px] leading-snug text-sheet-muted">
          What the system wrote down today. Select an entry to see it on campus.
          {baseline && <span className="block font-medium text-sheet-ink">Marked against {baseline}.</span>}
        </p>
      </div>
      <ol aria-label="The record" className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2 [scrollbar-width:thin]">
        {rows.length === 0 && (
          <li className="px-2 py-3 text-sm text-sheet-muted">{ready ? 'The shift has not begun. Press Start shift.' : ended ? 'Nothing happened today that the system recorded.' : 'Nothing written yet. The day has just begun.'}</li>
        )}
        {rows.map(({ event: e, change, call }) => {
          const who = e.who[0]?.name ?? e.place;
          const selected = selectedId === e.id;
          return (
            <li
              key={e.id + (change ?? '')}
              data-event={e.id}
              data-change={change}
              className={cn(
                'group relative grid grid-cols-[44px_14px_minmax(0,1fr)] gap-x-2 rounded-[12px] px-2 py-2.5',
                selected && 'bg-sheet-rule/60',
                change === 'new' && 'motion-safe:animate-[record-in_.6s_ease-out]',
                change === 'gone' && 'opacity-55',
              )}
            >
              <span className="pt-px text-[12px] font-medium tabular-nums text-sheet-muted">{e.time}</span>
              {/* the spine: a hairline through every row, a dot on this one */}
              <span aria-hidden="true" className="relative flex justify-center">
                <span className="absolute -bottom-2.5 -top-2.5 w-px bg-sheet-rule group-first:top-2 group-last:bottom-auto group-last:h-3" />
                <span className={cn('relative mt-1 size-2.5 rounded-full', DOT[e.outcome])} />
              </span>
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelect(e.id)}
                  aria-current={selected ? 'true' : undefined}
                  className="w-full rounded-[6px] text-left outline-none focus-visible:ring-2 focus-visible:ring-alarm"
                >
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[14px] font-semibold">{who}</span>
                    {e.stamp && (
                      <span className="-rotate-2 rounded-[3px] border-[1.5px] border-stamp px-1.5 text-[10px] font-semibold tracking-[0.1em] text-stamp">{e.stamp}</span>
                    )}
                    {call && <span className="rounded-full bg-sheet-ink px-1.5 text-[10px] font-semibold text-white">Your call: {CALL_WORD[call]}</span>}
                    {change === 'new' && <span className="rounded-full bg-alarm px-1.5 text-[10px] font-semibold text-on-alarm">New</span>}
                    {change === 'gone' && <span className="rounded-full bg-sheet-muted px-1.5 text-[10px] font-semibold text-white">Gone</span>}
                    <span className="sr-only">{OUTCOME_WORD[e.outcome]}.</span>
                  </span>
                  <span className={cn('mt-0.5 block text-[14px] leading-snug', change === 'gone' && 'line-through', (e.outcome === 'gain' || e.outcome === 'neutral') && 'text-sheet-muted')}>
                    {e.line}
                  </span>
                </button>
                {selected && change !== 'gone' && (
                  <a href={modelHref(e.cites.rules[0])} className="link mt-1.5 inline-block text-[13px] text-sheet-ink">
                    Read the rule: {ruleLabel(e.cites.rules[0])}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
