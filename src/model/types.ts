// Types for the rule-based model. The data lives in model.ts; the math lives in engine.ts.

export type IndicatorKey = 'EQ' | 'GV' | 'SU' | 'PR' | 'CS' | 'EF';

export type VariableId =
  | 'purpose'
  | 'matching'
  | 'participation'
  | 'review'
  | 'processing'
  | 'retention'
  | 'governance';

/** Points added to (or taken from) each indicator. Keys left out mean "no effect". */
export type Effects = Partial<Record<IndicatorKey, number>>;

/** The chosen option id for every variable. */
export type Config = Record<VariableId, string>;

/** A condition: for each listed variable, the chosen option must be one of the listed ids. */
export type Condition = Partial<Record<VariableId, string[]>>;

export interface Rationale {
  /** Why the rule exists, in plain English. */
  why: string;
  /** Keys into references.ts. */
  evidence: string[];
  /** Assumptions and limits of the rule. */
  assumptions: string;
  /** True when no credible figure exists and the rule is a qualitative judgment. */
  qualitative?: boolean;
  /** Group member responsible for reviewing this text. */
  owner: string;
}

export interface Indicator {
  key: IndicatorKey;
  name: string;
  short: string;
  measures: string;
}

export interface Option {
  id: string;
  label: string;
  detail: string;
  effects: Effects;
  rationale: Rationale;
}

export interface Variable {
  id: VariableId;
  label: string;
  question: string;
  options: Option[];
}

export interface Branch {
  when: Condition;
  effects: Effects;
  label: string;
}

export interface Interaction {
  id: string;
  title: string;
  pair: [VariableId, VariableId];
  /** Checked in order; at most one branch fires. */
  branches: Branch[];
  rationale: Rationale;
}

export interface Flag {
  id: string;
  when: Condition;
  title: string;
  body: string;
  evidence: string[];
}

export interface Preset {
  id: string;
  label: string;
  inspiredBy: string;
  config: Config;
  note: string;
}

export interface Model {
  baseline: number;
  indicators: Indicator[];
  variables: Variable[];
  interactions: Interaction[];
  flags: Flag[];
  presets: Preset[];
  defaults: Config;
}

export interface FiredRule {
  kind: 'option' | 'interaction';
  /** `${variableId}-${optionId}` for options; the interaction id for interactions. */
  id: string;
  label: string;
  effects: Effects;
}

export interface Result {
  /** Unclamped totals: may fall outside 0–100. */
  raw: Record<IndicatorKey, number>;
  /** Clamped to 0–100 for display. */
  scores: Record<IndicatorKey, number>;
  fired: FiredRule[];
  flags: Flag[];
}
