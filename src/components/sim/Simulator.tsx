import { useEffect, useMemo, useState } from 'react';
import { Check, Link as LinkIcon, Pin, PinOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { evaluate } from '@/model/engine';
import { model } from '@/model/model';
import type { Config, Result, VariableId } from '@/model/types';
import { configToSearch, searchToCompare, searchToConfig } from '@/model/url';
import { DecisionPanel } from './DecisionPanel';
import { FiredRules } from './FiredRules';
import { Flags } from './Flags';
import { IndicatorMeter } from './IndicatorMeter';
import { PresetBar } from './PresetBar';
import { band, describeEffects, modelHref } from './format';

function CombinationsAtWork({ fired, flagCount }: { fired: Result['fired']; flagCount: number }) {
  const combos = fired.filter((f) => f.kind === 'interaction');
  return (
    <div className="mt-4 border-t border-border pt-4">
      <h3 className="font-bold">Combinations at work</h3>
      {combos.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">
          None right now. Some decisions change each other's effect: try 1:N identification with no human review.
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {combos.map((f) => (
            <li key={f.id} className="rounded-md border-l-4 border-primary bg-accent px-3 py-1.5 text-sm">
              <a href={modelHref(f.id)} className="hover:underline">
                <span className="font-bold">{model.interactions.find((i) => i.id === f.id)?.title}</span>
                <span className="block">{describeEffects(f.effects)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-sm">
        <a href="#rules" className="underline underline-offset-4">
          Every rule that applied{flagCount > 0 ? `, and ${flagCount} legal and policy ${flagCount === 1 ? 'note' : 'notes'}` : ''}
        </a>
      </p>
    </div>
  );
}

const readUrl = () => (typeof window === 'undefined' ? '' : window.location.search);

type CopyState = 'idle' | 'copied' | 'failed';

export function Simulator() {
  const [config, setConfig] = useState<Config>(() => searchToConfig(readUrl(), model));
  const [pinned, setPinned] = useState<Config | null>(() => searchToCompare(readUrl(), model));
  const [copy, setCopy] = useState<CopyState>('idle');

  const result = useMemo(() => evaluate(model, config), [config]);
  const pinnedResult = useMemo(() => (pinned ? evaluate(model, pinned) : null), [pinned]);

  useEffect(() => {
    const url = `${window.location.pathname}${configToSearch(config, model, pinned)}`;
    window.history.replaceState(null, '', url);
  }, [config, pinned]);

  useEffect(() => {
    if (copy === 'idle') return;
    const t = window.setTimeout(() => setCopy('idle'), 2500);
    return () => window.clearTimeout(t);
  }, [copy]);

  const choose = (variableId: VariableId, optionId: string) => setConfig((c) => ({ ...c, [variableId]: optionId }));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  };

  return (
    <div className="space-y-12">
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-12">
      {/* Phone: a compact read-out stays in view while deciding. The full dashboard follows below. */}
      <div aria-hidden="true" className="sticky top-0 z-10 -mx-5 grid grid-cols-3 gap-x-4 gap-y-1 border-b border-border bg-background/95 px-5 py-2 text-sm backdrop-blur lg:hidden">
        {model.indicators.map((i) => {
          const s = result.scores[i.key];
          return (
            <span key={i.key} className="flex items-center justify-between gap-2">
              <span className="truncate text-muted-foreground">{i.short}</span>
              <span className={cn('font-bold tabular-nums', { low: 'text-score-low', mid: 'text-score-mid', high: 'text-score-high' }[band(s)])}>{s}</span>
            </span>
          );
        })}
      </div>

      <div className="min-w-0 space-y-8">
        <PresetBar presets={model.presets} config={config} onApply={(p) => setConfig(p.config)} />
        <section aria-labelledby="decisions-heading">
          <h2 id="decisions-heading" className="text-2xl font-bold">
            Decisions
          </h2>
          <p className="mt-1 text-muted-foreground">
            Seven choices the committee must make. Each option lists its direct effect; combinations add more.
          </p>
          <div className="mt-6">
            <DecisionPanel variables={model.variables} config={config} onChange={choose} />
          </div>
        </section>
      </div>

      <aside aria-labelledby="impact-heading" className="lg:sticky lg:top-4 lg:self-start">
        <section className="rounded-xl border border-border bg-card px-5 py-4 shadow-sm [scrollbar-width:thin] lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <h2 id="impact-heading" className="text-2xl font-bold">
            Consequences
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Hypothetical scores, 0 to 100, higher is better. The tick marks the start (50).</p>
          <div className="mt-1 divide-y divide-border">
            {model.indicators.map((i) => (
              <IndicatorMeter
                key={i.key}
                indicator={i}
                raw={result.raw[i.key]}
                score={result.scores[i.key]}
                pinnedRaw={pinnedResult?.raw[i.key]}
                pinnedScore={pinnedResult?.scores[i.key]}
              />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
            {pinned ? (
              <Button type="button" variant="outline" onClick={() => setPinned(null)}>
                <PinOff aria-hidden="true" /> Unpin
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={() => setPinned(config)}>
                <Pin aria-hidden="true" /> Pin this setup
              </Button>
            )}
            <Button type="button" variant="outline" onClick={copyLink}>
              {copy === 'copied' ? <Check aria-hidden="true" /> : <LinkIcon aria-hidden="true" />}
              {copy === 'copied' ? 'Link copied' : 'Copy link'}
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted-foreground empty:hidden" aria-live="polite">
            {copy === 'failed' && 'Could not copy automatically. The link to this setup is in your address bar.'}
          </p>
          <CombinationsAtWork fired={result.fired} flagCount={result.flags.length} />
        </section>
      </aside>
    </div>

      <div id="rules" className="grid scroll-mt-6 gap-10 border-t border-border pt-10 md:grid-cols-2">
        <FiredRules fired={result.fired} />
        <Flags flags={result.flags} />
      </div>
    </div>
  );
}
