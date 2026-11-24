import { ArrowDown, ArrowUp } from 'lucide-react';
import { model } from '@/model/model';
import type { Result } from '@/model/types';
import { band, bandWord, signed } from '@/components/sim/format';
import { ScoreBar } from './ScoreBar';

interface Props {
  result: Result;
  pinned: Result | null;
}

/**
 * The six indicators as meters. Each number is in ink with its bar under it; the bar's colour and the band word say
 * whether it is strained, mixed or strong, so colour is never the only carrier (the orange that marks a strained score
 * is 2.9:1 as text on this cobalt, so it is used as a fill, never for words or digits). Hypothetical values.
 */
export function Audit({ result, pinned }: Props) {
  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-4">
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
            className="flex min-w-0 flex-col"
          >
            <span className="flex items-baseline gap-1.5">
              <span className="text-[28px] font-semibold leading-none text-white">{score}</span>
              {delta !== null && delta !== 0 && (
                <span className="flex items-center text-xs font-medium tabular-nums text-white/85">
                  {delta < 0 ? <ArrowDown aria-hidden="true" className="size-3" /> : <ArrowUp aria-hidden="true" className="size-3" />}
                  {Math.abs(delta)}
                </span>
              )}
            </span>
            <ScoreBar score={score} className="mt-1.5" />
            <span className="mt-1 text-[12px] leading-tight text-scene-muted">
              {i.short} · <span className="text-white">{bandWord[b]}</span>
              {beyond && <span className="block text-white">beyond scale ({signed(raw)})</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
