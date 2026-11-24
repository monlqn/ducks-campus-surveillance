// Can this browser draw the 3D campus, and how much of it?

export function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** 'low': no shadows, fewer people, lower resolution. Few cores or a very dense screen mean a phone that will struggle. */
export function tier(device: { cores: number; dpr: number } = {
  cores: typeof navigator === 'undefined' ? 8 : navigator.hardwareConcurrency || 4,
  dpr: typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1,
}): 'high' | 'low' {
  return device.cores <= 4 || device.dpr > 2.5 ? 'low' : 'high';
}
