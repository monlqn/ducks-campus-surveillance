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
  for (const d of model.decisions) d.rationale.evidence.forEach((k) => keys.add(k));
  for (const f of model.flags) f.evidence.forEach((k) => keys.add(k));
  return keys;
}

/** One place on the model page that cites a source: its label and the #anchor it lives at. */
export interface Citing {
  label: string;
  anchor: string;
}

/**
 * For each cited reference key, every rule or legal note that cites it, in model order. Anchors match the ids the
 * model page renders: `<variable>-<option>` for a decision rule, the interaction id, `note-<flag id>` for a note.
 */
export function citingRules(model: Model): Map<string, Citing[]> {
  const by = new Map<string, Citing[]>();
  const add = (keys: string[], c: Citing) => {
    for (const k of keys) {
      const list = by.get(k) ?? [];
      if (!list.some((x) => x.anchor === c.anchor)) list.push(c);
      by.set(k, list);
    }
  };
  for (const v of model.variables) for (const o of v.options) add(o.rationale.evidence, { label: `${v.label}: ${o.label}`, anchor: `${v.id}-${o.id}` });
  for (const i of model.interactions) add(i.rationale.evidence, { label: `${i.id}. ${i.title}`, anchor: i.id });
  for (const d of model.decisions) add(d.rationale.evidence, { label: d.label, anchor: d.id });
  for (const f of model.flags) add(f.evidence, { label: f.title, anchor: `note-${f.id}` });
  return by;
}
