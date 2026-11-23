import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Indicator } from '@/model/types';
import { band, bandWord, signed } from './format';

interface Props {
  indicator: Indicator;
  raw: number;
  score: number;
  /** Raw and displayed score of the pinned comparison, if any. */
  pinnedRaw?: number;
  pinnedScore?: number;
}

const fill = { low: 'bg-score-low', mid: 'bg-score-mid', high: 'bg-score-high' } as const;
const chip = { low: 'bg-score-low-soft', mid: 'bg-score-mid-soft', high: 'bg-score-high-soft' } as const;

export function IndicatorMeter({ indicator, raw, score, pinnedRaw, pinnedScore }: Props) {
  const b = band(score);
  const beyond = raw < 0 || raw > 100;
  const delta = pinnedRaw === undefined ? null : raw - pinnedRaw;

  const valueText = [
    `${score} out of 100, ${bandWord[b].toLowerCase()}`,
    beyond ? `beyond the scale (raw ${raw})` : null,
    delta === null ? null : delta === 0 ? 'same as pinned' : `${Math.abs(delta)} ${delta < 0 ? 'lower' : 'higher'} than pinned`,
  ]
    .filter(Boolean)
    .join('; ');

  const notes = [
    beyond ? `beyond the scale, raw ${signed(raw)}` : null,
    delta === null ? null : delta === 0 ? 'same as pinned' : `${signed(delta)} vs pinned`,
  ].filter(Boolean);

  return (
    <div
      role="meter"
      aria-label={indicator.name}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score}
      aria-valuetext={valueText}
      className="py-2.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold leading-snug">{indicator.name}</p>
          {notes.length > 0 && (
            <p className={cn('mt-0.5 text-xs tabular-nums first-letter:uppercase', delta ? 'font-bold' : 'text-muted-foreground')}>
              {notes.join('; ')}
            </p>
          )}
        </div>
        <p className="flex shrink-0 items-baseline gap-2">
          <span className={cn('rounded-sm px-1.5 py-px text-xs font-bold text-foreground', chip[b])}>{bandWord[b]}</span>
          <span className="w-9 text-right text-2xl font-bold leading-none tabular-nums">{score}</span>
        </p>
      </div>

      <div className="relative mt-2 h-2 rounded-full bg-track" aria-hidden="true">
        <div className={cn('absolute inset-y-0 left-0 rounded-full transition-[width] duration-300', fill[b])} style={{ width: `${score}%` }} />
        <div className="absolute -inset-y-1 left-1/2 w-px bg-baseline" title="Starting point (50)" />
        {pinnedScore !== undefined && (
          <div
            className="absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-full border border-card bg-foreground"
            style={{ left: `${pinnedScore}%` }}
            title={`Pinned: ${pinnedScore}`}
          />
        )}
        {raw < 0 && <ChevronsLeft className="absolute left-0 top-1/2 size-4 -translate-y-1/2 text-score-low" />}
        {raw > 100 && <ChevronsRight className="absolute right-0 top-1/2 size-4 -translate-y-1/2 text-card" />}
      </div>

    </div>
  );
}
