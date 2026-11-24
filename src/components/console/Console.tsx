// The home page: a fictional campus face-recognition console running on the rule-based model.
// Settings (left) -> scores (evaluate) and the day (simulateDay); the campus and the record show what happened.
import { Check, Link as LinkIcon, Pin, PinOff } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FiredRules } from '@/components/sim/FiredRules';
import { Flags } from '@/components/sim/Flags';
import { diffDays, simulateDay } from '@/model/day';
import { evaluate } from '@/model/engine';
import { model } from '@/model/model';
import type { Config, DayEvent, Preset, VariableId } from '@/model/types';
import { stressDay, stressModeFromUrl, stressResult } from '@/model/stress';
import { configToSearch, searchToCompare, searchToConfig } from '@/model/url';
import { Audit } from './Audit';
import { CampusScene } from './CampusScene';
import { Headline } from './Headline';
import { Record, type RecordRow } from './Record';
import { ScoreBar } from './ScoreBar';
import { ConsoleBar } from './ConsoleBar';
import { RulesDrawer } from './RulesDrawer';
import { RulesSummary } from './RulesSummary';
import { sameConfig } from './SettingsRail';
import { StressToggle } from './StressToggle';
import { DAY_END, DAY_START, featuredEvent, toMinutes, useDay } from './useDay';

const readUrl = () => (typeof window === 'undefined' ? '' : window.location.search);
// break-ui stress data: read only in dev, so production always runs the real day.
const stress = import.meta.env.DEV ? stressModeFromUrl(readUrl()) : 'demo';
const quietAction = 'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-alarm';
const byTimeDesc = (a: DayEvent, b: DayEvent) => toMinutes(b.time) - toMinutes(a.time);

export function Console() {
  const [config, setConfig] = useState<Config>(() => searchToConfig(readUrl(), model));
  const [pinned, setPinned] = useState<Config | null>(() => searchToCompare(readUrl(), model));
  const [previous, setPrevious] = useState<Config | null>(null);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [openId, setOpenId] = useState<VariableId | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [returnFocus, setReturnFocus] = useState<HTMLElement | null>(null);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');
  const { clock, playing, walk, play, pause, showAll, ended } = useDay();

  const result = useMemo(() => stressResult(stress, evaluate(model, config)), [config]);
  const pinnedResult = useMemo(() => (pinned ? evaluate(model, pinned) : null), [pinned]);
  const day = useMemo(() => stressDay(stress, config), [config]);
  const baseDay = useMemo(() => (pinned ? simulateDay(pinned) : previous ? simulateDay(previous) : null), [pinned, previous]);

  useEffect(() => {
    const search = configToSearch(config, model, pinned);
    const keep = stress === 'demo' ? '' : `${search ? '&' : '?'}data=${stress}`;
    window.history.replaceState(null, '', `${window.location.pathname}${search}${keep}`);
  }, [config, pinned]);

  useEffect(() => {
    if (copy === 'idle') return;
    const t = window.setTimeout(() => setCopy('idle'), 2500);
    return () => window.clearTimeout(t);
  }, [copy]);

  const change = (next: Config) => {
    // While the drawer is open, the record is marked against the setup it opened on, so several changes in one
    // visit stay marked together; outside it, against the last change.
    if (!rulesOpen) setPrevious(config);
    setConfig(next);
    setSelectedId(undefined);
  };
  const choose = (v: VariableId, o: string) => change({ ...config, [v]: o });
  const applyPreset = (p: Preset) => change(p.config);
  const openRules = (trigger: HTMLElement, id: VariableId | null) => {
    setPrevious(config);
    setOpenId(id);
    setReturnFocus(trigger);
    setRulesOpen(true);
  };
  const activeCase = model.presets.find((p) => sameConfig(p.config, config));
  const startPlay = () => {
    setSelectedId(undefined);
    play();
  };

  // What the record shows: events so far, plus the ones the last change (or the pin) took away.
  const seen = day.filter((e) => toMinutes(e.time) <= clock);
  const diff = baseDay ? diffDays(baseDay, day) : { added: [], removed: [] };
  const added = new Set(diff.added);
  const rows: RecordRow[] = [
    ...seen.map((event) => ({ event, change: added.has(event.id) ? ('new' as const) : undefined })),
    ...diff.removed.filter((e) => toMinutes(e.time) <= clock).map((event) => ({ event, change: 'gone' as const })),
  ].sort((a, b) => byTimeDesc(a.event, b.event));

  // What the headline and the map focus on.
  const selected = selectedId ? day.find((e) => e.id === selectedId) : undefined;
  const latest = [...seen].reverse().find((e) => e.outcome !== 'neutral') ?? seen[seen.length - 1];
  const featured = featuredEvent(day);
  const focus = selected ?? (ended && !playing ? featured : latest);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  };

  const progress = ((Math.min(clock, DAY_END) - DAY_START) / (DAY_END - DAY_START)) * 100;

  return (
    <div>
      <div className="bg-scene text-white lg:flex lg:h-[calc(100dvh-var(--nav))] lg:min-h-[640px] lg:flex-col">
        {/* Phone: scores stay in view while scrolling. The labelled meters are in the instrument panel. */}
        <div aria-hidden="true" className="sticky top-[var(--nav)] z-30 grid grid-cols-6 gap-1 border-b border-white/10 bg-scene-edge/95 px-3 py-1.5 backdrop-blur lg:hidden">
          {model.indicators.map((i) => {
            const v = result.scores[i.key];
            return (
              <span key={i.key} className="flex flex-col items-center leading-none">
                <span className="text-base font-semibold text-white">{v}</span>
                <ScoreBar score={v} className="mt-1 w-full" />
                <span className="mt-1 text-[9px] font-medium text-scene-muted">{i.short}</span>
              </span>
            );
          })}
        </div>

        {/* The console bar and the rules on one line: the settings column is now a drawer. */}
        <div className="shrink-0 border-b border-white/10 bg-scene-edge">
          <div className="px-4 pb-2 pt-4 lg:px-6">
            <ConsoleBar
              config={config}
              onPreset={applyPreset}
              onOpenRules={(t) => openRules(t, null)}
              playing={playing}
              midDay={clock < DAY_END && clock > DAY_START}
              onPlay={startPlay}
              onPause={pause}
              onShowAll={showAll}
              showAllDisabled={ended && !playing}
            />
          </div>
          <div className="px-2 pb-2 lg:px-4">
            <RulesSummary config={config} onOpen={(id, t) => openRules(t, id)} />
          </div>
          {activeCase && (
            <p className="px-4 pb-3 text-[13px] leading-snug text-scene-muted lg:px-6" title={`${activeCase.inspiredBy}. ${activeCase.note}`}>
              <span className="line-clamp-2 lg:line-clamp-1"><span className="font-medium text-white">{activeCase.inspiredBy}.</span> {activeCase.note}</span>
            </p>
          )}
        </div>

        <div className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)] lg:gap-5 lg:p-5">
          {/* The campus and what happened on it: first on the page. */}
          <section aria-label="Campus" className="flex min-h-0 flex-col">
            <Headline clock={clock} event={focus} ended={ended && !playing} />
            <div className="relative mt-3 aspect-square min-h-0 overflow-hidden rounded-[var(--r-lg)] bg-scene-edge/40 sm:aspect-[4/3] lg:aspect-auto lg:flex-1">
              <CampusScene config={config} focus={focus} follow={playing || !!selected} walk={walk} clock={selected ? toMinutes(selected.time) : clock < DAY_END ? clock : focus ? toMinutes(focus.time) : undefined} />
            </div>
            {/* The day track, the outcome of each event at its time. */}
            <div className="pt-3">
              <div aria-hidden="true" className="relative h-1.5 rounded-full bg-white/15">
                <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${progress}%` }} />
                {day.filter((e) => e.outcome !== 'neutral').map((e) => (
                  <span
                    key={e.id}
                    className={'absolute -top-1 h-3.5 w-1 -translate-x-1/2 rounded-full ' + (e.outcome === 'harm' ? 'bg-alarm' : e.outcome === 'help' ? 'bg-relief' : 'bg-gain')}
                    style={{ left: `${((toMinutes(e.time) - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Right column: the scores (third), then the record (second, by size). */}
          <div className="flex min-h-0 flex-col gap-4">
            <section aria-labelledby="audit-h" className="shrink-0 rounded-[var(--r-lg)] bg-scene-edge/60 p-4">
              <h2 id="audit-h" className="sr-only">Audit</h2>
              <Audit result={result} pinned={pinnedResult} />
              <p className="mt-3 text-[12px] leading-snug text-scene-muted">
                    Scores 0–100 from the rules: hypothetical, not predictions. People are fictional.{' '}
                    <a href="#rules" className="link font-medium text-white">
                      {result.flags.length} compliance {result.flags.length === 1 ? 'warning' : 'warnings'} and every rule
                    </a>
                  </p>
                <div className="-ml-3 mt-2 flex flex-wrap gap-1">
                  {pinned ? (
                    <button type="button" onClick={() => setPinned(null)} className={quietAction}>
                      <PinOff className="size-4" aria-hidden="true" /> Unpin
                    </button>
                  ) : (
                    <button type="button" onClick={() => setPinned(config)} className={quietAction}>
                      <Pin className="size-4" aria-hidden="true" /> Pin this setup
                    </button>
                  )}
                  <button type="button" onClick={copyLink} className={quietAction}>
                    {copy === 'copied' ? <Check className="size-4" aria-hidden="true" /> : <LinkIcon className="size-4" aria-hidden="true" />}
                    {copy === 'copied' ? 'Link copied' : 'Copy link'}
                  </button>
                </div>
              <p className="text-xs text-scene-muted empty:hidden" aria-live="polite">
                {copy === 'failed' && 'Could not copy automatically. The link to this setup is in your address bar.'}
              </p>
            </section>
            <div className="min-h-0 flex-1 max-lg:max-h-[70svh]">
              <Record rows={rows} selectedId={focus?.id} onSelect={setSelectedId} ended={ended && !playing} baseline={pinned ? 'the pinned setup' : previous ? 'your last change' : null} />
            </div>
          </div>
        </div>
      </div>

      <RulesDrawer
        open={rulesOpen}
        onOpenChange={setRulesOpen}
        openId={openId}
        onOpenIdChange={setOpenId}
        returnFocus={returnFocus}
        config={config}
        onChange={choose}
        onPreset={applyPreset}
      />

      {/* Below the console, on paper: the dossier treatment used on /model/. */}
      <div className="bg-scene pb-20 pt-4">
        <div id="rules" className="wrap scroll-mt-[calc(var(--nav)+24px)]">
          <div className="paper grid gap-12 rounded-[var(--r-lg)] px-6 py-10 md:px-14 md:py-14 lg:grid-cols-2 lg:gap-16">
            <FiredRules fired={result.fired} />
            <Flags flags={result.flags} />
          </div>
        </div>
      </div>
      {import.meta.env.DEV && <StressToggle mode={stress} />}
    </div>
  );
}
