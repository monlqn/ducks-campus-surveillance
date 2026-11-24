/** Prefix an internal path with the site base (GitHub Pages serves under /ducks-campus-surveillance/). */
export function href(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${base}/${clean}`;
}

/** One-word nouns in the header; the simulator is the header's button. */
export const nav = [
  { path: 'overview/', label: 'Case' },
  { path: 'ethics/', label: 'Ethics' },
  { path: 'model/', label: 'Model' },
  { path: 'references/', label: 'Sources' },
  { path: 'team/', label: 'Team' },
] as const;

export const SIMULATOR_PATH = 'simulator/';
