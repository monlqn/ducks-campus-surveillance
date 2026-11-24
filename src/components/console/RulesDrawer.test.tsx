// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { model } from '@/model/model';
import type { Config, VariableId } from '@/model/types';
import { RulesDrawer } from './RulesDrawer';
import { RulesSummary } from './RulesSummary';

const setWide = (wide: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: wide && q.includes('min-width: 1024px'), media: q, addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  })) as unknown as typeof window.matchMedia;
};
beforeEach(() => setWide(true));
afterEach(cleanup);

/** The console's wiring in miniature: a summary, a "Change the rules" button and the drawer. */
function Harness() {
  const [config, setConfig] = useState<Config>(model.defaults);
  const [open, setOpen] = useState(false);
  const [openId, setOpenId] = useState<VariableId | null>(null);
  const [back, setBack] = useState<HTMLElement | null>(null);
  const change = useRef<HTMLButtonElement>(null);
  return (
    <>
      <RulesSummary config={config} onOpen={(id, trigger) => { setOpenId(id); setBack(trigger); setOpen(true); }} />
      <button ref={change} type="button" onClick={() => { setOpenId(null); setBack(change.current); setOpen(true); }}>Change the rules</button>
      <RulesDrawer open={open} onOpenChange={setOpen} openId={openId} onOpenIdChange={setOpenId} returnFocus={back}
        config={config} onChange={(v, o) => setConfig((c) => ({ ...c, [v]: o }))} onPreset={(p) => setConfig(p.config)} />
    </>
  );
}

describe('RulesSummary', () => {
  test('names every current choice in one line of buttons', () => {
    render(<RulesSummary config={model.defaults} onOpen={() => {}} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(7);
    expect(screen.getByRole('button', { name: 'Change matching mode, now 1:1 at gate' })).toBeInTheDocument();
  });
});

describe('RulesDrawer', () => {
  test('opens as a dialog titled Change the rules', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Change the rules' }));
    expect(screen.getByRole('dialog', { name: 'Change the rules' })).toBeInTheDocument();
  });

  test('summary item opens its row and gets focus back', async () => {
    render(<Harness />);
    const item = screen.getByRole('button', { name: /Change matching mode/ });
    await userEvent.click(item);
    const dialog = screen.getByRole('dialog', { name: 'Change the rules' });
    expect(within(dialog).getByRole('radiogroup', { name: 'Matching mode' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(item).toHaveFocus();
  });

  test('Escape closes and returns focus to Change the rules', async () => {
    render(<Harness />);
    const btn = screen.getByRole('button', { name: 'Change the rules' });
    await userEvent.click(btn);
    await userEvent.keyboard('{Escape}');
    expect(btn).toHaveFocus();
  });

  test('a choice made in the drawer shows in the summary', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /Change matching mode/ }));
    await userEvent.click(within(screen.getByRole('radiogroup', { name: 'Matching mode' })).getByRole('radio', { name: /1:N cameras/ }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Change matching mode, now 1:N cameras' })).toBeInTheDocument();
  });

  test('on a phone it is the bottom sheet with the same rows', async () => {
    setWide(false);
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: /Change matching mode/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Change the rules' });
    expect(dialog).toHaveAttribute('data-vaul-drawer-direction', 'bottom');
    expect(within(dialog).getByRole('radiogroup', { name: 'Matching mode' })).toBeInTheDocument();
  });
});

describe('RulesDrawer on a phone (final review)', () => {
  test('opening from Change the rules moves focus into the sheet', async () => {
    setWide(false);
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Change the rules' }));
    const dialog = await screen.findByRole('dialog', { name: 'Change the rules' });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});

describe('locked while an alert waits', () => {
  test('the drawer shows why and disables every rule; the summary buttons are disabled too', () => {
    render(
      <>
        <RulesSummary config={model.defaults} onOpen={() => {}} disabled="Decide the alert first." />
        <RulesDrawer open onOpenChange={() => {}} openId="matching" onOpenIdChange={() => {}} returnFocus={null}
          config={model.defaults} onChange={() => {}} onPreset={() => {}} disabled="Decide the alert first." />
      </>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Change the rules' });
    expect(within(dialog).getByText('Decide the alert first.')).toBeInTheDocument();
    for (const r of within(dialog).getAllByRole('radio')) expect(r).toBeDisabled();
    // the open dialog hides the page behind it from the accessibility tree
    for (const b of within(screen.getByRole('list', { name: 'Current rules', hidden: true })).getAllByRole('button', { hidden: true })) expect(b).toBeDisabled();
  });
});

