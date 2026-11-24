// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { eventRules, simulateDay } from '@/model/day';
import { model } from '@/model/model';
import { Headline } from './Headline';
import { Record } from './Record';

const event = simulateDay(model.defaults, eventRules.map((r) => ({ ...r, when: {} }))).find((e) => e.stamp)!;

describe('Headline fit (break-ui)', () => {
  afterEach(() => { vi.restoreAllMocks(); cleanup(); });

  test('a headline that fits keeps the largest size', () => {
    render(<Headline clock={0} event={event} ended />);
    expect(screen.getByRole('heading', { level: 1 }).closest('[data-fit]')?.getAttribute('data-fit')).toBe('0');
  });

  test('content taller than the box steps the type down to the smallest size, then lets the box grow', () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
    render(<Headline clock={0} event={event} ended />);
    expect(screen.getByRole('heading', { level: 1 }).closest('[data-fit]')?.getAttribute('data-fit')).toBe('grow');
  });
});

describe('Record rule link', () => {
  afterEach(cleanup);
  const day = simulateDay(model.defaults);
  test('only the selected entry links to its rule, named after the rule', () => {
    const e = day.find((x) => x.id === 'gate-1to1')!;
    render(<Record rows={day.map((event) => ({ event }))} selectedId={e.id} onSelect={() => {}} baseline={null} />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName('Read the rule: 1:1 verification at a gate');
    expect(links[0].getAttribute('href')).toContain('/model/#matching-one-to-one');
  });
  test('a gone entry carries no rule link', () => {
    const e = day[0];
    render(<Record rows={[{ event: e, change: 'gone' }]} selectedId={e.id} onSelect={() => {}} baseline="your last change" />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});

describe('Record empty state (break-ui)', () => {
  afterEach(cleanup);
  test('an empty finished day does not claim the day has just begun', () => {
    render(<Record rows={[]} onSelect={() => {}} baseline={null} ended />);
    expect(screen.getByText('Nothing happened today that the system recorded.')).toBeTruthy();
  });

  test('an empty day before anything happens still says it has just begun', () => {
    render(<Record rows={[]} onSelect={() => {}} baseline={null} ended={false} />);
    expect(screen.getByText('Nothing written yet. The day has just begun.')).toBeTruthy();
  });
});

describe('Headline stamp contrast (final review)', () => {
  afterEach(cleanup);
  test('a harm stamp is ink on an alarm fill, never orange text on cobalt', () => {
    const harm = simulateDay(model.defaults, eventRules.map((r) => ({ ...r, when: {} }))).find((e) => e.stamp && e.outcome === 'harm')!;
    render(<Headline clock={0} event={harm} ended />);
    const stamp = screen.getByText(harm.stamp!);
    expect(stamp.className).toMatch(/bg-alarm/);
    expect(stamp.className).toMatch(/text-on-alarm/);
  });
});

describe('Headline for screen readers', () => {
  afterEach(cleanup);
  test('a line that already names the person does not say the name twice', () => {
    const named = { ...event, who: [{ ...event.who[0], name: 'The student who entered at 07:15' }], line: 'The student who entered at 07:15 is flagged at Main gate.' };
    const { container } = render(<Headline clock={0} event={named} ended={false} />);
    const said = container.querySelector('[aria-live]')!.textContent ?? '';
    expect(said.split('The student who entered at 07:15').length - 1).toBe(1);
  });
});
