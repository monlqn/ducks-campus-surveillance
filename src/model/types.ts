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

/** An operator's call on an alert. */
export type Choice = 'confirm' | 'review' | 'dismiss';
/** Whether an alert was right: hidden from the operator until the end-of-day verdict. */
export type Truth = 'true' | 'false';

/** The effect of one operator call on one kind of alert (a true or a false one). */
export interface DecisionRule {
  /** `decision-${choice}-${truth}` */
  id: string;
  choice: Choice;
  truth: Truth;
  label: string;
  effects: Effects;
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
  /** The operator's calls, scored at the end of the shift. */
  decisions: DecisionRule[];
  flags: Flag[];
  presets: Preset[];
  defaults: Config;
}

export interface FiredRule {
  kind: 'option' | 'interaction' | 'decision';
  /** `${variableId}-${optionId}` for options; the interaction id for interactions; the rule id for decisions. */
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

// ---- The simulated day (see docs/superpowers/specs/2026-11-24-console-redesign-design.md) ----

/** harm and help happen to people; gain is a benefit to the institution. */
export type Outcome = 'harm' | 'help' | 'gain' | 'neutral';

export type Role = 'student' | 'faculty' | 'staff' | 'visitor';

/** A fictional person on campus. Never a real person; never a face or photo. */
export interface Person {
  id: string;
  /** Filipino first name plus last initial, e.g. "Ben T." */
  name: string;
  role: Role;
  /** true: carries events in the log; false: counted in the crowd only. */
  named: boolean;
  /** Only traits the evidence ties to outcomes. Internal data: never rendered as a label. */
  traits: { masked?: boolean; minor?: boolean; higherErrorGroup?: boolean; optedOut?: boolean };
}

/** What an event illustrates. rules: option anchors ("review-none") or interaction ids ("I1"). */
export interface Cites {
  rules: string[];
  flags?: string[];
  refs?: string[];
}

/** What one operator call leads to for an alert. */
export interface AlertOutcome {
  line: string;
  outcome: Outcome;
  stamp?: string;
}

/**
 * An alert the system raises about a person. One per person and kind, shared by that person's review-variant events:
 * the event's own line is the automatic outcome; `outcomes` are what each operator call leads to instead.
 */
export interface AlertSpec {
  id: string;
  /** Hidden from the operator until the end-of-day verdict. */
  truth: Truth;
  /** The match score the system shows, 0..1. */
  score: number;
  kind: 'attendance' | 'identity' | 'watchlist';
  outcomes: Record<Choice, AlertOutcome>;
}

/** One thing that happens during the day when its condition matches the settings. */
export interface EventRule {
  id: string;
  /** "HH:MM", 24-hour. */
  time: string;
  place: string;
  when: Condition;
  /** Person ids from roster.ts. */
  who: string[];
  outcome: Outcome;
  /** Short stamp shown on the entry, e.g. "FALSE MATCH". */
  stamp?: string;
  /** One sentence for the log. */
  line: string;
  /** What the cited rule describes, and why this is illustrative. */
  detail: string;
  cites: Cites;
  /** Set when the event is an alert the operator may decide. */
  alert?: AlertSpec;
}

export interface DayEvent extends Omit<EventRule, 'who' | 'when'> {
  who: Person[];
}
