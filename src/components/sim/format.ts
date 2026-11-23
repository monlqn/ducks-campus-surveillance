import { model } from '@/model/model';
import type { Effects, IndicatorKey } from '@/model/types';

export type Band = 'low' | 'mid' | 'high';

/** Score bands used for colour. Words always accompany the colour. */
export function band(score: number): Band {
  if (score < 35) return 'low';
  if (score < 65) return 'mid';
  return 'high';
}

export const bandWord: Record<Band, string> = { low: 'Strained', mid: 'Mixed', high: 'Strong' };

/** Typographic minus for display. */
export function signed(n: number): string {
  if (n === 0) return '0';
  return n > 0 ? `+${n}` : `−${Math.abs(n)}`;
}

const shortName = Object.fromEntries(model.indicators.map((i) => [i.key, i.short])) as Record<IndicatorKey, string>;

export function describeEffects(effects: Effects): string {
  const parts = model.indicators
    .filter((i) => effects[i.key])
    .map((i) => `${shortName[i.key]} ${signed(effects[i.key] as number)}`);
  return parts.length ? parts.join(', ') : 'No change from the reference point';
}

export function modelHref(anchor: string): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/model/#${anchor}`;
}
