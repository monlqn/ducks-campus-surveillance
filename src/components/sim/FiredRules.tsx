import { EffectChips } from '@/components/console/EffectChips';
import { model } from '@/model/model';
import type { FiredRule } from '@/model/types';
import { modelHref } from './format';

/**
 * Every rule that fired for this setup, on the paper sheet: combinations first, then each decision on its own. A row is
 * the trigger, the rule's name (a link to its full reasoning on /model/) and its effects.
 */
export function FiredRules({ fired }: { fired: FiredRule[] }) {
  const decisions = fired.filter((f) => f.kind === 'decision');
  const interactions = fired.filter((f) => f.kind === 'interaction');
  const options = fired.filter((f) => f.kind === 'option');
  const variableOf = (id: string) => model.variables.find((v) => id.startsWith(`${v.id}-`))?.label;

  return (
    <section aria-labelledby="fired-heading">
      <h2 id="fired-heading" className="text-[clamp(24px,2.2vw,30px)] font-medium tracking-[-0.02em]">What the rules did</h2>
      <p className="mt-2 max-w-[56ch] text-[16px] leading-relaxed text-muted-foreground">{decisions.length > 0 ? 'Your calls as the operator first, then combinations, then each decision on its own.' : 'Combinations first, then each decision on its own.'} Follow a rule to read why it exists.</p>
      <ul aria-label="What the rules did" className="mt-6">
        {[...decisions, ...interactions, ...options].map((f) => {
          const interaction = f.kind === 'interaction' ? model.interactions.find((i) => i.id === f.id) : undefined;
          const trigger = f.kind === 'decision' ? 'Your call as the operator' : interaction ? `Interaction · ${f.label}` : variableOf(f.id) ?? 'Decision rule';
          const title = interaction ? `${interaction.id}. ${interaction.title}` : f.label;
          return (
            <li key={f.id} className="border-t border-border py-4">
              <p className="text-[13px] text-muted-foreground">{trigger}</p>
              <a href={modelHref(f.id)} className="link mt-0.5 inline text-[17px] leading-snug">{title}</a>
              <div className="mt-2.5"><EffectChips effects={f.effects} size="md" onLight /></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
