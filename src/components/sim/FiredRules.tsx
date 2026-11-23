import { model } from '@/model/model';
import type { FiredRule } from '@/model/types';
import { describeEffects, modelHref } from './format';

export function FiredRules({ fired }: { fired: FiredRule[] }) {
  const interactions = fired.filter((f) => f.kind === 'interaction');
  const options = fired.filter((f) => f.kind === 'option');
  const ordered = [...interactions, ...options];

  return (
    <section aria-labelledby="fired-heading">
      <h3 id="fired-heading" className="text-lg font-bold">
        What the rules did
      </h3>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Combinations first, then each decision on its own. Follow a rule to read why it exists.
      </p>
      <ul aria-label="What the rules did" className="mt-3 space-y-2">
        {ordered.map((f) => {
          const interaction = f.kind === 'interaction' ? model.interactions.find((i) => i.id === f.id) : undefined;
          return (
            <li key={f.id} className={interaction ? 'rounded-lg border-l-4 border-primary bg-accent px-3 py-2' : 'px-3 py-1'}>
              <a href={modelHref(f.id)} className="group block">
                {interaction ? (
                  <>
                    <span className="block font-bold group-hover:underline">{interaction.title}</span>
                    <span className="block text-sm">
                      {f.label}: {describeEffects(f.effects)}
                    </span>
                  </>
                ) : (
                  <span className="block text-sm">
                    <span className="font-bold group-hover:underline">{f.label}</span>: {describeEffects(f.effects)}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
