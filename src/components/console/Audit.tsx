import { cn } from '@/lib/utils';
import { model } from '@/model/model';
import type { Result } from '@/model/types';
import { band, bandWord, signed } from '@/components/sim/format';

interface Props {
  result: Result;
  pinned: Result | null;
}

const tone = { low: 'text-alarm', mid: 'text-white', high: 'text-relief' } as const;

/** The six indicators as meters. Hypothetical values, labelled here where they are shown. */
export function Audit({ result, pinned }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
      {model.indicators.map((i) => {
        const score = result.scores[i.key];
        const raw = result.raw[i.key];
        const b = band(score);
        const beyond = raw < 0 || raw > 100;
        const delta = pinned ? raw - pinned.raw[i.key] : null;
        const valueText = [
          `${score} out of 100, ${bandWord[b].toLowerCase()}`,
          beyond ? `beyond the scale (raw ${raw})` : null,
          delta === null ? null : delta === 0 ? 'same as pinned' : `${Math.abs(delta)} ${delta < 0 ? 'lower' : 'higher'} than pinned`,
        ]
          .filter(Boolean)
          .join('; ');
        return (
          <div
            key={i.key}
            role="meter"
            aria-label={i.name}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={score}
            aria-valuetext={valueText}
            title={`${i.name}: ${i.measures}`}
            className="flex flex-col"
          >
            <span className="flex items-baseline gap-1">
              <span className={cn('text-[28px] font-extrabold leading-none tabular-nums', tone[b])}>{score}</span>
              {delta !== null && delta !== 0 && (
                <span className={cn('text-xs font-bold tabular-nums', delta < 0 ? 'text-alarm' : 'text-relief')}>{signed(delta)}</span>
              )}
            </span>
            <span className="mt-0.5 text-[11px] font-bold text-scene-muted">
              {i.short}
              {beyond && <span className="text-alarm"> · beyond scale ({signed(raw)})</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
