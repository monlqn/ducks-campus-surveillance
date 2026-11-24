// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { simulateDay } from '@/model/day';
import { model } from '@/model/model';
import { AlertCard } from './AlertCard';

afterEach(cleanup);

const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
const hector = simulateDay(shift).find((e) => e.alert?.id === 'hector')!;

describe('AlertCard', () => {
  test('shows the feed, the person, the match score and three calls', () => {
    render(<AlertCard event={hector} config={shift} mode="all" onDecide={() => {}} />);
    expect(screen.getByRole('img', { name: /camera \d+ at gate 3/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /hector l\./i })).toBeInTheDocument();
    expect(screen.getByText(/0\.91/)).toBeInTheDocument();
    for (const name of ['Confirm', 'Send for review', 'Dismiss']) expect(screen.getByRole('button', { name })).toBeEnabled();
  });

  test('each button and its key make that call', () => {
    const onDecide = vi.fn();
    render(<AlertCard event={hector} config={shift} mode="all" onDecide={onDecide} />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send for review' }));
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    fireEvent.keyDown(window, { key: 'c' });
    fireEvent.keyDown(window, { key: 'r' });
    fireEvent.keyDown(window, { key: 'd' });
    expect(onDecide.mock.calls.map((c) => c[0])).toEqual(['confirm', 'review', 'dismiss', 'confirm', 'review', 'dismiss']);
  });

  test('a held key makes one call, not one per repeat', () => {
    const onDecide = vi.fn();
    render(<AlertCard event={hector} config={shift} mode="all" onDecide={onDecide} />);
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyDown(window, { key: 'd', repeat: true });
    fireEvent.keyDown(window, { key: 'd', repeat: true });
    expect(onDecide).toHaveBeenCalledTimes(1);
  });

  test('keys do nothing while typing in a form control, or with a modifier', () => {
    const onDecide = vi.fn();
    render(
      <>
        <select aria-label="Setup"><option>a</option></select>
        <AlertCard event={hector} config={shift} mode="all" onDecide={onDecide} />
      </>,
    );
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Setup' }), { key: 'd' });
    fireEvent.keyDown(window, { key: 'c', ctrlKey: true });
    expect(onDecide).not.toHaveBeenCalled();
  });

  test('locked out: the calls are disabled, the reason is shown, keys do nothing', () => {
    const onDecide = vi.fn();
    render(<AlertCard event={hector} config={{ ...shift, review: 'none' }} mode="locked" onDecide={onDecide} />);
    for (const name of ['Confirm', 'Send for review', 'Dismiss']) expect(screen.getByRole('button', { name })).toBeDisabled();
    expect(screen.getByText(/actioned automatically: no human review/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'c' });
    expect(onDecide).not.toHaveBeenCalled();
  });

  test('an alert actioned without you can say why (spot checks), with the calls disabled and focus left alone', () => {
    const onDecide = vi.fn();
    render(<AlertCard event={hector} config={shift} mode="locked" reason="Actioned automatically: not one of yours." focus={false} onDecide={onDecide} />);
    expect(screen.getByText('Actioned automatically: not one of yours.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    expect(screen.getByRole('heading', { name: /hector l\./i })).not.toHaveFocus();
  });

  test('the card never reveals whether the alert is right', () => {
    const { container } = render(<AlertCard event={hector} config={shift} mode="all" onDecide={() => {}} />);
    expect(container.textContent).not.toMatch(/\b(true|false|wrong|right|correct)\b/i);
    expect(container.textContent).not.toMatch(/false alarm/i);
  });

  test('focus moves to the alert heading, not to a button', () => {
    render(<AlertCard event={hector} config={shift} mode="all" onDecide={() => {}} />);
    expect(screen.getByRole('heading', { name: /hector l\./i })).toHaveFocus();
  });
});
