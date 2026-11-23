/** Prefix an internal path with the site base (GitHub Pages serves under /ducks-campus-surveillance/). */
export function href(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${base}/${clean}`;
}

export const nav = [
  { path: '', label: 'Overview' },
  { path: 'simulator/', label: 'Simulator' },
  { path: 'ethics/', label: 'Ethics' },
  { path: 'model/', label: 'How the model works' },
  { path: 'references/', label: 'References' },
  { path: 'team/', label: 'Team & AI use' },
] as const;
