import { RadioGroup, RadioGroupPill } from '@/components/ui/radio-group';
import { model } from '@/model/model';
import type { Config, Preset, VariableId } from '@/model/types';
import { describeEffects } from '@/components/sim/format';
import { SETTING_HINT, SHORT_OPTION } from './labels';

interface Props {
  config: Config;
  onChange: (variableId: VariableId, optionId: string) => void;
  onPreset: (p: Preset) => void;
}

const same = (a: Config, b: Config) => model.variables.every((v) => a[v.id] === b[v.id]);

export function SettingsRail({ config, onChange, onPreset }: Props) {
  const active = model.presets.find((p) => same(p.config, config));
  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby="presets-h">
        <h2 id="presets-h" className="text-xs font-bold tracking-wide text-scene-muted">Load a real case</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {model.presets.map((p) => {
            const on = same(p.config, config);
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => onPreset(p)}
                className="rounded-full border-[1.5px] border-white/40 px-3 py-1 text-xs font-bold text-white transition-colors hover:border-white aria-pressed:border-alarm aria-pressed:bg-alarm focus-visible:outline-3 focus-visible:outline-white"
              >
                {p.label}
              </button>
            );
          })}
        </div>
        {active && (
          <p className="mt-2 text-xs leading-snug text-scene-muted">
            <span className="font-bold text-white">{active.inspiredBy}.</span> {active.note}
          </p>
        )}
      </section>

      {model.variables.map((v) => {
        const id = `set-${v.id}`;
        const chosen = v.options.find((o) => o.id === config[v.id]);
        return (
          <section key={v.id} aria-labelledby={id}>
            <div className="flex items-baseline justify-between gap-2">
              <h2 id={id} className="text-sm font-bold text-white">{v.label}</h2>
              <span className="text-[11px] font-bold text-scene-muted">{SETTING_HINT[v.id]}</span>
            </div>
            <RadioGroup
              aria-labelledby={id}
              aria-describedby={`${id}-detail`}
              value={config[v.id]}
              onValueChange={(value) => onChange(v.id, value)}
              className="mt-1.5 flex w-fit max-w-full flex-wrap gap-0.5 rounded-[18px] bg-white/10 p-[3px]"
            >
              {v.options.map((o) => (
                <RadioGroupPill key={o.id} value={o.id}>
                  {SHORT_OPTION[o.id] ?? o.label}
                </RadioGroupPill>
              ))}
            </RadioGroup>
            <p id={`${id}-detail`} className="mt-1 text-xs leading-snug text-scene-muted">
              {chosen?.detail}
              {chosen && <span className="mt-0.5 block font-bold text-white/85">Direct effect: {describeEffects(chosen.effects)}</span>}
            </p>
          </section>
        );
      })}
    </div>
  );
}
