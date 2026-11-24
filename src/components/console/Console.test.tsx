// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { simulateDay } from '@/model/day';
import { model } from '@/model/model';
import { describeEffects } from '@/components/sim/format';
import { Console } from './Console';

const setMotion = (reduce: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduce && q.includes('reduce'), media: q, addEventListener: () => {}, removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
};

beforeEach(() => {
  window.history.replaceState(null, '', '/ducks-campus-surveillance/');
  setMotion(false);
});
afterEach(cleanup);

const meter = (name: string) => screen.getByRole('meter', { name });
const openRow = async (label: string) => {
  const header = screen.getAllByRole('button').find((b) => b.hasAttribute('aria-expanded') && (b.textContent ?? '').startsWith(label))!;
  if (header.getAttribute('aria-expanded') !== 'true') await userEvent.click(header);
};
const pick = async (group: string, option: string) => {
  await openRow(group);
  await userEvent.click(within(screen.getByRole('radiogroup', { name: group })).getByRole('radio', { name: option }));
};
const record = () => screen.getByRole('list', { name: 'The record' });
const entry = (id: string) => record().querySelector(`[data-event="${id}"]`);

describe('Console', () => {
  test('seven settings are rows that each open a radiogroup named by the variable', async () => {
    render(<Console />);
    expect(screen.getAllByRole('button').filter((b) => b.hasAttribute('aria-expanded'))).toHaveLength(7);
    for (const v of model.variables) {
      await openRow(v.label);
      expect(screen.getByRole('radiogroup', { name: v.label })).toBeInTheDocument();
      expect(screen.getAllByRole('radiogroup')).toHaveLength(1);
    }
  });

  test('changing an option updates the privacy meter', async () => {
    render(<Console />);
    expect(meter('Privacy and Digital Rights')).toHaveAttribute('aria-valuenow', '75');
    await pick('Matching mode', '1:N cameras');
    expect(meter('Privacy and Digital Rights')).toHaveAttribute('aria-valuenow', '45');
  });

  test('beyond-scale text with Security-max', async () => {
    render(<Console />);
    await userEvent.click(screen.getByRole('button', { name: /Security-max/ }));
    const privacy = meter('Privacy and Digital Rights');
    expect(privacy).toHaveAttribute('aria-valuenow', '0');
    expect(privacy).toHaveAttribute('aria-valuetext', expect.stringMatching(/beyond the scale.*-20/));
  });

  test('url follows the settings', async () => {
    render(<Console />);
    await pick('Human review', 'None');
    expect(window.location.search).toContain('review=none');
  });

  test('bad url falls back to defaults', async () => {
    window.history.replaceState(null, '', '/ducks-campus-surveillance/?matching=nonsense&cmp=bad');
    render(<Console />);
    await openRow('Matching mode');
    const group = screen.getByRole('radiogroup', { name: 'Matching mode' });
    expect(within(group).getByRole('radio', { name: '1:1 at gate' })).toBeChecked();
  });

  test('show whole day lists every event', () => {
    render(<Console />);
    const ids = simulateDay(model.defaults).map((e) => e.id);
    for (const id of ids) expect(entry(id), id).not.toBeNull();
  });

  test('changing a setting marks new entries and shows gone ones', async () => {
    render(<Console />);
    await pick('Matching mode', '1:N cameras');
    await pick('Human review', 'None');
    await pick('Human review', 'Every flag + appeal');
    expect(entry('ben-cleared')).toHaveAttribute('data-change', 'new');
    expect(entry('ben-stands')).toHaveAttribute('data-change', 'gone');
  });

  test('record marks entries against the pinned day', async () => {
    render(<Console />);
    await pick('Matching mode', '1:N cameras');
    await pick('Human review', 'None');
    await userEvent.click(screen.getByRole('button', { name: /Pin this setup/ }));
    await pick('Retention', 'Delete at once');
    await pick('Human review', 'Every flag + appeal');
    // Deletion was switched on two changes ago: it is new against the pinned day, not against the previous change.
    expect(entry('deleted-after-match')).toHaveAttribute('data-change', 'new');
    expect(entry('ben-stands')).toHaveAttribute('data-change', 'gone');
    expect(entry('carla-unprovable')).toHaveAttribute('data-change', 'new');
  });

  test('the selected record entry links to its rule', async () => {
    render(<Console />);
    await userEvent.click(within(entry('gate-1to1') as HTMLElement).getByRole('button'));
    const link = within(entry('gate-1to1') as HTMLElement).getByRole('link', { name: 'Read the rule: 1:1 verification at a gate' });
    expect(link).toHaveAttribute('href', expect.stringContaining('/model/#matching-one-to-one'));
  });

  test('reduced motion shows whole day on play', async () => {
    setMotion(true);
    render(<Console />);
    await userEvent.click(screen.getByRole('button', { name: /Play the day/ }));
    expect(screen.getByText(/the whole day/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Pause/ })).toBeNull();
  });

  test('the headline itself is not a live region (the announcer is separate)', () => {
    render(<Console />);
    expect(screen.getByRole('heading', { level: 1 }).closest('[aria-live]')).toBeNull();
  });

  test('the scene names how many cameras are active', async () => {
    render(<Console />);
    expect(screen.getByRole('img', { name: /3 cameras active/ })).toBeInTheDocument();
    await pick('Matching mode', '1:N cameras');
    expect(screen.getByRole('img', { name: /12 cameras active/ })).toBeInTheDocument();
  });
});

describe('Console review fixes', () => {
  test('the live region carries the event, never the ticking clock', () => {
    render(<Console />);
    const live = document.querySelectorAll('[aria-live="polite"]');
    for (const el of live) expect(el.textContent ?? '').not.toMatch(/Monday|\d\d:\d\d/);
    const announcer = [...live].find((el) => (el.textContent ?? '').length > 0);
    expect(announcer?.textContent).toMatch(/consent form/);
  });

  test('play keeps keyboard focus on the same button', async () => {
    render(<Console />);
    const btn = screen.getByRole('button', { name: /Play the day/ });
    await userEvent.click(btn);
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveFocus();
    expect(btn).toHaveAccessibleName(/Pause/);
  });

  test('show whole day never disables itself under focus', async () => {
    render(<Console />);
    const btn = screen.getByRole('button', { name: /Show whole day/ });
    await userEvent.click(btn);
    expect(btn).not.toBeDisabled();
  });

  test('the loaded case explains itself in visible text', async () => {
    render(<Console />);
    await userEvent.click(screen.getByRole('button', { name: /Lockport/ }));
    const lockport = model.presets.find((p) => p.id === 'lockport')!;
    expect(screen.getByText(lockport.note)).toBeInTheDocument();
  });

  test('each option shows its direct effect when compared', async () => {
    render(<Console />);
    await openRow('Matching mode');
    const opt = model.variables.find((v) => v.id === 'matching')!.options.find((o) => o.id === 'one-to-one')!;
    const text = describeEffects(opt.effects);
    expect(screen.getAllByText((_, el) => el?.tagName === 'SPAN' && (el.textContent ?? '').includes(text)).length).toBeGreaterThan(0);
  });

  test('a plain mouse wheel over the map scrolls the page', () => {
    render(<Console />);
    const map = screen.getByRole('img', { name: /cameras active/ });
    expect(fireEvent.wheel(map, { deltaY: 100 })).toBe(true);
    expect(fireEvent.wheel(map, { deltaY: 100, ctrlKey: true })).toBe(false);
  });
});
