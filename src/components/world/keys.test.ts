// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { useHeldKeys } from './keys';

afterEach(() => vi.restoreAllMocks());
const key = (type: 'keydown' | 'keyup', k: string, code: string) => window.dispatchEvent(new KeyboardEvent(type, { key: k, code, cancelable: true }));

describe('walking keys', () => {
  test('a key let go after Shift or Caps Lock changed is still let go', () => {
    const { result } = renderHook(() => useHeldKeys());
    key('keydown', 'w', 'KeyW');
    expect(result.current.current.size).toBe(1);
    key('keyup', 'W', 'KeyW');
    expect(result.current.current.size).toBe(0);
  });

  test('leaving the walk removes every listener, the window blur included', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useHeldKeys());
    unmount();
    expect(remove.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining(['keydown', 'keyup', 'blur']));
  });
});
