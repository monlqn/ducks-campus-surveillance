import { Scale } from 'lucide-react';
import type { Flag } from '@/model/types';

export function Flags({ flags }: { flags: Flag[] }) {
  return (
    <section aria-labelledby="flags-heading">
      <h3 id="flags-heading" className="text-lg font-bold">
        Legal and policy notes
      </h3>
      <p className="mt-0.5 text-sm text-muted-foreground">
        These do not change the scores. Legal is not the same as ethical.
      </p>
      {flags.length === 0 ? (
        <p className="mt-3 text-sm">None of the notes apply to this setup.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {flags.map((f) => (
            <li key={f.id} className="flex gap-3 rounded-lg bg-score-mid-soft px-3 py-2.5">
              <Scale className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold leading-snug">{f.title}</p>
                <p className="mt-0.5 text-sm">{f.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
