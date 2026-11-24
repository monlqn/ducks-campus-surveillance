// Shareable links: the current decisions (and an optional pinned comparison) live in the URL.
// Nothing about the visitor is stored anywhere.
import type { Config, Model } from './types';

const isValid = (model: Model, variableId: string, optionId: string | null) =>
  !!optionId && !!model.variables.find((v) => v.id === variableId)?.options.some((o) => o.id === optionId);

function params(search: string): URLSearchParams {
  try {
    return new URLSearchParams(search);
  } catch {
    return new URLSearchParams();
  }
}

/** Compact form of a whole configuration: option ids in variable order, joined by dots. */
export function compareToParam(config: Config, model: Model): string {
  return model.variables.map((v) => config[v.id]).join('.');
}

/** Only variables that differ from the defaults are written; `compare` adds a `cmp` param. */
export function configToSearch(config: Config, model: Model, compare?: Config | null): string {
  const p = new URLSearchParams();
  for (const v of model.variables) {
    if (config[v.id] !== model.defaults[v.id]) p.set(v.id, config[v.id]);
  }
  if (compare) p.set('cmp', compareToParam(compare, model));
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** Unknown or missing values fall back to the default for that variable only. */
/** The config a URL asks for: each valid variable it carries, the rest from `start` (the model's defaults unless given). */
export function searchToConfig(search: string, model: Model, start: Config = model.defaults): Config {
  const p = params(search);
  const config = { ...start };
  for (const v of model.variables) {
    const value = p.get(v.id);
    if (isValid(model, v.id, value)) config[v.id] = value as string;
  }
  return config;
}

/** Returns the pinned comparison, or null if absent or not fully valid. */
export function searchToCompare(search: string, model: Model): Config | null {
  const raw = params(search).get('cmp');
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== model.variables.length) return null;
  const config = {} as Config;
  for (const [i, v] of model.variables.entries()) {
    if (!isValid(model, v.id, parts[i])) return null;
    config[v.id] = parts[i];
  }
  return config;
}
