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

/** A model-page anchor as words: an option's label, or "I1. <title>" for an interaction; the anchor itself if unknown. */
export function ruleLabel(anchor: string): string {
  const interaction = model.interactions.find((i) => i.id === anchor);
  if (interaction) return `${interaction.id}. ${interaction.title}`;
  for (const v of model.variables) for (const o of v.options) if (`${v.id}-${o.id}` === anchor) return o.label;
  return anchor;
}
