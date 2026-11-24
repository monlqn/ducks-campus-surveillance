// @vitest-environment jsdom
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
