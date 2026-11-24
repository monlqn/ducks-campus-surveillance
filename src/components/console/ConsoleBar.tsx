import { ArrowLeft, ChevronDown, Footprints, Pause, Play, SkipForward, SlidersHorizontal } from 'lucide-react';
import { href } from '@/lib/paths';
import { model } from '@/model/model';
import type { Config, Preset } from '@/model/types';
import { PRESET_SHORT, sameConfig } from './SettingsRail';

interface Props {
  config: Config;
  onPreset: (p: Preset) => void;
  /** Opens the drawer; the button gets focus back when it closes. */
  onOpenRules: (trigger: HTMLElement) => void;
  /** Where the shift is: it names the main button. */
  status: 'ready' | 'running' | 'paused' | 'waiting' | 'ended';
  onPlay: () => void;
  onPause: () => void;
  onShowAll: () => void;
  showAllDisabled: boolean;
  /** Why the setup cannot change right now (an alert waits), or nothing. */
  locked?: string;
  /** Go back on foot (seat 1), where the 3D campus is available. */
  onWalk?: () => void;
}

const MAIN = {
  ready: 'Start shift',
  paused: 'Resume shift',
  ended: 'Start the shift again',
} as const;

const quiet =
  'inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 px-4 text-[14px] font-medium text-white transition-colors hover:border-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alarm';

/**
 * The console's one row of controls: which system this is, which setup is loaded, the way into the rules, and the day.
 * The setup is a native select (the platform's own picker on a phone); "Your own" names a setup that matches no case.
 */
export function ConsoleBar({ config, onPreset, onOpenRules, status, onPlay, onPause, onShowAll, showAllDisabled, locked, onWalk }: Props) {
  const active = model.presets.find((p) => sameConfig(p.config, config));
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-3 sm:gap-x-4">
      <div className="flex w-full items-center gap-2.5 sm:mr-auto sm:w-auto" title="A fictional system, invented for this ethics simulator">
        {/* The simulator has no site menu: it is the console. This is the way back out. */}
        <a
          href={href('')}
          aria-label="Back to Faces on Campus"
          className="-ml-2 mr-1 inline-flex h-10 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-scene-muted transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-alarm"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span className="max-sm:hidden">Faces on Campus</span>
        </a>
        <span aria-hidden="true" className="mr-1 h-5 w-px bg-white/20" />
        <span aria-hidden="true" className="size-2.5 rounded-full bg-alarm shadow-[0_0_0_4px_var(--color-alarm-soft)] motion-safe:animate-[rec-blink_1.6s_steps(2)_infinite]" />
        <span className="text-[17px] font-semibold tracking-[-0.01em]">CampusID</span>
        <span className="text-[13px] text-scene-muted">fictional system</span>
      </div>

      <label className="relative inline-flex items-center">
        <span className="sr-only">Setup</span>
        <select
          aria-label="Setup"
          disabled={!!locked}
          title={locked}
          value={active?.id ?? 'own'}
          onChange={(e) => {
            const p = model.presets.find((x) => x.id === e.target.value);
            if (p) onPreset(p);
          }}
          className="h-10 appearance-none rounded-full disabled:cursor-not-allowed disabled:opacity-50 max-sm:max-w-[132px] border border-white/25 bg-transparent pl-4 pr-9 text-[16px] font-medium text-white transition-colors hover:border-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alarm lg:text-[14px] [&>option]:bg-scene-deep [&>option]:text-white"
        >
          <option value="own" disabled>Your own</option>
          {model.presets.map((p) => (
            <option key={p.id} value={p.id}>{PRESET_SHORT[p.id] ?? p.label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 size-4 text-scene-muted" />
      </label>

      <button type="button" disabled={!!locked} title={locked} onClick={(e) => onOpenRules(e.currentTarget)} className={`${quiet} disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-10 max-sm:justify-center max-sm:px-0 lg:hidden`}>
        <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0" /> <span className="max-sm:sr-only">Change the rules</span>
      </button>

      <div className="flex items-center gap-2 max-sm:ml-auto">
        {status === 'running' ? (
          <button type="button" onClick={onPause} className="btn btn--primary h-10 gap-2 px-5 text-[14px]">
            <Pause aria-hidden="true" className="size-4" /> Pause
          </button>
        ) : status === 'waiting' ? (
          <button type="button" disabled aria-label="Waiting for your call" className="btn btn--primary h-10 gap-2 px-5 text-[14px] disabled:opacity-60">
            <Pause aria-hidden="true" className="size-4" /> <span className="max-sm:hidden">Your call</span>
          </button>
        ) : (
          <button type="button" onClick={onPlay} aria-label={MAIN[status]} className="btn btn--primary h-10 gap-2 px-5 text-[14px] max-sm:px-4">
            <Play aria-hidden="true" className="size-4" /> <span className="max-sm:hidden">{MAIN[status]}</span><span aria-hidden="true" className="sm:hidden">{status === 'paused' ? 'Resume' : 'Start'}</span>
          </button>
        )}
        {onWalk && (
          <button type="button" onClick={onWalk} disabled={!!locked} title={locked} className={`${quiet} disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-10 max-sm:justify-center max-sm:px-0`}>
            <Footprints aria-hidden="true" className="size-4 shrink-0" /> <span className="max-sm:sr-only">Walk the campus</span>
          </button>
        )}
        <button type="button" onClick={onShowAll} aria-disabled={showAllDisabled} className={`${quiet} aria-disabled:opacity-50 max-sm:w-10 max-sm:justify-center max-sm:px-0`}>
          <SkipForward aria-hidden="true" className="size-4 shrink-0" /> <span className="max-sm:sr-only">Show whole day</span>
        </button>
      </div>
    </div>
  );
}
