import { useSyncExternalStore } from 'react';

const has = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/** Whether a media query matches, kept current. False while rendering on the server and where matchMedia is missing. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (!has()) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => has() && window.matchMedia(query).matches,
    () => false,
  );
}
