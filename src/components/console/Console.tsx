// The home page: a fictional campus face-recognition console running on the rule-based model.
// Settings (left) -> scores (evaluate) and the day (simulateDay); the campus and the record show what happened.
import { Check, Link as LinkIcon, Pause, Pin, PinOff, Play, SkipForward } from 'lucide-react';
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
import { SettingsRail } from './SettingsRail';
import { StressToggle } from './StressToggle';
import { DAY_END, DAY_START, toMinutes, useDay } from './useDay';

const readUrl = () => (typeof window === 'undefined' ? '' : window.location.search);
// break-ui stress data: read only in dev, so production always runs the real day.
const stress = import.meta.env.DEV ? stressModeFromUrl(readUrl()) : 'demo';
const byTimeDesc = (a: DayEvent, b: DayEvent) => toMinutes(b.time) - toMinutes(a.time);

export function Console() {
  const [config, setConfig] = useState<Config>(() => searchToConfig(readUrl(), model));
  const [pinned, setPinned] = useState<Config | null>(() => searchToCompare(readUrl(), model));
  const [previous, setPrevious] = useState<Config | null>(null);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [openId, setOpenId] = useState<VariableId | null>(null);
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
    setPrevious(config);
    setConfig(next);
    setSelectedId(undefined);
  };
  const choose = (v: VariableId, o: string) => change({ ...config, [v]: o });
  const applyPreset = (p: Preset) => change(p.config);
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
  const featured = day.find((e) => e.outcome === 'harm') ?? day[0];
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
      <div className="bg-scene text-white lg:flex lg:h-[calc(100dvh-var(--nav))] lg:min-h-[560px] lg:flex-col">
        {/* Phone: scores stay in view while scrolling to the settings. The labelled meters are in the audit below. */}
        <div aria-hidden="true" className="sticky top-[var(--nav)] z-30 grid grid-cols-6 gap-1 border-b border-white/10 bg-scene-edge/95 px-3 py-1.5 backdrop-blur lg:hidden">
          {model.indicators.map((i) => {
            const v = result.scores[i.key];
            return (
              <span key={i.key} className="flex flex-col items-center leading-none">
                <span className="text-base font-extrabold text-white">{v}</span>
                <ScoreBar score={v} className="mt-1 w-full" />
                <span className="mt-1 text-[9px] font-bold text-scene-muted">{i.short}</span>
              </span>
            );
          })}
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(260px,300px)_minmax(0,1fr)_minmax(300px,340px)]">
          {/* settings */}
          <aside aria-label="System settings" className="order-3 min-h-0 overflow-y-auto overscroll-contain bg-scene-deep/50 px-5 py-4 [scrollbar-width:thin] lg:order-none">
            <h2 className="mb-3 text-lg font-extrabold">System settings</h2>
            <SettingsRail config={config} onChange={choose} onPreset={applyPreset} openId={openId} onOpenIdChange={setOpenId} />
          </aside>

          {/* stage */}
          <section aria-label="Campus" className="relative order-1 flex min-h-0 flex-col lg:order-none">
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 pt-3 lg:absolute lg:right-6 lg:top-3 lg:flex-col lg:items-end lg:px-0 lg:pt-0">
              <div className="flex items-center gap-2" title="A fictional system, invented for this ethics simulator">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-alarm shadow-[0_0_0_4px_var(--color-alarm-soft)] motion-safe:animate-[rec-blink_1.6s_steps(2)_infinite]" />
            <span className="text-base font-extrabold tracking-tight">CampusID</span>
            <span className="text-[11px] text-scene-muted">fictional system</span>
          </div>
          <div className="flex gap-2">
                {playing ? (
                  <button type="button" onClick={pause} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-alarm px-4 py-2.5 text-sm font-extrabold sm:px-5 text-on-alarm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
                    <Pause className="size-4" aria-hidden="true" /> Pause
                  </button>
                ) : (
                  <button type="button" onClick={startPlay} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-alarm px-4 py-2.5 text-sm font-extrabold sm:px-5 text-on-alarm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
                    <Play className="size-4" aria-hidden="true" /> {clock < DAY_END && clock > DAY_START ? 'Resume the day' : 'Play the day'}
                  </button>
                )}
                <button type="button" onClick={showAll} aria-disabled={ended && !playing} className="flex items-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-white/50 px-4 py-2.5 text-sm font-bold text-white hover:border-white aria-disabled:opacity-50 focus-visible:outline-3 focus-visible:outline-white">
                  <SkipForward className="size-4" aria-hidden="true" /> Show whole day
                </button>
              </div>
            </div>
            <div className="pointer-events-none px-5 pt-1 lg:absolute lg:inset-x-6 lg:top-2 lg:px-0">
              <Headline clock={clock} event={focus} ended={ended && !playing} />
            </div>
            <div className="aspect-square min-h-0 sm:aspect-[4/3] lg:aspect-auto lg:flex-1">
              <CampusScene config={config} focus={focus} follow={playing || !!selected} walk={walk} />
            </div>
            {/* day track + audit */}
            <div className="bg-scene-deep px-5 pb-3 pt-2 lg:px-6">
              <div aria-hidden="true" className="relative mb-2 h-1.5 rounded-full bg-white/20">
                <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${progress}%` }} />
                {day.filter((e) => e.outcome !== 'neutral').map((e) => (
                  <span
                    key={e.id}
                    className={'absolute -top-1 h-3.5 w-1 -translate-x-1/2 rounded-full ' + (e.outcome === 'harm' ? 'bg-alarm' : e.outcome === 'help' ? 'bg-relief' : 'bg-gain')}
                    style={{ left: `${((toMinutes(e.time) - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="sr-only">Audit</h2>
                  <Audit result={result} pinned={pinnedResult} />
                  <p className="mt-1 text-[11px] text-scene-muted">
                    Scores 0–100 from the rules: hypothetical, not predictions. People are fictional.{' '}
                    <a href="#rules" className="font-bold text-white underline underline-offset-2">
                      {result.flags.length} compliance {result.flags.length === 1 ? 'warning' : 'warnings'} and every rule
                    </a>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {pinned ? (
                    <button type="button" onClick={() => setPinned(null)} className="flex items-center gap-1.5 rounded-full border-[1.5px] border-white/50 px-3 py-1.5 text-xs font-bold hover:border-white focus-visible:outline-3 focus-visible:outline-white">
                      <PinOff className="size-3.5" aria-hidden="true" /> Unpin
                    </button>
                  ) : (
                    <button type="button" onClick={() => setPinned(config)} className="flex items-center gap-1.5 rounded-full border-[1.5px] border-white/50 px-3 py-1.5 text-xs font-bold hover:border-white focus-visible:outline-3 focus-visible:outline-white">
                      <Pin className="size-3.5" aria-hidden="true" /> Pin this setup
                    </button>
                  )}
                  <button type="button" onClick={copyLink} className="flex items-center gap-1.5 rounded-full border-[1.5px] border-white/50 px-3 py-1.5 text-xs font-bold hover:border-white focus-visible:outline-3 focus-visible:outline-white">
                    {copy === 'copied' ? <Check className="size-3.5" aria-hidden="true" /> : <LinkIcon className="size-3.5" aria-hidden="true" />}
                    {copy === 'copied' ? 'Link copied' : 'Copy link'}
                  </button>
                </div>
              </div>
              <p className="text-xs text-scene-muted empty:hidden" aria-live="polite">
                {copy === 'failed' && 'Could not copy automatically. The link to this setup is in your address bar.'}
              </p>
            </div>
          </section>

          {/* the record */}
          <div className="order-2 min-h-0 p-4 lg:order-none lg:pl-0 max-lg:max-h-[70svh]">
            <Record rows={rows} selectedId={focus?.id} onSelect={setSelectedId} ended={ended && !playing} baseline={pinned ? 'the pinned setup' : previous ? 'your last change' : null} />
          </div>
        </div>
      </div>

      <div id="rules" className="mx-auto grid max-w-6xl scroll-mt-6 gap-10 px-5 py-12 md:grid-cols-2">
        <FiredRules fired={result.fired} />
        <Flags flags={result.flags} />
      </div>
      {import.meta.env.DEV && <StressToggle mode={stress} />}
    </div>
  );
}
