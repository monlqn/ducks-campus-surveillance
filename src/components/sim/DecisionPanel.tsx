import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import type { Config, Variable } from '@/model/types';
import { describeEffects } from './format';

interface Props {
  variables: Variable[];
  config: Config;
  onChange: (variableId: Variable['id'], optionId: string) => void;
}

export function DecisionPanel({ variables, config, onChange }: Props) {
  return (
    <div className="divide-y divide-border">
      {variables.map((v) => {
        const labelId = `var-${v.id}`;
        return (
          <section key={v.id} className="py-6 first:pt-0" aria-labelledby={labelId}>
            <h3 id={labelId} className="text-lg font-bold">
              {v.label}
            </h3>
            <p className="mt-0.5 text-muted-foreground">{v.question}</p>
            <RadioGroup
              aria-labelledby={labelId}
              value={config[v.id]}
              onValueChange={(value) => onChange(v.id, value)}
              className="mt-4 gap-2"
            >
              {v.options.map((o) => {
                const id = `${v.id}-${o.id}`;
                const selected = config[v.id] === o.id;
                return (
                  <div
                    key={o.id}
                    className={cn(
                      'relative flex gap-3 rounded-lg border px-4 py-3 transition-colors',
                      selected ? 'border-primary bg-accent' : 'border-border bg-card hover:border-input',
                    )}
                  >
                    <RadioGroupItem id={id} value={o.id} aria-describedby={`${id}-detail`} className="mt-1" />
                    <div className="min-w-0">
                      <label htmlFor={id} className="font-bold leading-snug after:absolute after:inset-0 after:content-['']">
                        {o.label}
                      </label>
                      <p id={`${id}-detail`} className="mt-0.5 text-sm text-muted-foreground">
                        {o.detail}{' '}
                        <span className={cn('whitespace-nowrap', selected ? 'text-accent-foreground' : '')}>
                          ({describeEffects(o.effects)})
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </RadioGroup>
          </section>
        );
      })}
    </div>
  );
}
