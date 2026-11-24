// The simulator: the CampusID operator's desk. The rules (left) set the system; the shift runs one Monday and stops
// at every alert the operator must decide; the operator's calls change what happens and, at the end, the scores.
// Rules -> scores (evaluate) and the day (simulateDay); calls -> outcomes (resolveCall); the record shows it all.
import { Check, Link as LinkIcon, Pin, PinOff } from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { FiredRules } from '@/components/sim/FiredRules';
import { Flags } from '@/components/sim/Flags';
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { useMediaQuery } from '@/hooks/use-media-query';
import { callsNeeded, diffDays, operatorMode, resolveCall, simulateDay } from '@/model/day';
import { applyDecisions, evaluate } from '@/model/engine';
import { model, OPERATOR_SHIFT } from '@/model/model';
import type { Config, DayEvent, Preset, VariableId } from '@/model/types';
import { stressDay, stressModeFromUrl, stressResult } from '@/model/stress';
import { carriesRules, configToSearch, searchToCompare, searchToConfig } from '@/model/url';
import { AlertCard } from './AlertCard';
import { Audit } from './Audit';
import { CampusScene } from './CampusScene';
import { ConsoleBar } from './ConsoleBar';
import { Headline } from './Headline';
import { Record, type RecordRow } from './Record';
import { RulesDrawer } from './RulesDrawer';
import { RulesSummary } from './RulesSummary';
import { ScoreBar } from './ScoreBar';
import { SettingsRail, sameConfig } from './SettingsRail';
import { StressToggle } from './StressToggle';
import { Verdict } from './Verdict';
import { hasWebGL } from '@/components/world/webgl';
import { GATE_TIME, WALK_START, initialVisit, opensOnFoot, peopleAround, shiftStartClock, visitReducer } from '@/components/world/visit';
import { WalkHud, tagFor } from '@/components/world/WalkHud';
import { Boundary } from '@/components/world/Boundary';
import { PLACE, cameraFor, type Pt } from './campus';
import { DAY_END, DAY_START, featuredEvent, prefersReducedMotion, toMinutes, useDay } from './useDay';

// The 3D campus is loaded only here, and only where WebGL works; the flat map stands in while it loads, and for good without WebGL.
const World = lazy(() => import('@/components/world/World'));
const LiveFeed = lazy(() => import('@/components/world/LiveFeed'));

const readUrl = () => (typeof window === 'undefined' ? '' : window.location.search);
// break-ui stress data: read only in dev, so production always runs the real day.
const stress = import.meta.env.DEV ? stressModeFromUrl(readUrl()) : 'demo';
const quietAction = 'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-alarm';
const byTimeDesc = (a: DayEvent, b: DayEvent) => toMinutes(b.time) - toMinutes(a.time);
const operatorShift = model.presets.find((p) => p.id === OPERATOR_SHIFT)!;
const LOCKED = 'Decide the alert first: the rules are locked while it waits.';

const CALL_VERB = { confirm: 'confirmed', review: 'sent for review', dismiss: 'dismissed' } as const;

/** The alert about You names no one until the verdict: at the desk, You are just the student who came in at 07:15. */
const unnamed = (e: DayEvent): DayEvent =>
  e.alert?.id === 'you' ? { ...e, who: e.who.map((p) => ({ ...p, name: `The student who entered at ${e.time}` })) } : e;

/** The person, as a sentence names them after its first word: "the student who entered at 07:15", not "The student". */
const mid = (e: DayEvent): string => {
  const name = e.who[0]?.name ?? 'someone';
  return e.alert?.id === 'you' ? name.replace(/^The /, 'the ') : name;
};

/** An alert still waiting on the operator, as the page may show it: who and where, never the system's verdict. */
const pending = (e: DayEvent): DayEvent => ({
  ...e,
  line: `${e.who[0]?.name ?? 'Someone'} is flagged at ${e.place}. The shift waits for your call.`,
  stamp: 'ALERT',
  outcome: 'neutral',
});

/** An alert you decided, before the verdict: your call, not what it led to (that would tell you whether it was right). */
const decided = (e: DayEvent, choice: keyof typeof CALL_VERB): DayEvent => ({
  ...e,
  line: `You ${CALL_VERB[choice]} the alert on ${mid(e)} at ${e.place}. What it meant comes out at the end of the shift.`,
  stamp: 'YOUR CALL',
  outcome: 'neutral',
});

/** An alert the system actioned without you, before the verdict: no outcome yet, for the same reason. */
const automatic = (e: DayEvent): DayEvent => ({
  ...e,
  line: `Actioned automatically: ${mid(e)} at ${e.place}, with no one at the desk deciding. What it meant comes out at the end of the shift.`,
  stamp: 'AUTOMATIC',
  outcome: 'neutral',
});

export function Console() {
  // A first visit (no rules in the URL) opens on the operator's shift. A link opens on its rules, the ones it leaves
  // out meaning the model's defaults, as every link always has.
  const [config, setConfig] = useState<Config>(() => (carriesRules(readUrl(), model) ? searchToConfig(readUrl(), model) : operatorShift.config));
  const [pinned, setPinned] = useState<Config | null>(() => searchToCompare(readUrl(), model));
  const [previous, setPrevious] = useState<Config | null>(null);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [openId, setOpenId] = useState<VariableId | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [returnFocus, setReturnFocus] = useState<HTMLElement | null>(null);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [notice, setNotice] = useState<string | null>(null);
  const wide = useMediaQuery('(min-width: 1024px)');
  const [webgl] = useState(() => hasWebGL());
  // Two seats: on foot first (a bare first visit, where 3D works), then the desk. A link with rules opens at the desk,
  // unless it is marked on foot (Play again, or a reload while walking).
  const [visit, visitDispatch] = useReducer(visitReducer, undefined, () =>
    initialVisit(!webgl || (carriesRules(readUrl(), model) && !opensOnFoot(readUrl()))),
  );
  // Where You stand, shared with the world on foot; the desk's view opens from there.
  const youAt = useRef<Pt>([...PLACE['Main gate']] as Pt);
  const [deskFrom, setDeskFrom] = useState<Pt | undefined>();
  const [tag, setTag] = useState<string | null>(null);
  const [nearOffice, setNearOffice] = useState(false);
  useEffect(() => {
    if (visit.seat !== 'walk') return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
    };
  }, [visit.seat]);

  useEffect(() => {
    if (!tag) return;
    const t = window.setTimeout(() => setTag(null), 1600);
    return () => window.clearTimeout(t);
  }, [tag]);

  const result = useMemo(() => stressResult(stress, evaluate(model, config)), [config]);
  const pinnedResult = useMemo(() => (pinned ? evaluate(model, pinned) : null), [pinned]);
  const day = useMemo(() => stressDay(stress, config), [config]);
  const baseDay = useMemo(() => (pinned ? simulateDay(pinned) : previous ? simulateDay(previous) : null), [pinned, previous]);
  const needed = useMemo(() => callsNeeded(day, config), [day, config]);
  const minute = Math.round(visit.walkClock);
  const around = useMemo(() => peopleAround(day, minute), [day, minute]);
  const mode = operatorMode(config);
  const { clock, status, calls, waitingOn, walk, playing, ended, start, pause, decide, showAll, restart, restartAt } = useDay(day, needed, { open: 'ready', from: GATE_TIME });

  const waiting = status === 'waiting' && waitingOn ? day.find((e) => e.id === waitingOn) : undefined;
  // The operator's calls count only once the shift ends: before then a score change would give the truth away.
  const scored = useMemo(
    () => applyDecisions(result, Object.entries(calls).flatMap(([id, choice]) => {
      const a = day.find((e) => e.id === id)?.alert;
      return a ? [{ choice, truth: a.truth }] : [];
    }), model),
    [result, calls, day],
  );
  const shown = ended ? scored : result;
  const [verdictOpen, setVerdictOpen] = useState(true);
  useEffect(() => {
    if (ended) setVerdictOpen(true);
  }, [ended]);
  const hasAlerts = day.some((e) => e.alert);
  const locked = waiting ? LOCKED : undefined;
  const callCount = Object.keys(calls).length;

  useEffect(() => {
    // All seven rules, so a reload or a copied link reopens exactly this setup. On foot, the link is marked so a reload
    // walks again; a first visit on the opening setup keeps a bare address bar.
    const bare = visit.seat === 'walk' && !pinned && sameConfig(config, operatorShift.config);
    const rules = bare ? '' : configToSearch(config, model, pinned, true);
    const search = visit.seat === 'walk' && rules ? `${rules}&seat=walk` : rules;
    const keep = stress === 'demo' ? '' : `${search ? '&' : '?'}data=${stress}`;
    window.history.replaceState(null, '', `${window.location.pathname}${search}${keep}`);
  }, [config, pinned, visit.seat]);

  useEffect(() => {
    if (copy === 'idle') return;
    const t = window.setTimeout(() => setCopy('idle'), 2500);
    return () => window.clearTimeout(t);
  }, [copy]);

  // An alert takes the desk: a rules drawer left open on a phone closes, so two sheets never stack.
  useEffect(() => {
    if (waiting) setRulesOpen(false);
  }, [waiting]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const change = (next: Config) => {
    if (waiting) return;
    // A shift under way (or with calls made) restarts: its alerts and calls belong to the old rules.
    if (status === 'running' || status === 'paused' || callCount > 0) {
      restartAt(GATE_TIME);
      visitDispatch({ type: 'rulesChanged' });
      setNotice('Rules changed: the shift starts again at 07:15.');
    }
    // While the drawer is open, the record is marked against the setup it opened on, so several changes in one
    // visit stay marked together; outside it, against the last change.
    if (!rulesOpen) setPrevious(config);
    setConfig(next);
    setSelectedId(undefined);
  };
  const choose = (v: VariableId, o: string) => change({ ...config, [v]: o });
  const applyPreset = (p: Preset) => change(p.config);
  const openRules = (trigger: HTMLElement, id: VariableId | null) => {
    if (waiting) return;
    setPrevious(config);
    setOpenId(id);
    setReturnFocus(trigger);
    setRulesOpen(true);
  };
  const activeCase = model.presets.find((p) => sameConfig(p.config, config));
  const startShift = () => {
    setSelectedId(undefined);
    start();
  };
  const again = () => {
    setSelectedId(undefined);
    if (webgl) {
      // Play again starts on foot, as the visit did
      visitDispatch({ type: 'again' });
      restartAt(GATE_TIME);
      return;
    }
    restart();
    start();
  };
  /** Sit down at the desk: the shift starts where the walk left the clock, and runs. */
  const takeDesk = () => {
    visitDispatch({ type: 'takeDesk' });
    setDeskFrom([...youAt.current] as Pt);
    setNearOffice(false);
    setTag(null);
    restartAt(shiftStartClock({ ...visit, gatePassed: true }), GATE_TIME);
    start();
  };
  const walkAgain = () => {
    setSelectedId(undefined);
    visitDispatch({ type: 'again' });
    restartAt(GATE_TIME);
  };

  // Every event as the page may show it. Until the shift ends, no alert shows what it led to: the waiting one, the
  // ones you decided and the ones the system actioned alone all stay neutral. The verdict then tells the outcomes.
  // An alert the new rules no longer raise: struck out, but still without its outcome before the verdict.
  const gone = (e: DayEvent): DayEvent =>
    e.alert && !ended ? { ...unnamed(e), line: 'An alert here is no longer raised under the new rules.', stamp: undefined, outcome: 'neutral' } : e;
  const view = (e: DayEvent): DayEvent => {
    if (!e.alert) return e;
    if (e.id === waitingOn) return pending(unnamed(e));
    if (!ended) {
      if (calls[e.id]) return decided(unnamed(e), calls[e.id]);
      // an alert that will be yours once the shift starts is waiting, not automatic
      return needed.includes(e.id) ? pending(unnamed(e)) : automatic(unnamed(e));
    }
    return calls[e.id] ? resolveCall(e, calls[e.id], config) : e;
  };
  const seen = day.filter((e) => toMinutes(e.time) <= clock);
  const diff = baseDay ? diffDays(baseDay, day) : { added: [], removed: [] };
  const added = new Set(diff.added);
  const rows: RecordRow[] = [
    ...seen.map((event) => ({ event: view(event), change: added.has(event.id) ? ('new' as const) : undefined, call: calls[event.id] })),
    ...diff.removed
      .filter((e) => toMinutes(e.time) <= clock)
      .map((event) => ({ event: gone(event), change: 'gone' as const })),
  ].sort((a, b) => byTimeDesc(a.event, b.event));

  // What the headline and the map focus on: the waiting alert first, then the visitor's pick, then the latest.
  const selected = selectedId ? day.find((e) => e.id === selectedId) : undefined;
  const latest = [...seen].reverse().find((e) => e.outcome !== 'neutral') ?? seen[seen.length - 1];
  const raw = waiting ?? selected ?? (ended ? featuredEvent(day) : latest);
  const focus = raw ? view(raw) : undefined;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  };

  const progress = ((Math.min(clock, DAY_END) - DAY_START) / (DAY_END - DAY_START)) * 100;
  const mapClock = selected ? toMinutes(selected.time) : !ended ? clock : focus ? toMinutes(focus.time) : undefined;
  const mapFollow = playing || !!waiting || !!selected;
  const flatMap = <CampusScene config={config} focus={focus} follow={mapFollow} walk={walk} feed={!waiting} clock={mapClock} />;
  const threeD = webgl && visit.seat === 'desk' ? <World config={config} focus={focus} follow={mapFollow} walk={walk} clock={mapClock} view="top" reduced={prefersReducedMotion()} start={deskFrom} /> : null;
  // An alert the system actioned without you (review None, or not sampled by a spot check) shows for a while too,
  // calls disabled and the reason given, without stopping the shift: the operator sees what passed them by.
  const passed = !waiting && (status === 'running' || status === 'paused')
    ? [...seen].reverse().find((e) => e.alert && !needed.includes(e.id) && clock - toMinutes(e.time) <= 45)
    : undefined;
  const seenAt = waiting ? cameraFor(config, waiting.place) : undefined;
  const live = webgl && waiting && seenAt ? (
    <Boundary fallback={null}>
      <Suspense fallback={null}>
        <LiveFeed cam={seenAt.cam} place={waiting.place} walk={walk} />
      </Suspense>
    </Boundary>
  ) : undefined;
  const alertCard = waiting ? (
    <AlertCard event={unnamed(waiting)} config={config} mode={mode} onDecide={decide} live={live} />
  ) : passed ? (
    <AlertCard
      key={passed.id}
      event={unnamed(passed)}
      config={config}
      mode="locked"
      focus={false}
      reason={mode === 'locked' ? undefined : 'Actioned automatically: spot checks sample every second alert, and this one is not one of yours.'}
      onDecide={() => {}}
    />
  ) : null;
  const rulesPanel = (
    <SettingsRail config={config} onChange={choose} onPreset={applyPreset} openId={openId} onOpenIdChange={setOpenId} disabled={locked} />
  );

  return (
    <div>
      <div inert={visit.seat === 'walk' ? true : undefined}>
      <div className="bg-scene text-white lg:flex lg:h-[calc(100dvh-var(--nav))] lg:min-h-[680px] lg:flex-col">
        {/* Phone: scores stay in view while scrolling. The labelled meters are in the audit panel. */}
        <div aria-hidden="true" className="sticky top-[var(--nav)] z-30 grid grid-cols-6 gap-1 border-b border-white/10 bg-scene-edge/95 px-3 py-1.5 backdrop-blur lg:hidden">
          {model.indicators.map((i) => {
            const v = shown.scores[i.key];
            return (
              <span key={i.key} className="flex flex-col items-center leading-none">
                <span className="text-base font-semibold text-white">{v}</span>
                <ScoreBar score={v} className="mt-1 w-full" />
                <span className="mt-1 text-[9px] font-medium text-scene-muted">{i.short}</span>
              </span>
            );
          })}
        </div>

        <div className="shrink-0 border-b border-white/10 bg-scene-edge">
          <div className="px-4 pb-2 pt-4 lg:px-6 lg:pb-4">
            <ConsoleBar
              config={config}
              onPreset={applyPreset}
              onOpenRules={(t) => openRules(t, null)}
              status={status}
              onPlay={startShift}
              onPause={pause}
              onShowAll={showAll}
              showAllDisabled={ended}
              locked={locked}
              onWalk={webgl ? walkAgain : undefined}
            />
          </div>
          <div className="px-2 pb-2 lg:hidden">
            <RulesSummary config={config} onOpen={(id, t) => openRules(t, id)} disabled={locked} />
          </div>
          {activeCase && !wide && (
            <p className="px-4 pb-3 text-[13px] leading-snug text-scene-muted" title={`${activeCase.inspiredBy}. ${activeCase.note}`}>
              <span className="line-clamp-2"><span className="font-medium text-white">{activeCase.inspiredBy}.</span> {activeCase.note}</span>
            </p>
          )}
        </div>
        <p role="status" aria-live="polite" className="px-4 text-[13px] font-medium text-white empty:hidden lg:px-6 lg:pt-3">{notice}</p>

        <div className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-[300px_minmax(0,1fr)_minmax(300px,360px)] lg:gap-5 lg:p-5">
          {/* The rules, always in reach on the desk (a drawer on smaller screens). */}
          {wide && (
            <aside aria-label="Rules" className="flex min-h-0 flex-col rounded-[var(--r-lg)] bg-scene-edge/60">
              <div className="border-b border-white/10 px-4 pb-3 pt-4">
                <h2 className="text-[17px] font-semibold">Rules</h2>
              </div>
              <div className="min-h-0 flex-1 scroll-quiet overflow-y-auto overscroll-contain p-4">{rulesPanel}</div>
            </aside>
          )}

          {/* The campus and what is happening on it; the alert sits over it while it waits. */}
          <section aria-label="Campus" className="flex min-h-0 flex-col">
            <Headline clock={clock} event={focus} ended={ended} />
            <div className="relative mt-3 aspect-square min-h-0 overflow-hidden rounded-[var(--r-lg)] bg-scene-edge/40 sm:aspect-[4/3] lg:aspect-auto lg:flex-1">
              {!threeD ? flatMap : <Boundary fallback={flatMap}><Suspense fallback={flatMap}>{threeD}</Suspense></Boundary>}
              {/* the alert lies over the top of the map, so the campus keeps its size behind it */}
              {wide && alertCard && <div className="absolute inset-x-3 top-3 z-20 max-w-[760px]">{alertCard}</div>}
              {!wide && passed && alertCard && <div className="absolute inset-x-2 top-2 z-20">{alertCard}</div>}
              {ended && hasAlerts && verdictOpen && (
                <div className="absolute inset-3 z-20 flex max-w-[640px] flex-col">
                  <Verdict day={day} calls={calls} config={config} before={result} after={scored} onAgain={again} onClose={() => setVerdictOpen(false)} walk={webgl && visit.walkClock > WALK_START ? { catches: visit.catches } : undefined} />
                </div>
              )}
              {ended && hasAlerts && !verdictOpen && (
                <button type="button" onClick={() => setVerdictOpen(true)} className="absolute left-3 top-3 z-20 inline-flex h-9 items-center rounded-full bg-sheet px-4 text-[13px] font-semibold text-sheet-ink shadow-[0_8px_24px_rgb(5_12_50/0.35)] focus-visible:outline-2 focus-visible:outline-alarm">
                  Show the verdict
                </button>
              )}
            </div>
            {/* The day track: each event at its time. An alert shows no colour until it is decided. */}
            <div className="pt-3">
              <div aria-hidden="true" className="relative h-1.5 rounded-full bg-white/15">
                <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${progress}%` }} />
                {day.filter((e) => e.outcome !== 'neutral' || e.alert).map((e) => {
                  const v = view(e);
                  // an alert stays uncoloured until the verdict: its colour would tell whether it was right
                  const open = !!e.alert && !ended;
                  return (
                    <span
                      key={e.id}
                      className={
                        'absolute -top-1 h-3.5 w-1 -translate-x-1/2 rounded-full ' +
                        (open ? 'bg-scene-edge ring-1 ring-white/70' : v.outcome === 'harm' ? 'bg-alarm' : v.outcome === 'help' ? 'bg-relief' : 'bg-gain')
                      }
                      style={{ left: `${((toMinutes(e.time) - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </section>

          {/* The scores, then the record. */}
          <div className="flex min-h-0 flex-col gap-4">
            <section aria-labelledby="audit-h" className="shrink-0 rounded-[var(--r-lg)] bg-scene-edge/60 p-4">
              <h2 id="audit-h" className="sr-only">Audit</h2>
              <Audit result={shown} pinned={pinnedResult} />
              {callCount > 0 && !ended && (
                <p className="mt-3 rounded-[10px] bg-white/[0.06] px-3 py-2 text-[13px] font-medium text-white">
                  {callCount} {callCount === 1 ? 'call' : 'calls'} pending · scored when the shift ends
                </p>
              )}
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
              <Record
                rows={rows}
                selectedId={focus?.id}
                onSelect={setSelectedId}
                ended={ended}
                ready={status === 'ready'}
                baseline={pinned ? 'the pinned setup' : previous ? 'your last change' : null}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Smaller screens: the rules in a drawer, and an alert as a sheet that waits for the call. */}
      {!wide && (
        <RulesDrawer
          open={rulesOpen}
          onOpenChange={setRulesOpen}
          openId={openId}
          onOpenIdChange={setOpenId}
          returnFocus={returnFocus}
          config={config}
          onChange={choose}
          onPreset={applyPreset}
          disabled={locked}
        />
      )}
      {!wide && (
        <Drawer open={!!waiting} dismissible={false} direction="bottom">
          <DrawerContent className="scroll-quiet max-h-[92svh]! overflow-y-auto overscroll-contain bg-scene! px-3 pt-3 pb-[calc(16px+env(safe-area-inset-bottom,0px))] text-white">
            <DrawerTitle className="sr-only">Alert: your call</DrawerTitle>
            {waiting && alertCard}
          </DrawerContent>
        </Drawer>
      )}

      {/* Below the console, on paper: the dossier treatment used on /model/. */}
      <div className="bg-scene pb-20 pt-4">
        <div id="rules" className="wrap scroll-mt-[calc(var(--nav)+24px)]">
          <div className="paper grid gap-12 rounded-[var(--r-lg)] px-6 py-10 md:px-14 md:py-14 lg:grid-cols-2 lg:gap-16">
            <FiredRules fired={shown.fired} />
            <Flags flags={result.flags} />
          </div>
        </div>
      </div>
      </div>
      {/* Seat 1: You, on foot, in the 3D campus. The desk waits underneath, inert. */}
      {visit.seat === 'walk' && (
        <div className="fixed inset-0 z-40 bg-scene">
          <Boundary fallback={null}>
          <Suspense
            fallback={
              <p className="grid h-full place-items-center text-[15px] font-medium text-scene-muted motion-safe:animate-pulse">Loading the campus…</p>
            }
          >
            <World
              config={config}
              follow={false}
              walk={walk}
              ambient
              clock={visit.walkClock}
              view="follow"
              tag={tag}
              youPos={youAt}
              people={around}
              you={{
                reduced: prefersReducedMotion(),
                onGate: () => visitDispatch({ type: 'gate' }),
                onCaught: () => {
                  visitDispatch({ type: 'caught' });
                  setTag(tagFor(config));
                },
                onNear: setNearOffice,
                onWalk: (dt) => visitDispatch({ type: 'walk', dt }),
              }}
            />
          </Suspense>
          </Boundary>
          <WalkHud tag={tag} nearOffice={nearOffice} onTakeDesk={takeDesk} onSkip={takeDesk} clock={visit.walkClock} />
        </div>
      )}
      {import.meta.env.DEV && <StressToggle mode={stress} />}
    </div>
  );
}
