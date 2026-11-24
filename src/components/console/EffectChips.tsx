import { cn } from '@/lib/utils';
import { model } from '@/model/model';
import type { Effects } from '@/model/types';
import { signed } from '@/components/sim/format';

interface Props {
  effects: Effects;
  /** Show only the largest effects (closed rows); omit for all. */
  max?: number;
  /** Chips sit on the white selected card instead of the cobalt rail. */
  onLight?: boolean;
}

/** Direct effects of one option, largest first. Losses in alarm, gains in relief; words always accompany colour. */
export function EffectChips({ effects, max, onLight }: Props) {
  const items = model.indicators
    .filter((i) => effects[i.key])
    .map((i) => ({ i, n: effects[i.key] as number }))
    .sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
  const shown = max ? items.slice(0, max) : items;
  if (shown.length === 0) return <span className={cn('text-[11px] font-bold', onLight ? 'text-sheet-muted' : 'text-scene-muted')}>No direct effect</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {shown.map(({ i, n }) => (
        <span
          key={i.key}
          className={cn(
            'rounded-sm px-1.5 py-px text-[11px] font-bold tabular-nums',
            n < 0 ? 'bg-alarm text-on-alarm' : onLight ? 'bg-lawn text-white' : 'bg-relief text-sheet-ink',
          )}
        >
          {i.short} {signed(n)}
        </span>
      ))}
      {max && items.length > max && <span className={cn('text-[11px] font-bold', onLight ? 'text-sheet-muted' : 'text-scene-muted')}>+{items.length - max}</span>}
    </span>
  );
}
