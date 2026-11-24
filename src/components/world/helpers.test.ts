// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { PALETTE_KEYS, readPalette } from './palette';
import { hasWebGL, tier } from './webgl';

afterEach(() => vi.restoreAllMocks());

describe('palette', () => {
  test('reads every colour the world uses from the site tokens', () => {
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ getPropertyValue: (name: string) => (name.startsWith('--') ? ' #123456 ' : '') } as unknown as CSSStyleDeclaration);
    const p = readPalette();
    for (const k of PALETTE_KEYS) expect(p[k], k).toBe('#123456');
  });
});

describe('webgl', () => {
  test('no WebGL context means no 3D', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(hasWebGL()).toBe(false);
  });
  test('a weak device gets the low tier', () => {
    expect(tier({ cores: 4, dpr: 2 })).toBe('low');
    expect(tier({ cores: 8, dpr: 3 })).toBe('low');
    expect(tier({ cores: 8, dpr: 2 })).toBe('high');
  });
});

describe('webgl probe', () => {
  test('the test context is released once the answer is known', () => {
    const loseContext = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ getExtension: () => ({ loseContext }) } as unknown as RenderingContext);
    expect(hasWebGL()).toBe(true);
    expect(loseContext).toHaveBeenCalled();
  });
});
