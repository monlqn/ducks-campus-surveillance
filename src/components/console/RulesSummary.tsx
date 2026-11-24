import { model } from '@/model/model';
import type { Config, VariableId } from '@/model/types';
import { SHORT_OPTION } from './labels';
import { GROUPS } from './SettingsRail';

interface Props {
  config: Config;
  /** Open the drawer at this rule; the trigger gets focus back when the drawer closes. */
  onOpen: (id: VariableId, trigger: HTMLElement) => void;
  /** Why the rules cannot change right now; the buttons are disabled and carry the reason. */
  disabled?: string;
}

const ORDER = GROUPS.flatMap((g) => g.ids);

/**
 * The seven current choices on one line, so the rules are always visible without a permanent settings column.
 * Each is a button that opens the drawer at its row. One line always: it scrolls sideways rather than wrapping.
 */
export function RulesSummary({ config, onOpen, disabled }: Props) {
  return (
    <div className="overflow-x-auto [scrollbar-width:none]">
      <ul aria-label="Current rules" className="flex w-max items-center">
        {ORDER.map((id, i) => {
          const v = model.variables.find((x) => x.id === id)!;
          const short = SHORT_OPTION[config[id]] ?? config[id];
          return (
            <li key={id} className="flex items-center">
              {i > 0 && <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/15" />}
              <button
                type="button"
                aria-label={`Change ${v.label.toLowerCase()}, now ${short}`}
                disabled={!!disabled}
                title={disabled}
                onClick={(e) => onOpen(id, e.currentTarget)}
                className="whitespace-nowrap rounded-full px-3 py-1.5 text-[14px] text-white/90 transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-alarm"
              >
                {short}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
