import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Config, Preset } from '@/model/types';

interface Props {
  presets: Preset[];
  config: Config;
  onApply: (preset: Preset) => void;
}

const sameConfig = (a: Config, b: Config) => (Object.keys(a) as (keyof Config)[]).every((k) => a[k] === b[k]);

export function PresetBar({ presets, config, onApply }: Props) {
  const active = presets.find((p) => sameConfig(p.config, config));
  return (
    <section aria-labelledby="presets-heading" className="rounded-xl bg-muted px-5 py-4">
      <h2 id="presets-heading" className="font-bold">
        Start from a known setup
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((p) => {
          const pressed = active?.id === p.id;
          return (
            <Button
              key={p.id}
              type="button"
              variant="outline"
              aria-pressed={pressed}
              onClick={() => onApply(p)}
              className={cn(pressed && 'border-primary bg-accent text-accent-foreground hover:bg-accent')}
            >
              {p.label}
            </Button>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {active ? (
          <>
            <span className="font-bold text-foreground">{active.inspiredBy}.</span> {active.note}
          </>
        ) : (
          'Your own combination. Presets marked "inspired by" use real cases; settings the sources do not document are our assumptions.'
        )}
      </p>
    </section>
  );
}
