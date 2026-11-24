import type { Choice, Condition, Config, DecisionRule, Effects, FiredRule, IndicatorKey, Model, Result, Truth, VariableId } from './types';

export function clampScore(n: number): number {
  return Math.max(0, Math.min(100, n));
}

export function matches(when: Condition, config: Config): boolean {
  return (Object.entries(when) as [VariableId, string[]][]).every(([v, ids]) => ids.includes(config[v]));
}

export function ruleAnchor(variableId: VariableId, optionId: string): string {
  return `${variableId}-${optionId}`;
}

const hasEffects = (e: Effects) => Object.values(e).some((n) => n !== 0);

/** Score a configuration: baseline + every chosen option's effects + every interaction branch that fires. */
export function evaluate(model: Model, config: Config): Result {
  const raw = Object.fromEntries(model.indicators.map((i) => [i.key, model.baseline])) as Record<IndicatorKey, number>;
  const fired: FiredRule[] = [];

  const apply = (effects: Effects) => {
    for (const [k, n] of Object.entries(effects) as [IndicatorKey, number][]) raw[k] += n;
  };

  for (const variable of model.variables) {
    const option = variable.options.find((o) => o.id === config[variable.id]);
    if (!option || !hasEffects(option.effects)) continue;
    apply(option.effects);
    fired.push({ kind: 'option', id: ruleAnchor(variable.id, option.id), label: option.label, effects: option.effects });
  }

  for (const interaction of model.interactions) {
    const branch = interaction.branches.find((b) => matches(b.when, config));
    if (!branch) continue;
    apply(branch.effects);
    fired.push({ kind: 'interaction', id: interaction.id, label: branch.label, effects: branch.effects });
  }

  const scores = Object.fromEntries(Object.entries(raw).map(([k, n]) => [k, clampScore(n)])) as Record<IndicatorKey, number>;
  const flags = model.flags.filter((f) => matches(f.when, config));
  return { raw, scores, fired, flags };
}

/**
 * Adds the operator's calls to a result: each call adds its decision rule's effects, and each rule used is listed once
 * in `fired` with its summed effects ("label ×n" when used more than once). No calls returns the result unchanged.
 */
export function applyDecisions(result: Result, calls: { choice: Choice; truth: Truth }[], model: Model): Result {
  if (calls.length === 0) return result;
  const raw = { ...result.raw };
  const used = new Map<string, { rule: DecisionRule; n: number }>();
  for (const c of calls) {
    const rule = model.decisions.find((d) => d.choice === c.choice && d.truth === c.truth);
    if (!rule) continue;
    for (const [k, n] of Object.entries(rule.effects) as [IndicatorKey, number][]) raw[k] += n;
    const u = used.get(rule.id);
    used.set(rule.id, { rule, n: (u?.n ?? 0) + 1 });
  }
  const sum = (e: Effects, n: number) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, (v as number) * n])) as Effects;
  const fired: FiredRule[] = [...used.values()].map(({ rule, n }) => ({
    kind: 'decision',
    id: rule.id,
    label: n > 1 ? `${rule.label} ×${n}` : rule.label,
    effects: sum(rule.effects, n),
  }));
  const scores = Object.fromEntries(Object.entries(raw).map(([k, n]) => [k, clampScore(n)])) as Record<IndicatorKey, number>;
  return { ...result, raw, scores, fired: [...result.fired, ...fired] };
}

