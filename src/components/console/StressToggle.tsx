// Dev-only data switch for break-ui: Demo data / Worst case / Empty / One / Every rule. Plain chrome at the bottom
// centre, not part of the design under test. Switching reloads with ?data=, so a reload keeps the choice.
import { STRESS_MODES, type StressMode } from '@/model/stress';

export function StressToggle({ mode }: { mode: StressMode }) {
  const pick = (id: StressMode) => {
    const url = new URL(window.location.href);
    if (id === 'demo') url.searchParams.delete('data');
    else url.searchParams.set('data', id);
    window.location.assign(url.toString());
  };
  return (
    <div role="group" aria-label="Stress data (dev only)" className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 gap-0.5 rounded-full bg-muted p-1 font-sans text-[12px] shadow-md">
      {STRESS_MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          aria-pressed={mode === m.id}
          onClick={() => pick(m.id)}
          className="whitespace-nowrap rounded-full px-2.5 py-1 text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
