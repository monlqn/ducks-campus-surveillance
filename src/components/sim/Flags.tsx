import { Scale } from 'lucide-react';
import type { Flag } from '@/model/types';
import { modelHref } from './format';

/** The legal and policy notes that apply to this setup, as quiet panels on the paper sheet; each opens its note on /model/. */
export function Flags({ flags }: { flags: Flag[] }) {
  return (
    <section aria-labelledby="flags-heading">
      <h2 id="flags-heading" className="text-[clamp(24px,2.2vw,30px)] font-medium tracking-[-0.02em]">Legal and policy notes</h2>
      <p className="mt-2 max-w-[56ch] text-[16px] leading-relaxed text-muted-foreground">These do not change the scores. Legal is not the same as ethical.</p>
      {flags.length === 0 ? (
        <p className="mt-6 text-[16px]">None of the notes apply to this setup.</p>
      ) : (
        <ul aria-label="Legal and policy notes" className="mt-6 space-y-4">
          {flags.map((f) => (
            <li key={f.id} className="rounded-[16px] bg-muted px-5 py-5">
              <p className="flex items-start gap-2.5 text-[17px] font-medium leading-snug">
                <Scale aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
                {f.title}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed">{f.body}</p>
              <a href={modelHref(`note-${f.id}`)} className="link mt-3 inline-block text-[14px] text-action">Read the note and its sources</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
