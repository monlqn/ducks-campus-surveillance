// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { simulateDay } from '@/model/day';
import { model } from '@/model/model';
import { describeEffects } from '@/components/sim/format';
import { Console } from './Console';

// jsdom has no pointer capture; vaul's phone drawer (the narrow-width tests) calls it on drag start.
Element.prototype.setPointerCapture ??= () => {};
Element.prototype.releasePointerCapture ??= () => {};

const setMotion = (reduce: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: (reduce && q.includes('reduce')) || q.includes('min-width: 1024px'), media: q, addEventListener: () => {}, removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
};

/** The model's defaults, spelled out, so these tests keep the setup they were written for (a bare URL opens the shift). */
const DEFAULTS = '?' + model.variables.map((v) => `${v.id}=${model.defaults[v.id]}`).join('&');
beforeEach(() => {
  window.history.replaceState(null, '', `/ducks-campus-surveillance/${DEFAULTS}`);
  setMotion(false);
});
/** Show the whole day, as the console used to open. */
const wholeDay = () => fireEvent.click(screen.getByRole('button', { name: /Show whole day/ }));
afterEach(cleanup);

const meter = (name: string) => screen.getByRole('meter', { name });
/** The rules: a panel on the desk at desktop widths (these tests run wide), else the "Change the rules" drawer. */
const openDrawer = async () => {
  const panel = screen.queryByRole('complementary', { name: 'Rules' });
  if (panel) return panel;
  if (!screen.queryByRole('dialog')) await userEvent.click(screen.getByRole('button', { name: 'Change the rules' }));
  return screen.getByRole('dialog', { name: 'Change the rules' });
};
const openRow = async (label: string) => {
  const dialog = await openDrawer();
  const header = within(dialog).getAllByRole('button').find((b) => b.hasAttribute('aria-expanded') && (b.textContent ?? '').startsWith(label))!;
  if (header.getAttribute('aria-expanded') !== 'true') await userEvent.click(header);
};
const pick = async (group: string, option: string) => {
  await openRow(group);
  await userEvent.click(within(screen.getByRole('radiogroup', { name: group })).getByRole('radio', { name: option }));
  await userEvent.keyboard('{Escape}'); // close the drawer, as a visitor would, before reading the page behind it
};
const setup = () => screen.getByRole('combobox', { name: 'Setup' });
const record = () => screen.getByRole('list', { name: 'The record' });
const entry = (id: string) => record().querySelector(`[data-event="${id}"]`);

describe('Console', () => {
  test('seven settings are rows that each open a radiogroup named by the variable', async () => {
    render(<Console />);
    const dialog = await openDrawer();
    expect(within(dialog).getAllByRole('button').filter((b) => b.getAttribute('aria-controls')?.startsWith('set-'))).toHaveLength(7);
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
    await userEvent.selectOptions(setup(), 'security-max');
    const privacy = meter('Privacy and Digital Rights');
    expect(privacy).toHaveAttribute('aria-valuenow', '0');
    expect(privacy).toHaveAttribute('aria-valuetext', expect.stringMatching(/beyond the scale.*-20/));
  });

  test('url follows the settings', async () => {
    render(<Console />);
    await pick('Human review', 'None');
    expect(window.location.search).toContain('review=none');
  });

  test('a bad link falls back to the defaults (it is a link, not a first visit)', async () => {
    window.history.replaceState(null, '', '/ducks-campus-surveillance/?matching=nonsense&cmp=bad');
    render(<Console />);
    await openRow('Matching mode');
    const group = screen.getByRole('radiogroup', { name: 'Matching mode' });
    expect(within(group).getByRole('radio', { name: '1:1 at gate' })).toBeChecked();
  });

  test('show whole day lists every event', () => {
    render(<Console />);
    wholeDay();
    const ids = simulateDay(model.defaults).map((e) => e.id);
    for (const id of ids) expect(entry(id), id).not.toBeNull();
  });

  test('changing a setting marks new entries and shows gone ones', async () => {
    render(<Console />);
    wholeDay();
    await pick('Matching mode', '1:N cameras');
    await pick('Human review', 'None');
    await pick('Human review', 'Every flag + appeal');
    expect(entry('ben-cleared')).toHaveAttribute('data-change', 'new');
    expect(entry('ben-stands')).toHaveAttribute('data-change', 'gone');
  });

  test('record marks entries against the pinned day', async () => {
    render(<Console />);
    wholeDay();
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
    wholeDay();
    await userEvent.click(within(entry('gate-1to1') as HTMLElement).getByRole('button'));
    const link = within(entry('gate-1to1') as HTMLElement).getByRole('link', { name: 'Read the rule: 1:1 verification at a gate' });
    expect(link).toHaveAttribute('href', expect.stringContaining('/model/#matching-one-to-one'));
  });

  test('reduced motion: a shift with no alerts to decide steps straight to the whole day', async () => {
    setMotion(true);
    render(<Console />);
    await userEvent.click(screen.getByRole('button', { name: /Start shift/ }));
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
    expect(screen.getByRole('img', { name: /20 cameras active/ })).toBeInTheDocument();
  });
});

describe('Console review fixes', () => {
  test('the live region carries the event, never the ticking clock', () => {
    render(<Console />);
    wholeDay();
    const live = document.querySelectorAll('[aria-live="polite"]');
    for (const el of live) expect(el.textContent ?? '').not.toMatch(/Monday|\d\d:\d\d/);
    const announcer = [...live].find((el) => (el.textContent ?? '').length > 0);
    expect(announcer?.textContent).toMatch(/consent form/);
  });

  test('play keeps keyboard focus on the same button', async () => {
    render(<Console />);
    const btn = screen.getByRole('button', { name: /Start shift/ });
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
    const dialog = await openDrawer();
    await userEvent.click(within(dialog).getByRole('button', { name: /Lockport/ }));
    const lockport = model.presets.find((p) => p.id === 'lockport')!;
    expect(within(dialog).getByText(lockport.note)).toBeInTheDocument();
  });

  test('each option shows its direct effect when compared', async () => {
    render(<Console />);
    await openRow('Matching mode');
    const opt = model.variables.find((v) => v.id === 'matching')!.options.find((o) => o.id === 'one-to-one')!;
    // Every direct effect of the option is on its card, as "<short> <signed>" chips (describeEffects lists the same pairs).
    const card = within(screen.getByRole('radiogroup', { name: 'Matching mode' })).getByRole('radio', { name: /1:1 at gate/ });
    for (const pair of describeEffects(opt.effects).split(', ')) expect(card).toHaveTextContent(pair);
  });

  test('a case loaded from the setup select explains itself on the page', async () => {
    render(<Console />);
    await userEvent.selectOptions(setup(), 'lockport');
    const lockport = model.presets.find((p) => p.id === 'lockport')!;
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText(new RegExp(lockport.inspiredBy.replace(/[()]/g, '.')))).toBeInTheDocument();
  });

  test('several changes in one drawer visit are all marked (the drawer: below desktop width)', async () => {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} })) as unknown as typeof window.matchMedia;
    render(<Console />);
    wholeDay();
    await openRow('Matching mode');
    await userEvent.click(within(screen.getByRole('radiogroup', { name: 'Matching mode' })).getByRole('radio', { name: '1:N cameras' }));
    await openRow('Human review');
    await userEvent.click(within(screen.getByRole('radiogroup', { name: 'Human review' })).getByRole('radio', { name: 'None' }));
    await userEvent.keyboard('{Escape}');
    // vaul's close animation never ends in jsdom, so the page behind stays aria-hidden: look it up regardless
    const hiddenEntry = (id: string) => screen.getByRole('list', { name: 'The record', hidden: true }).querySelector(`[data-event="${id}"]`);
    // ben-stands needs both 1:N matching and no review: new against the setup before the drawer opened
    expect(hiddenEntry('ben-stands')).toHaveAttribute('data-change', 'new');
    // and a consequence of the first pick alone stays marked, not wiped by the second pick
    expect(hiddenEntry('gate-1toN')).toHaveAttribute('data-change', 'new');
  });

  test('the setup select loads a case and shows your own otherwise', async () => {
    render(<Console />);
    expect(setup()).toHaveValue('own');
    expect(within(setup()).getByRole('option', { name: 'Your own' })).toBeDisabled();
    await userEvent.selectOptions(setup(), 'lockport');
    expect(setup()).toHaveValue('lockport');
    expect(window.location.search).toContain('purpose=watchlist');
    await pick('Retention', 'Delete at once');
    expect(setup()).toHaveValue('own');
  });

  test('choosing in the drawer marks the record', async () => {
    render(<Console />);
    wholeDay();
    await pick('Matching mode', '1:N cameras');
    expect(record().querySelector('[data-change="new"]')).not.toBeNull();
  });

  test('the rules summary names every current choice', () => {
    render(<Console />);
    const summary = screen.getByRole('list', { name: 'Current rules' });
    expect(within(summary).getAllByRole('button')).toHaveLength(7);
    expect(within(summary).getByRole('button', { name: 'Change matching mode, now 1:1 at gate' })).toBeInTheDocument();
  });

  test('every fired rule links to its model anchor', () => {
    render(<Console />);
    const list = screen.getByRole('list', { name: 'What the rules did' });
    const items = within(list).getAllByRole('listitem');
    expect(items.length).toBeGreaterThan(0);
    for (const li of items) {
      const link = within(li).getByRole('link');
      expect(link.getAttribute('href')).toMatch(/\/model\/#[A-Za-z0-9-]+$/);
    }
  });

  test('each legal note links to its note on the model page', async () => {
    render(<Console />);
    await userEvent.selectOptions(setup(), 'lockport');
    const notes = screen.getByRole('list', { name: 'Legal and policy notes' });
    const items = within(notes).getAllByRole('listitem');
    expect(items.length).toBeGreaterThan(0);
    for (const li of items) expect(within(li).getByRole('link').getAttribute('href')).toMatch(/\/model\/#note-[a-z0-9-]+$/i);
  });

  test('the map controls are one labelled toolbar', async () => {
    render(<Console />);
    const bar = screen.getByRole('toolbar', { name: 'Map' });
    for (const name of [/^Zoom in$/, /^Zoom out$/, /^Rotate/, /^Follow events$/, /^Reset view$/]) expect(within(bar).getByRole('button', { name })).toBeInTheDocument();
    // arrow keys move between the toolbar's buttons
    within(bar).getByRole('button', { name: /^Zoom in$/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(within(bar).getByRole('button', { name: /^Zoom out$/ })).toHaveFocus();
  });

  test('without the site menu, the console bar links back to the site', () => {
    render(<Console />);
    const back = screen.getByRole('link', { name: /back to faces on campus/i });
    expect(back.getAttribute('href')).toMatch(/\/$/);
  });

  test('place labels on the campus are sentence case', () => {
    render(<Console />);
    const labels = [...screen.getByRole('img', { name: /cameras active/ }).querySelectorAll('text')];
    expect(labels.length).toBeGreaterThan(5);
    for (const t of labels) {
      expect(t.getAttribute('class') ?? '').not.toMatch(/uppercase/);
      const words = (t.textContent ?? '').replace(/\b(IS|ID)\b/g, '');
      expect(words, t.textContent ?? '').not.toMatch(/^[^a-z]*[A-Z]{3,}[^a-z]*$/);
    }
  });

  test('a plain mouse wheel over the map scrolls the page', () => {
    render(<Console />);
    const map = screen.getByRole('img', { name: /cameras active/ });
    expect(fireEvent.wheel(map, { deltaY: 100 })).toBe(true);
    expect(fireEvent.wheel(map, { deltaY: 100, ctrlKey: true })).toBe(false);
  });
});
