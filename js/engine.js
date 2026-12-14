// The calculation. Pure functions, no page code: the simulator, the model page and the tests all use these.
//
//   score(indicator) = clamp(0, 100, baseline
//                                    + the effects of every chosen option
//                                    + the effects of the first matching branch of every interaction)
//
// Ported unchanged in behaviour from the Astro version (src/model/engine.ts on main).

/** @typedef {'EQ'|'GV'|'FO'|'CE'|'PR'|'SA'|'CS'|'EF'} IndicatorKey */
/** @typedef {Partial<Record<IndicatorKey, number>>} Effects  Keys left out mean "no effect". */
/** @typedef {Record<string, string>} Config  The chosen option id for every variable. */
/** @typedef {Record<string, string[]>} Condition  For each listed variable, the chosen option must be one of these. */
/**
 * @typedef {object} FiredRule
 * @property {'option'|'interaction'} kind
 * @property {string} id      `${variableId}-${optionId}` for options; the interaction id for interactions.
 * @property {string} label
 * @property {Effects} effects
 */
/**
 * @typedef {object} Result
 * @property {Record<IndicatorKey, number>} raw     Unclamped totals: may fall outside 0–100.
 * @property {Record<IndicatorKey, number>} scores  Clamped to 0–100 for display.
 * @property {FiredRule[]} fired                    Every rule that changed a score, in model order.
 * @property {object[]} flags                       Every flag whose condition matches.
 */

/** @param {number} n */
export function clampScore(n) {
  return Math.max(0, Math.min(100, n));
}

/**
 * @param {Condition} when
 * @param {Config} config
 */
export function matches(when, config) {
  return Object.entries(when).every(([variableId, optionIds]) => optionIds.includes(config[variableId]));
}

/** The anchor used for an option rule on the model page, e.g. "consent-optin". */
export function ruleAnchor(variableId, optionId) {
  return `${variableId}-${optionId}`;
}

/** @param {Effects} effects */
const hasEffects = (effects) => Object.values(effects).some((n) => n !== 0);

/**
 * Score a configuration.
 * @param {object} model  js/model.js
 * @param {Config} config
 * @returns {Result}
 */
export function evaluate(model, config) {
  const raw = Object.fromEntries(model.indicators.map((i) => [i.key, model.baseline]));
  /** @type {FiredRule[]} */
  const fired = [];

  const apply = (effects) => {
    for (const [key, n] of Object.entries(effects)) raw[key] += n;
  };

  for (const variable of model.variables) {
    const option = variable.options.find((o) => o.id === config[variable.id]);
    if (!option || !hasEffects(option.effects)) continue;
    apply(option.effects);
    fired.push({ kind: 'option', id: ruleAnchor(variable.id, option.id), label: option.label, effects: option.effects });
  }

  for (const interaction of model.interactions) {
    // Branches are checked in order; at most one fires.
    const branch = interaction.branches.find((b) => matches(b.when, config));
    if (!branch) continue;
    apply(branch.effects);
    fired.push({ kind: 'interaction', id: interaction.id, label: branch.label, effects: branch.effects });
  }

  const scores = Object.fromEntries(Object.entries(raw).map(([key, n]) => [key, clampScore(n)]));
  const flags = model.flags.filter((f) => matches(f.when, config));
  return { raw, scores, fired, flags };
}

/** Every configuration of the model (the product of all options), in a stable order. */
export function allConfigs(model) {
  let configs = [{}];
  for (const v of model.variables) {
    configs = configs.flatMap((c) => v.options.map((o) => ({ ...c, [v.id]: o.id })));
  }
  return configs;
}
