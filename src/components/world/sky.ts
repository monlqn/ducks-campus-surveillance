// The sun over the campus at a clock time: it rises at 06:00, is highest at noon, sets at 18:00. Low sun is warm;
// after dusk the windows and lamps come on. No clock (the whole day at a glance) is plain noon. Pure.

export interface Sun {
  /** Where the light comes from (world units, toward the campus centre). */
  dir: [number, number, number];
  intensity: number;
  /** 0 neutral to 1 fully warm (sunrise, sunset). */
  warmth: number;
  /** Windows and lamps lit. */
  lights: boolean;
}

export function sunFor(clock: number | undefined): Sun {
  const h = clock === undefined ? 12 : clock / 60;
  const angle = ((h - 6) / 12) * Math.PI;
  const up = Math.sin(angle);
  const day = Math.max(0, up);
  return {
    dir: [-Math.cos(angle) * 24, 4 + day * 26, 10],
    intensity: +(0.15 + 1.75 * day).toFixed(3),
    warmth: +(day > 0 ? Math.max(0, 1 - up * 1.6) : 0).toFixed(3),
    lights: h < 6.4 || h > 18.3,
  };
}
