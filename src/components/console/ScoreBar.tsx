import { cn } from '@/lib/utils';
import { band, type Band } from '@/components/sim/format';

interface Props {
  /** 0 to 100, already held to the bar. */
  score: number;
  /** On the paper sheet: the high band switches to lawn, since relief on white is 1.4:1 (graphics need 3:1). */
  onLight?: boolean;
  className?: string;
}

const FILL: Record<'dark' | 'light', Record<Band, string>> = {
  dark: { low: 'bg-alarm', mid: 'bg-white/70', high: 'bg-relief' },
  light: { low: 'bg-alarm', mid: 'bg-sheet-muted', high: 'bg-lawn' },
};

/**
 * A score's mark: a thin 0-100 track, filled to the score in its band's colour. The number beside it stays in ink
 * (dataviz: text wears text tokens; the coloured mark carries the band). A zero keeps a stub so its band still shows.
 */
export function ScoreBar({ score, onLight, className }: Props) {
  return (
    <span aria-hidden="true" className={cn('block h-1 overflow-hidden rounded-full', onLight ? 'bg-sheet-rule' : 'bg-white/15', className)}>
      <span className={cn('block h-full rounded-full', FILL[onLight ? 'light' : 'dark'][band(score)])} style={{ width: `${Math.max(score, 4)}%` }} />
    </span>
  );
}
