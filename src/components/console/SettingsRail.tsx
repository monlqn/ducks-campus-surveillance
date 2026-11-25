// The rules, as they sit inside the "Change the rules" drawer: the four cases, then one row per rule grouped by what it
// controls. A closed row says only what is chosen; the open row (the drawer decides which) compares every option
// with its effects, the one place on the console where effect chips appear.
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { model, OPERATOR_SHIFT } from '@/model/model';
import type { Config, Preset, VariableId } from '@/model/types';
import { EffectChips } from './EffectChips';
import { SHORT_OPTION } from './labels';

interface Props {
  config: Config;
  onChange: (variableId: VariableId, optionId: string) => void;
  onPreset: (p: Preset) => void;
  /** The open row, or none. Owned by the drawer, so the rules summary can open a row from outside. */
  openId: VariableId | null;
  onOpenIdChange: (id: VariableId | null) => void;
  /** Why the rules cannot change right now (an alert waits); every control is disabled and the reason shown. */
  disabled?: string;
}

export const GROUPS: { title: string; ids: VariableId[] }[] = [
  { title: "What it's for", ids: ['purpose', 'participation'] },
  { title: 'How it sees', ids: ['matching', 'processing'] },
  { title: 'Who answers for it', ids: ['review', 'retention', 'governance'] },
];

export const PRESET_SHORT: Record<string, string> = { 'operator-shift': 'Operator shift', lockport: 'Lockport', skelleftea: 'Skellefteå', 'privacy-first': 'Privacy-first', 'security-max': 'Security-max' };

export const sameConfig = (a: Config, b: Config) => model.variables.every((v) => a[v.id] === b[v.id]);

const groupLabel = 'text-[13px] font-medium text-ink-muted';

export function SettingsRail({ config, onChange, onPreset, openId, onOpenIdChange, disabled }: Props) {
  const [noteOpen, setNoteOpen] = useState(false);
  const active = model.presets.find((p) => sameConfig(p.config, config));

  return (
    <fieldset disabled={!!disabled} className="flex min-w-0 flex-col gap-6 disabled:opacity-60">
      {disabled && <p className="rounded-[10px] bg-ink/[0.06] px-3 py-2 text-[13px] font-medium text-ink">{disabled}</p>}
      <section aria-labelledby="presets-h">
        <h3 id="presets-h" className={groupLabel}>Load a real case</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {model.presets.filter((p) => p.id !== OPERATOR_SHIFT).map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={!!active && active.id === p.id}
              onClick={() => onPreset(p)}
              className="rounded-[12px] border border-ink/20 px-3 py-2.5 text-left text-[14px] font-medium text-ink transition-colors hover:border-ink/60 aria-pressed:border-transparent aria-pressed:bg-ground aria-pressed:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
            >
              {PRESET_SHORT[p.id] ?? p.label}
            </button>
          ))}
        </div>
        {active && (
          <div className="mt-3 text-[13px] leading-relaxed text-ink-muted">
            <p className={cn(!noteOpen && 'line-clamp-2')}>
              <span className="font-medium text-ink">{active.inspiredBy}.</span> {active.note}
            </p>
            <button type="button" aria-expanded={noteOpen} onClick={() => setNoteOpen((o) => !o)} className="link mt-1 text-ink focus-visible:outline-2 focus-visible:outline-action">
              {noteOpen ? 'Less' : 'More about this case'}
            </button>
          </div>
        )}
      </section>

      {GROUPS.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h3 className={groupLabel}>{g.title}</h3>
          <ul className="mt-2 divide-y divide-ink/10 overflow-hidden rounded-[12px] bg-ink/[0.05]">
            {g.ids.map((id) => {
              const v = model.variables.find((x) => x.id === id)!;
              const chosen = v.options.find((o) => o.id === config[id])!;
              const isOpen = openId === id;
              const panelId = `set-${id}-panel`;
              const labelId = `set-${id}-label`;
              return (
                <li key={id}>
                  <button
                    id={`row-${id}`}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => onOpenIdChange(isOpen ? null : id)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-ink/[0.05] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action"
                  >
                    <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <span id={labelId} className="text-[14px] text-ink-muted">{v.label}</span>
                      <span className="ml-auto whitespace-nowrap text-[14px] font-medium text-ink">{SHORT_OPTION[chosen.id] ?? chosen.label}</span>
                    </span>
                    <ChevronDown aria-hidden="true" className={cn('size-4 shrink-0 text-ink-muted transition-transform duration-200', isOpen && 'rotate-180 text-ink')} />
                  </button>
                  {isOpen && (
                    <div id={panelId} className="px-3 pb-3">
                      <p className="px-1 pb-2 text-[14px] leading-snug text-ink">{v.question}</p>
                      <RadioGroup aria-labelledby={labelId} value={config[id]} onValueChange={(value) => onChange(id, value)} className="gap-2">
                        {v.options.map((o) => {
                          const on = o.id === config[id];
                          return (
                            <RadioGroupCard key={o.id} value={o.id} aria-labelledby={`opt-${o.id}`} aria-describedby={`opt-${o.id}-d`}>
                              <span id={`opt-${o.id}`} className="block text-[14px] font-medium leading-tight">{SHORT_OPTION[o.id] ?? o.label}</span>
                              <span id={`opt-${o.id}-d`} className={cn('mt-1 block text-[13px] leading-snug', on ? 'text-ink-muted' : 'text-ink-muted')}>{o.detail}</span>
                              <span className="mt-2 block">
                                <EffectChips effects={o.effects} onLight={on} />
                              </span>
                            </RadioGroupCard>
                          );
                        })}
                      </RadioGroup>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </fieldset>
  );
}
