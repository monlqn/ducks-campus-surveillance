import { ChevronDown, Pause, Play, SkipForward, SlidersHorizontal } from 'lucide-react';
import { model } from '@/model/model';
import type { Config, Preset } from '@/model/types';
import { PRESET_SHORT, sameConfig } from './SettingsRail';

interface Props {
  config: Config;
  onPreset: (p: Preset) => void;
  /** Opens the drawer; the button gets focus back when it closes. */
  onOpenRules: (trigger: HTMLElement) => void;
  playing: boolean;
  /** The day has started but not finished: Play resumes it. */
  midDay: boolean;
  onPlay: () => void;
  onPause: () => void;
  onShowAll: () => void;
  showAllDisabled: boolean;
}

const quiet =
  'inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 px-4 text-[14px] font-medium text-white transition-colors hover:border-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alarm';

/**
 * The console's one row of controls: which system this is, which setup is loaded, the way into the rules, and the day.
 * The setup is a native select (the platform's own picker on a phone); "Your own" names a setup that matches no case.
 */
export function ConsoleBar({ config, onPreset, onOpenRules, playing, midDay, onPlay, onPause, onShowAll, showAllDisabled }: Props) {
  const active = model.presets.find((p) => sameConfig(p.config, config));
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="mr-auto flex items-center gap-2.5" title="A fictional system, invented for this ethics simulator">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-alarm shadow-[0_0_0_4px_var(--color-alarm-soft)] motion-safe:animate-[rec-blink_1.6s_steps(2)_infinite]" />
        <span className="text-[17px] font-semibold tracking-[-0.01em]">CampusID</span>
        <span className="text-[13px] text-scene-muted">fictional system</span>
      </div>

      <label className="relative inline-flex items-center">
        <span className="sr-only">Setup</span>
        <select
          aria-label="Setup"
          value={active?.id ?? 'own'}
          onChange={(e) => {
            const p = model.presets.find((x) => x.id === e.target.value);
            if (p) onPreset(p);
          }}
          className="h-10 appearance-none rounded-full border border-white/25 bg-transparent pl-4 pr-9 text-[16px] font-medium text-white transition-colors hover:border-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alarm lg:text-[14px] [&>option]:bg-scene-deep [&>option]:text-white"
        >
          <option value="own" disabled>Your own</option>
          {model.presets.map((p) => (
            <option key={p.id} value={p.id}>{PRESET_SHORT[p.id] ?? p.label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 size-4 text-scene-muted" />
      </label>

      <button type="button" onClick={(e) => onOpenRules(e.currentTarget)} className={quiet}>
        <SlidersHorizontal aria-hidden="true" className="size-4" /> Change the rules
      </button>

      <div className="flex items-center gap-2">
        {playing ? (
          <button type="button" onClick={onPause} className="btn btn--primary h-10 gap-2 px-5 text-[14px]">
            <Pause aria-hidden="true" className="size-4" /> Pause
          </button>
        ) : (
          <button type="button" onClick={onPlay} className="btn btn--primary h-10 gap-2 px-5 text-[14px]">
            <Play aria-hidden="true" className="size-4" /> {midDay ? 'Resume the day' : 'Play the day'}
          </button>
        )}
        <button type="button" onClick={onShowAll} aria-disabled={showAllDisabled} className={`${quiet} aria-disabled:opacity-50`}>
          <SkipForward aria-hidden="true" className="size-4" /> Show whole day
        </button>
      </div>
    </div>
  );
}
