// The system's configuration panel: one row per setting, grouped by what it controls.
// A closed row shows the choice and its largest effects; opening it compares every option before choosing.
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { model } from '@/model/model';
import type { Config, Preset, VariableId } from '@/model/types';
import { EffectChips } from './EffectChips';
import { SHORT_OPTION } from './labels';

interface Props {
  config: Config;
  onChange: (variableId: VariableId, optionId: string) => void;
  onPreset: (p: Preset) => void;
}

const GROUPS: { title: string; ids: VariableId[] }[] = [
  { title: "What it's for", ids: ['purpose', 'participation'] },
  { title: 'How it sees', ids: ['matching', 'processing'] },
  { title: 'Who answers for it', ids: ['review', 'retention', 'governance'] },
];

const PRESET_SHORT: Record<string, string> = { lockport: 'Lockport', skelleftea: 'Skellefteå', 'privacy-first': 'Privacy-first', 'security-max': 'Security-max' };

const same = (a: Config, b: Config) => model.variables.every((v) => a[v.id] === b[v.id]);

export function SettingsRail({ config, onChange, onPreset }: Props) {
  const [open, setOpen] = useState<VariableId | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const active = model.presets.find((p) => same(p.config, config));

  return (
    <div className="flex flex-col gap-3">
      <section aria-labelledby="presets-h">
        <h3 id="presets-h" className="text-[11px] font-bold uppercase tracking-[0.12em] text-scene-muted">Load a real case</h3>
        <div className="mt-1.5 grid grid-cols-2 gap-1">
          {model.presets.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={!!active && active.id === p.id}
              onClick={() => onPreset(p)}
              className="rounded-md border-[1.5px] border-white/25 px-2 py-1.5 text-left text-xs font-bold text-white transition-colors hover:border-white aria-pressed:border-alarm aria-pressed:bg-alarm aria-pressed:text-on-alarm focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-white"
            >
              {PRESET_SHORT[p.id] ?? p.label}
            </button>
          ))}
        </div>
        {active && (
          <div className="mt-2 text-xs leading-snug text-scene-muted">
            <p className={cn(!noteOpen && 'line-clamp-2')}>
              <span className="font-bold text-white">{active.inspiredBy}.</span> {active.note}
            </p>
            <button type="button" aria-expanded={noteOpen} onClick={() => setNoteOpen((o) => !o)} className="mt-0.5 font-bold text-white underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-white">
              {noteOpen ? 'Less' : 'More about this case'}
            </button>
          </div>
        )}
      </section>

      {GROUPS.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-scene-muted">{g.title}</h3>
          <ul className="mt-1 divide-y divide-white/10 rounded-lg bg-white/[0.06]">
            {g.ids.map((id) => {
              const v = model.variables.find((x) => x.id === id)!;
              const chosen = v.options.find((o) => o.id === config[id])!;
              const isOpen = open === id;
              const panelId = `set-${id}-panel`;
              const labelId = `set-${id}-label`;
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : id)}
                    className="group flex w-full items-start gap-2 rounded-lg px-3 py-1.5 text-left outline-none hover:bg-white/[0.06] focus-visible:ring-3 focus-visible:ring-alarm"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                        <span id={labelId} className="text-xs font-bold text-scene-muted">{v.label}</span>
                        <span className="ml-auto whitespace-nowrap text-right text-sm font-extrabold leading-tight text-white">{SHORT_OPTION[chosen.id] ?? chosen.label}</span>
                      </span>
                      <span className="mt-1 flex justify-end">
                        <EffectChips effects={chosen.effects} max={2} />
                      </span>
                    </span>
                    <ChevronDown aria-hidden="true" className={cn('mt-0.5 size-4 shrink-0 text-scene-muted transition-transform', isOpen && 'rotate-180 text-white')} />
                  </button>
                  {isOpen && (
                    <div id={panelId} className="px-2 pb-2">
                      <p className="px-1 pb-1.5 text-xs leading-snug text-scene-muted">{v.question}</p>
                      <RadioGroup aria-labelledby={labelId} value={config[id]} onValueChange={(value) => onChange(id, value)} className="gap-1">
                        {v.options.map((o) => {
                          const on = o.id === config[id];
                          return (
                            <RadioGroupCard key={o.id} value={o.id} aria-labelledby={`opt-${o.id}`} aria-describedby={`opt-${o.id}-d`}>
                              <span id={`opt-${o.id}`} className="block text-sm font-extrabold leading-tight">{SHORT_OPTION[o.id] ?? o.label}</span>
                              <span id={`opt-${o.id}-d`} className={cn('mt-0.5 block text-xs leading-snug', on ? 'text-sheet-muted' : 'text-scene-muted')}>{o.detail}</span>
                              <span className="mt-1 block">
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
    </div>
  );
}
