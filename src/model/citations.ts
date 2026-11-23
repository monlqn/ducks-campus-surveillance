import type { Model } from './types';
import { references, type Reference } from './references';

/** All references, sorted the way an APA reference list is. */
export function sortedReferences(): [string, Reference][] {
  return Object.entries(references).sort(([, a], [, b]) => a.apa.localeCompare(b.apa, 'en', { sensitivity: 'base' }));
}

/** Every reference key the model's rules and notes cite. */
export function citedByModel(model: Model): Set<string> {
  const keys = new Set<string>();
  for (const v of model.variables) for (const o of v.options) o.rationale.evidence.forEach((k) => keys.add(k));
  for (const i of model.interactions) i.rationale.evidence.forEach((k) => keys.add(k));
  for (const f of model.flags) f.evidence.forEach((k) => keys.add(k));
  return keys;
}
