// The keys that walk You: arrows and WASD, held in a set while down. Keyed by the physical key (`code`), so a key let
// go after Shift or Caps Lock changed (pressed as `w`, released as `W`) still lets go. Never while typing in a form
// control, nor with a modifier held (that is a browser shortcut).
import { useEffect, useRef } from 'react';
import type { Pt } from '@/components/console/campus';

/** Screen-up and screen-right on the ground, in grid units, for a camera looking from +x+z. */
const UP: Pt = [-Math.SQRT1_2, -Math.SQRT1_2];
const RIGHT: Pt = [Math.SQRT1_2, -Math.SQRT1_2];
const DOWN: Pt = [-UP[0], -UP[1]];
const LEFT: Pt = [-RIGHT[0], -RIGHT[1]];

export const KEYS: Record<string, Pt> = {
  ArrowUp: UP, KeyW: UP,
  ArrowDown: DOWN, KeyS: DOWN,
  ArrowRight: RIGHT, KeyD: RIGHT,
  ArrowLeft: LEFT, KeyA: LEFT,
};

/** The walking keys held right now. `onPress` hears each new press (a key walk cancels a tapped route). */
export function useHeldKeys(onPress?: () => void) {
  const held = useRef(new Set<string>());
  const press = useRef(onPress);
  press.current = onPress;
  useEffect(() => {
    const isField = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input, select, textarea, [contenteditable="true"]');
    const down = (e: KeyboardEvent) => {
      if (!(e.code in KEYS) || isField(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      held.current.add(e.code);
      press.current?.();
    };
    const up = (e: KeyboardEvent) => held.current.delete(e.code);
    const blur = () => held.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);
  return held;
}
