// The end of the shift: every alert, what was decided (by you or automatically), and now the truth, with what your
// calls did to the six scores. The only place an alert's truth is shown.
import { RotateCcw, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { operatorMode, resolveCall } from '@/model/day';
import { model } from '@/model/model';
import type { Choice, Config, DayEvent, Result } from '@/model/types';
import { signed } from '@/components/sim/format';

interface Props {
  day: DayEvent[];
  calls: Record<string, Choice>;
  config: Config;
  /** Scores from the rules alone. */
  before: Result;
  /** Scores with the operator's calls added. */
  after: Result;
  onAgain: () => void;
  onClose?: () => void;
  /** Seat 1: how many cameras caught You on the way in (where WebGL drew the walk). */
  walk?: { catches: number };
}

const RECORD_TO: Record<string, string> = { 'on-device': 'the gate reader', campus: 'the campus server', cloud: "the vendor's cloud" };

const CALL: Record<Choice, string> = { confirm: 'Confirm', review: 'Send for review', dismiss: 'Dismiss' };

/** The truth, in words, for an alert. */
function truthLine(e: DayEvent): string {
  const a = e.alert!;
  if (a.id === 'you') return a.truth === 'true' ? 'The match was right: it was you.' : 'The match was wrong: it was you, and you are not who the system said.';
  const name = e.who[0]?.name ?? 'This person';
  if (a.kind === 'attendance') return a.truth === 'true' ? `The system was right: ${name} skipped class.` : `The system was wrong: ${name} was in class.`;
  if (a.truth === 'true') return `The match was right: ${name} is the person on the list.`;
  return `The match was wrong: ${name} is not who the system said.`;
}

export function Verdict({ day, calls, config, before, after, onAgain, onClose, walk }: Props) {
  // the alert about You first: the verdict is about both seats
  const alerts = day.filter((e) => e.alert).sort((a, b) => Number(b.alert!.id === 'you') - Number(a.alert!.id === 'you'));
  const yours = alerts.filter((e) => calls[e.id]);
  const locked = operatorMode(config) === 'locked';
  const changes = model.indicators.map((i) => ({ i, d: after.scores[i.key] - before.scores[i.key] })).filter((c) => c.d !== 0);

  return (
    <section aria-labelledby="verdict-h" className="paper scroll-quiet max-h-full overflow-y-auto overscroll-contain rounded-[var(--r-lg)] bg-sheet p-5 text-sheet-ink shadow-[0_20px_48px_rgb(5_12_50/0.45)] motion-safe:animate-[feed-in_.3s_cubic-bezier(.2,.8,.2,1)_both] sm:p-6">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-sheet-muted">End of shift · the verdict</p>
          <h2 id="verdict-h" className="mt-1 text-[24px] font-semibold leading-tight tracking-[-0.01em]">
            {locked || yours.length === 0 ? 'The system decided every alert.' : `You made ${yours.length} ${yours.length === 1 ? 'call' : 'calls'}. Here is what was true.`}
          </h2>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Hide the verdict" className="grid size-9 shrink-0 place-items-center rounded-full text-sheet-muted transition-colors hover:bg-sheet-rule hover:text-sheet-ink focus-visible:outline-2 focus-visible:outline-alarm">
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>

      {walk && (
        <p className="mt-3 text-[15px] leading-snug">
          On the way in, cameras caught you {walk.catches} {walk.catches === 1 ? 'time' : 'times'}; your record went to {RECORD_TO[config.processing] ?? 'the campus server'}.
        </p>
      )}

      {alerts.length === 0 ? (
        <p className="mt-4 text-[15px]">No alerts were raised under these rules.</p>
      ) : (
        <ul aria-label="Your calls" className="mt-4 divide-y divide-sheet-rule border-y border-sheet-rule">
          {alerts.map((e) => {
            const call = calls[e.id];
            const shown = call ? resolveCall(e, call, config) : e;
            const right = e.alert!.truth === 'true';
            return (
              <li key={e.id} className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 py-3">
                <span className="pt-0.5 text-[12px] font-medium tabular-nums text-sheet-muted">{e.time}</span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[15px] font-semibold">{e.who[0]?.name}</span>
                    <span className={cn('rounded-full px-2 text-[11px] font-semibold', call ? 'bg-sheet-ink text-white' : 'bg-sheet-rule text-sheet-muted')}>
                      {call ? `You: ${CALL[call]}` : 'Automatic'}
                    </span>
                  </p>
                  <p className={cn('mt-1 text-[14px] font-semibold', right ? 'text-sheet-ink' : 'text-sheet-ink')}>
                    <span aria-hidden="true" className={cn('mr-1.5 inline-block size-2 rounded-full align-middle', right ? 'bg-relief ring-1 ring-sheet-ink/25' : 'bg-alarm')} />
                    {truthLine(e)}
                  </p>
                  <p className="mt-0.5 text-[14px] leading-snug text-sheet-muted">{shown.line}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-4">
        <h3 className="text-[13px] font-medium text-sheet-muted">What your calls did to the scores</h3>
        {changes.length === 0 ? (
          <p className="mt-1 text-[15px]">Nothing: {locked ? 'with no human review, there was no call to make.' : 'you made no calls.'}</p>
        ) : (
          <ul aria-label="Score changes" className="mt-2 flex flex-wrap gap-2">
            {changes.map(({ i, d }) => (
              <li key={i.key} className={cn('rounded-full px-3 py-1 text-[14px] font-semibold tabular-nums', d < 0 ? 'bg-alarm text-on-alarm' : 'bg-relief text-sheet-ink')}>
                {i.short} {signed(d)}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={onAgain} className="btn btn--primary h-11">
          <RotateCcw aria-hidden="true" className="size-4" /> Play the shift again
        </button>
      </div>
    </section>
  );
}
