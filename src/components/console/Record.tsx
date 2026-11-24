import { cn } from '@/lib/utils';
import type { DayEvent } from '@/model/types';
import { modelHref } from '@/components/sim/format';
import { OUTCOME_WORD } from './labels';

export type Change = 'new' | 'gone';
export interface RecordRow {
  event: DayEvent;
  change?: Change;
}

interface Props {
  rows: RecordRow[];
  selectedId?: string;
  onSelect: (id: string) => void;
  /** What "new" and "gone" are measured against, in words. */
  baseline: string | null;
  /** The whole day has been shown: an empty record then means nothing happened, not that nothing has yet. */
  ended?: boolean;
}

/** What the system wrote down today, newest first. Changes since the baseline are marked. */
export function Record({ rows, selectedId, onSelect, baseline, ended = false }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-col rounded-md bg-sheet text-sheet-ink shadow-[0_20px_40px_rgb(5_12_50/0.35)]">
      <div className="border-b border-sheet-rule px-4 pb-2 pt-3">
        <h2 className="text-xl font-extrabold">The record</h2>
        <p className="text-xs text-sheet-muted">
          What the system wrote down today. Click an entry to see it on campus.
          {baseline && <span className="block font-bold text-sheet-ink">Marked against {baseline}.</span>}
        </p>
      </div>
      <ol aria-label="The record" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 [scrollbar-width:thin]">
        {rows.length === 0 && <li className="py-3 text-sm text-sheet-muted">{ended ? 'Nothing happened today that the system recorded.' : 'Nothing written yet. The day has just begun.'}</li>}
        {rows.map(({ event: e, change }) => {
          const who = e.who[0]?.name ?? e.place;
          return (
            <li
              key={e.id + (change ?? '')}
              data-event={e.id}
              data-change={change}
              className={cn(
                'border-t border-sheet-rule py-2.5 first:border-t-0',
                change === 'new' && 'motion-safe:animate-[record-in_.6s_ease-out]',
                change === 'gone' && 'opacity-55',
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(e.id)}
                aria-current={selectedId === e.id ? 'true' : undefined}
                className="w-full rounded-sm text-left outline-none focus-visible:ring-3 focus-visible:ring-stamp aria-[current=true]:bg-sheet-rule/60"
              >
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-xs font-bold tabular-nums text-sheet-muted">{e.time}</span>
                  <span className={cn('text-sm font-extrabold', e.outcome === 'harm' && 'text-alarm')}>{who}</span>
                  {e.stamp && (
                    <span className="-rotate-2 rounded-[3px] border-[1.5px] border-stamp px-1.5 text-[10px] font-black tracking-[0.12em] text-stamp">{e.stamp}</span>
                  )}
                  {change === 'new' && <span className="rounded-full bg-alarm px-1.5 text-[10px] font-black text-on-alarm">NEW</span>}
                  {change === 'gone' && <span className="rounded-full bg-sheet-muted px-1.5 text-[10px] font-black text-white">GONE</span>}
                  <span className="sr-only">{OUTCOME_WORD[e.outcome]}.</span>
                </span>
                <span className={cn('mt-1 block text-sm leading-snug', change === 'gone' && 'line-through', e.outcome === 'gain' && 'text-sheet-muted')}>
                  {e.line}
                </span>
              </button>
              <a href={modelHref(e.cites.rules[0])} className="mt-1 inline-block text-xs font-bold text-stamp underline-offset-2 hover:underline">
                Why? The rule behind this
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
