import { cn } from '@/lib/utils';
import { model } from '@/model/model';
import type { Effects } from '@/model/types';
import { signed } from '@/components/sim/format';

interface Props {
  effects: Effects;
  /** Show only the largest effects (closed rows); omit for all. */
  max?: number;
  /** Chips sit on a white surface (a selected card, the paper sheet): only the muted words change. */
  onLight?: boolean;
  /** sm: the console's dense rows. md: reading pages, where the chips are read, not scanned. */
  size?: 'sm' | 'md';
}

/**
 * Direct effects of one option, largest first. Losses on the alarm fill, gains on relief; both carry ink, so the
 * pair reads at 5:1 or more on cobalt and on paper alike. Words always accompany colour.
 */
export function EffectChips({ effects, max, onLight, size = 'sm' }: Props) {
  const items = model.indicators
    .filter((i) => effects[i.key])
    .map((i) => ({ i, n: effects[i.key] as number }))
    .sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
  const shown = max ? items.slice(0, max) : items;
  const text = size === 'md' ? 'text-[13px]' : 'text-[11px]';
  const muted = cn(text, 'font-medium', onLight ? 'text-sheet-muted' : 'text-scene-muted');
  if (shown.length === 0) return <span className={muted}>No direct effect</span>;
  return (
    <span className={cn('flex flex-wrap', size === 'md' ? 'gap-1.5' : 'gap-1')}>
      {shown.map(({ i, n }) => (
        <span
          key={i.key}
          className={cn(
            'rounded-sm font-semibold tabular-nums',
            size === 'md' ? 'px-2 py-0.5' : 'px-1.5 py-px',
            text,
            n < 0 ? 'bg-alarm text-on-alarm' : 'bg-relief text-sheet-ink',
          )}
        >
          {i.short} {signed(n)}
        </span>
      ))}
      {max && items.length > max && <span className={muted}>+{items.length - max}</span>}
    </span>
  );
}
