// Can this browser draw the 3D campus, and how much of it?

export function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    // the probe's context is released at once: browsers allow only a few, and the world needs its own
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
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
