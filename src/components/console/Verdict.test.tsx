// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { simulateDay } from '@/model/day';
import { applyDecisions, evaluate } from '@/model/engine';
import { model } from '@/model/model';
import type { Choice } from '@/model/types';
import { signed } from '@/components/sim/format';
import { Verdict } from './Verdict';

afterEach(cleanup);

const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
const day = simulateDay(shift);
const alerts = day.filter((e) => e.alert);
const ben = alerts.find((e) => e.alert!.id === 'ben')!;
const rico = alerts.find((e) => e.alert!.id === 'rico')!;
const before = evaluate(model, shift);

describe('Verdict', () => {
  test('lists every alert in time order with your call or "Automatic", and reveals the truth', () => {
    const calls: Record<string, Choice> = { [ben.id]: 'confirm', [rico.id]: 'dismiss' };
    const after = applyDecisions(before, [{ choice: 'confirm', truth: 'false' }, { choice: 'dismiss', truth: 'true' }], model);
    render(<Verdict day={day} calls={calls} config={shift} before={before} after={after} onAgain={() => {}} />);
    const items = within(screen.getByRole('list', { name: 'Your calls' })).getAllByRole('listitem');
    expect(items).toHaveLength(alerts.length);
    expect(items[0]).toHaveTextContent(alerts[0].who[0].name);
    const benItem = items.find((li) => li.textContent?.includes('Ben T.'))!;
    expect(benItem).toHaveTextContent(/You: Confirm/);
    expect(benItem).toHaveTextContent(/the match was wrong/i);
    const ricoItem = items.find((li) => li.textContent?.includes('Rico V.'))!;
    expect(ricoItem).toHaveTextContent(/the match was right/i);
    const auto = items.find((li) => li.textContent?.includes('Gino P.'))!;
    expect(auto).toHaveTextContent(/Automatic/);
  });

  test('shows what your calls did to each score', () => {
    const after = applyDecisions(before, [{ choice: 'confirm', truth: 'false' }], model);
    render(<Verdict day={day} calls={{ [ben.id]: 'confirm' }} config={shift} before={before} after={after} onAgain={() => {}} />);
    const eq = model.indicators.find((i) => i.key === 'EQ')!;
    const delta = after.scores.EQ - before.scores.EQ;
    expect(within(screen.getByRole('list', { name: 'Score changes' })).getByText(`${eq.short} ${signed(delta)}`)).toBeInTheDocument();
  });

  test('locked out: the system decided everything, and your calls changed nothing', () => {
    const none = { ...shift, review: 'none' };
    const r = evaluate(model, none);
    render(<Verdict day={simulateDay(none)} calls={{}} config={none} before={r} after={r} onAgain={() => {}} />);
    expect(screen.getByText(/the system decided every alert/i)).toBeInTheDocument();
  });

  test('play the shift again', () => {
    const onAgain = vi.fn();
    render(<Verdict day={day} calls={{}} config={shift} before={before} after={before} onAgain={onAgain} />);
    fireEvent.click(screen.getByRole('button', { name: /play the shift again/i }));
    expect(onAgain).toHaveBeenCalled();
  });

  test('the verdict about both seats: You first, and what the walk left behind', () => {
    const you = alerts.find((e) => e.alert!.id === 'you')!;
    render(<Verdict day={day} calls={{ [you.id]: 'confirm' }} config={shift} before={before} after={before} onAgain={() => {}} walk={{ catches: 3 }} />);
    const items = within(screen.getByRole('list', { name: 'Your calls' })).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('The match was wrong: it was you, and you are not who the system said.');
    expect(screen.getByText('On the way in, cameras caught you 3 times; your record went to the campus server.')).toBeInTheDocument();
  });

  test('the walk line names where the record went, by the rules', () => {
    render(<Verdict day={day} calls={{}} config={{ ...shift, processing: 'cloud' }} before={before} after={before} onAgain={() => {}} walk={{ catches: 1 }} />);
    expect(screen.getByText("On the way in, cameras caught you 1 time; your record went to the vendor's cloud.")).toBeInTheDocument();
  });
});

