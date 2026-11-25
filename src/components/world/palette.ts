// The 3D world's colours are the site's semantic tokens, read from CSS at runtime: one palette, two renderers.
export const PALETTE_KEYS = [
  'scene', 'scene-deep', 'scene-edge', 'scene-edge-dark', 'scene-grid', 'lawn', 'lawn-deep', 'road', 'road-line', 'avenue',
  'roof', 'wall-left', 'wall-right', 'canopy', 'canopy-lit', 'water', 'water-lit', 'sheet', 'sheet-ink', 'alarm',
  'alarm-soft', 'relief', 'gain', 'skin-1', 'skin-2', 'skin-3', 'hair', 'sunlight',
] as const;
export type PaletteKey = (typeof PALETTE_KEYS)[number];
export type Palette = Record<PaletteKey, string>;

export function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  // the world's own tokens (world-*) first; keys with no world twin (lawn, roof, alarm, ...) are shared names
  const read = (k: string) => css.getPropertyValue(`--world-${k}`).trim() || css.getPropertyValue(`--${k}`).trim();
  return Object.fromEntries(PALETTE_KEYS.map((k) => [k, read(k) || '#ffffff'])) as Palette;
}
