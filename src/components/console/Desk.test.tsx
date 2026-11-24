// @vitest-environment jsdom
// The operator's desk: first visit, alerts that stop the shift, calls, locked out, restarts, shared links.
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { callsNeeded, simulateDay } from '@/model/day';
import { applyDecisions, evaluate } from '@/model/engine';
import { model } from '@/model/model';
import { configToSearch } from '@/model/url';
import { Console } from './Console';

const wide = (reduce = false) => {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: (reduce && q.includes('reduce')) || q.includes('min-width: 1024px'), media: q, addEventListener: () => {}, removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
};
const visit = (search = '') => window.history.replaceState(null, '', `/ducks-campus-surveillance/simulator/${search}`);

/** Runs animation frames until the shift stops at an alert (or n frames pass). */
const runFrames = async (n = 60) => {
  for (let i = 0; i < n; i++) {
    await act(async () => { vi.advanceTimersByTime(1000); });
    if (screen.queryByRole('group', { name: 'Your call' })) return;
  }
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] });
  wide();
  visit();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('the operator desk', () => {
  test('a rule change does not spoil the alert about You through a struck-out "gone" row', async () => {
    vi.useRealTimers();
    visit('?purpose=watchlist&matching=one-to-many&participation=consent&review=all-appeal&processing=campus&retention=semester&governance=pia');
    render(<Console />);
    const rules = screen.getByRole('complementary', { name: 'Rules' });
    const header = within(rules).getAllByRole('button').find((b) => (b.textContent ?? '').startsWith('Human review'))!;
    await userEvent.click(header);
    await userEvent.click(within(screen.getByRole('radiogroup', { name: 'Human review' })).getByRole('radio', { name: /spot/i }));
    expect(document.body.textContent).not.toMatch(/You walk through the Main gate|matches you to someone else/);
  });

  test('without WebGL the desk keeps the flat map', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(<Console />);
    expect(screen.getByRole('img', { name: /cameras active/ }).tagName.toLowerCase()).toBe('svg');
  });

  test('before the shift starts, the alert about You is not shown as actioned automatically', () => {
    render(<Console />);
    expect(document.body.textContent).not.toMatch(/AUTOMATIC/);
  });

  test('without WebGL a first visit opens at the desk on the Operator shift, at 07:15, ready to start', () => {
    render(<Console />);
    expect(screen.getByRole('combobox', { name: 'Setup' })).toHaveValue('operator-shift');
    expect(screen.getByRole('button', { name: /start shift/i })).toBeInTheDocument();
    expect(screen.getByText(/Monday 07:15/)).toBeInTheDocument();
    // what happened before 07:15 (while You would have walked in) is already on the record
    expect(within(screen.getByRole('list', { name: 'The record' })).getByText(/Ana R\./)).toBeInTheDocument();
  });

  test('the rules are a panel on the desk, not a drawer', () => {
    render(<Console />);
    const rules = screen.getByRole('complementary', { name: 'Rules' });
    expect(within(rules).getAllByRole('button').filter((b) => b.getAttribute('aria-controls')?.startsWith('set-'))).toHaveLength(7);
  });

  test('the shift stops at an alert; a call resumes it and is marked in the record', async () => {
    render(<Console />);
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    await runFrames();
    const call = screen.getByRole('group', { name: 'Your call' });
    expect(within(call).getByRole('button', { name: 'Dismiss' })).toBeEnabled();
    fireEvent.click(within(call).getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('group', { name: 'Your call' })).toBeNull();
    expect(screen.getByText(/your call: dismiss/i)).toBeInTheDocument();
  });

  test('while an alert waits, the rules cannot change, and nothing tells whether it is right', async () => {
    render(<Console />);
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    await runFrames();
    expect(screen.getByRole('combobox', { name: 'Setup' })).toBeDisabled();
    expect(screen.getByText(/decide the alert first/i)).toBeInTheDocument();
    const page = document.body.textContent ?? '';
    expect(page).not.toMatch(/false alarm|FALSE MATCH|MARKED ABSENT|MISIDENTIFIED|WATCHLIST ALERT/);
  });

  test('a call does not reveal the truth either: the record shows your call, not its outcome, until the verdict', () => {
    wide(true); // step mode
    render(<Console />);
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Your call' })).getByRole('button', { name: 'Confirm' }));
    const page = document.body.textContent ?? '';
    expect(page).toMatch(/YOUR CALL/);
    expect(page).not.toMatch(/FALSE MATCH|as someone else|CLEARED|clears him|false alarm|MARKED ABSENT|MISIDENTIFIED/);
  });

  test('alerts the system actions on its own (spot checks) stay neutral until the verdict', () => {
    wide(true); // step mode: You (07:15) and Ben (07:30) are yours, Carla (08:05) automatic, Paolo (08:10) yours
    visit('?purpose=watchlist&matching=one-to-many&participation=consent&review=spot&processing=campus&retention=semester&governance=pia');
    render(<Console />);
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    for (let i = 0; i < 2; i++) fireEvent.click(within(screen.getByRole('group', { name: 'Your call' })).getByRole('button', { name: 'Dismiss' }));
    expect(screen.getByRole('group', { name: 'Your call' })).toBeInTheDocument();
    const page = document.body.textContent ?? '';
    expect(page).toMatch(/AUTOMATIC/);
    expect(page).not.toMatch(/is in class, but|false alarm|FALSE MATCH|MARKED ABSENT|STOPPED/);
  });

  test('two calls show as pending; the scores do not move before the verdict', async () => {
    render(<Console />);
    const before = screen.getByRole('meter', { name: model.indicators[0].name }).getAttribute('aria-valuenow');
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    for (const choice of ['Confirm', 'Confirm']) {
      await runFrames();
      fireEvent.click(within(screen.getByRole('group', { name: 'Your call' })).getByRole('button', { name: choice }));
    }
    expect(screen.getByText(/2 calls pending/i)).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: model.indicators[0].name }).getAttribute('aria-valuenow')).toBe(before);
  });

  test('changing a rule mid-shift restarts the shift and says so', async () => {
    vi.useRealTimers();
    render(<Console />);
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    fireEvent.click(screen.getByRole('button', { name: /pause/i }));
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Setup' }), 'lockport');
    expect(screen.getByRole('button', { name: /start shift/i })).toBeInTheDocument();
    expect(screen.getByText(/rules changed: the shift starts again at 07:15/i)).toBeInTheDocument();
  });

  test('locked out (review None): the alert shows with its calls disabled and the reason, and the shift does not stop', async () => {
    visit('?purpose=watchlist&matching=one-to-many&review=none');
    render(<Console />);
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    await runFrames(60);
    const call = screen.getByRole('group', { name: 'Your call' });
    for (const name of ['Confirm', 'Send for review', 'Dismiss']) expect(within(call).getByRole('button', { name })).toBeDisabled();
    expect(screen.getByText(/actioned automatically: no human review/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /waiting for your call/i })).toBeNull();
  });

  test('at the end of the shift the verdict reveals the truth and the audit adds your calls', () => {
    wide(true); // step mode: the shift jumps from alert to alert
    render(<Console />);
    const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
    const day = simulateDay(shift);
    const needed = callsNeeded(day, shift);
    fireEvent.click(screen.getByRole('button', { name: /start shift/i }));
    for (const _ of needed) fireEvent.click(within(screen.getByRole('group', { name: 'Your call' })).getByRole('button', { name: 'Confirm' }));
    expect(screen.getByRole('heading', { name: /you made \d+ calls/i })).toBeInTheDocument();
    const after = applyDecisions(evaluate(model, shift), needed.map((id) => ({ choice: 'confirm' as const, truth: day.find((e) => e.id === id)!.alert!.truth })), model);
    expect(screen.getByRole('meter', { name: model.indicators[0].name })).toHaveAttribute('aria-valuenow', String(after.scores.EQ));
    // the phone's sticky score strip shows the same numbers
    const strip = document.querySelector('.sticky[aria-hidden="true"]')!;
    expect(strip.querySelector('span > span')!.textContent).toBe(String(after.scores.EQ));
    const did = screen.getByRole('list', { name: 'What the rules did' });
    const calls = within(did).getAllByRole('link').map((l) => l.getAttribute('href') ?? '').filter((h) => h.includes('#decision-'));
    expect(calls.some((h) => h.endsWith('#decision-confirm-false'))).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /play the shift again/i }));
    expect(screen.queryByRole('heading', { name: /you made/i })).toBeNull();
    expect(screen.getByRole('meter', { name: model.indicators[0].name })).toHaveAttribute('aria-valuenow', String(evaluate(model, shift).scores.EQ));
  });

  test('every case link opens that case (rules left out of a link mean the defaults, not the shift)', () => {
    for (const p of model.presets.filter((x) => x.id !== 'operator-shift')) {
      visit(configToSearch(p.config, model));
      render(<Console />);
      expect(screen.getByRole('combobox', { name: 'Setup' }), p.id).toHaveValue(p.id);
      cleanup();
    }
  });

  test('the address bar carries all seven rules, so a reload or a copied link reopens the same setup', () => {
    visit(configToSearch(model.defaults, model) || '?purpose=attendance');
    render(<Console />);
    const q = new URLSearchParams(window.location.search);
    for (const v of model.variables) expect(q.get(v.id), v.id).toBe(model.defaults[v.id]);
  });

  test('a shared link with rules only shows exactly the rule scores', () => {
    const config = { ...model.defaults, purpose: 'watchlist', matching: 'one-to-many', review: 'all-appeal' };
    visit('?purpose=watchlist&matching=one-to-many&review=all-appeal');
    render(<Console />);
    const r = evaluate(model, config);
    for (const i of model.indicators) expect(screen.getByRole('meter', { name: i.name })).toHaveAttribute('aria-valuenow', String(r.scores[i.key]));
  });
});

describe('two seats (with WebGL; the 3D world stubbed)', () => {
  test('a first visit starts on foot; skipping takes the desk, where the alert about You waits first', async () => {
    vi.resetModules();
    vi.doMock('@/components/world/webgl', () => ({ hasWebGL: () => true, tier: () => 'low' }));
    vi.doMock('@/components/world/World', () => ({ default: () => <div role="img" aria-label="3D campus stub, 0 cameras active" /> }));
    const { Console: Fresh } = await import('./Console');
    wide(true); // step mode, so the shift jumps straight to the first alert
    render(<Fresh />);
    expect(screen.getByText('Monday. You have IS 201 at 08:00.')).toBeInTheDocument();
    // on foot, the address bar stays bare, so a reload starts the walk again
    expect(window.location.search).toBe('');
    fireEvent.click(screen.getByRole('button', { name: /skip to the desk/i }));
    expect(screen.getByRole('heading', { name: /is this the student who entered at 07:15\?/i })).toBeInTheDocument();
    // nothing before the verdict says the flagged student was You
    const page = document.body.textContent ?? '';
    expect(page).not.toMatch(/You is |You · |You ALERT/);
    expect(page).toMatch(/The student who entered at 07:15/);
    vi.doUnmock('@/components/world/webgl');
    vi.doUnmock('@/components/world/World');
  });

  test('a link that carries rules opens at the desk, with a way to walk the campus', async () => {
    vi.resetModules();
    vi.doMock('@/components/world/webgl', () => ({ hasWebGL: () => true, tier: () => 'low' }));
    vi.doMock('@/components/world/World', () => ({ default: () => <div role="img" aria-label="3D campus stub, 0 cameras active" /> }));
    const { Console: Fresh } = await import('./Console');
    visit('?purpose=watchlist&matching=one-to-many&review=all-appeal');
    render(<Fresh />);
    expect(screen.queryByText('Monday. You have IS 201 at 08:00.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /walk the campus/i }));
    expect(screen.getByText('Monday. You have IS 201 at 08:00.')).toBeInTheDocument();
    vi.doUnmock('@/components/world/webgl');
    vi.doUnmock('@/components/world/World');
  });

  test('at the desk, the alert shows the live view from that camera in the 3D campus', async () => {
    vi.useRealTimers(); // the live view is loaded lazily: waiting for it needs real timers
    vi.resetModules();
    vi.doMock('@/components/world/webgl', () => ({ hasWebGL: () => true, tier: () => 'low' }));
    vi.doMock('@/components/world/World', () => ({ default: () => <div role="img" aria-label="3D campus stub, 0 cameras active" /> }));
    vi.doMock('@/components/world/LiveFeed', () => ({ default: ({ place }: { place: string }) => <div data-testid="live-feed">live view of {place}</div> }));
    const { Console: Fresh } = await import('./Console');
    wide(true);
    render(<Fresh />);
    fireEvent.click(screen.getByRole('button', { name: /skip to the desk/i }));
    expect(await screen.findByTestId('live-feed')).toHaveTextContent('live view of Main gate');
    vi.doUnmock('@/components/world/webgl');
    vi.doUnmock('@/components/world/World');
    vi.doUnmock('@/components/world/LiveFeed');
  });

  test('on foot, the desk underneath is inert and the page does not scroll', async () => {
    vi.resetModules();
    vi.doMock('@/components/world/webgl', () => ({ hasWebGL: () => true, tier: () => 'low' }));
    vi.doMock('@/components/world/World', () => ({ default: () => <div role="img" aria-label="3D campus stub, 0 cameras active" /> }));
    const { Console: Fresh } = await import('./Console');
    render(<Fresh />);
    expect(screen.getByRole('combobox', { name: 'Setup', hidden: true }).closest('[inert]')).not.toBeNull();
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('button', { name: /skip to the desk/i }).closest('[inert]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /skip to the desk/i }));
    expect(screen.getByRole('combobox', { name: 'Setup' }).closest('[inert]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    vi.doUnmock('@/components/world/webgl');
    vi.doUnmock('@/components/world/World');
  });
});


describe('two seats: the walk and the switch (the 3D world stubbed)', () => {
  const withWorld = async (World: (p: Record<string, unknown>) => React.ReactNode) => {
    vi.resetModules();
    vi.doMock('@/components/world/webgl', () => ({ hasWebGL: () => true, tier: () => 'low' }));
    vi.doMock('@/components/world/World', () => ({ default: World }));
    vi.doMock('@/components/world/LiveFeed', () => ({ default: () => null }));
    return (await import('./Console')).Console;
  };
  afterEach(() => {
    vi.doUnmock('@/components/world/webgl');
    vi.doUnmock('@/components/world/World');
    vi.doUnmock('@/components/world/LiveFeed');
  });

  test('while the campus loads on foot, the page says so', async () => {
    const Fresh = await withWorld(() => {
      throw new Promise(() => {});
    });
    render(<Fresh />);
    expect(screen.getByText(/loading the campus/i)).toBeInTheDocument();
  });

  test('a camera that catches You puts its tag over You in the world; the page only announces it', async () => {
    vi.useRealTimers(); // the stubbed world loads lazily
    const Fresh = await withWorld((p) => {
      const you = p.you as { onCaught?: (n: number) => void } | undefined;
      return (
        <div role="img" aria-label="stub" data-tag={(p.tag as string) ?? ''}>
          {you && <button type="button" onClick={() => you.onCaught?.(3)}>catch</button>}
        </div>
      );
    });
    render(<Fresh />);
    fireEvent.click(await screen.findByRole('button', { name: 'catch' }));
    expect(screen.getByRole('img', { name: 'stub' })).toHaveAttribute('data-tag', 'Identified · 0.88');
    expect(screen.getByText('Identified · 0.88').closest('.sr-only')).not.toBeNull();
  });

  test('the desk opens where You stood, so the view moves from your walk to the desk', async () => {
    vi.useRealTimers();
    const Fresh = await withWorld((p) => {
      const pos = p.youPos as { current: [number, number] } | undefined;
      return (
        <div role="img" aria-label={p.view === 'follow' ? 'walk stub' : 'desk stub'} data-start={JSON.stringify(p.start ?? null)}>
          {p.view === 'follow' && <button type="button" onClick={() => { if (pos) pos.current = [30, 10]; }}>stand</button>}
        </div>
      );
    });
    render(<Fresh />);
    fireEvent.click(await screen.findByRole('button', { name: 'stand' }));
    fireEvent.click(screen.getByRole('button', { name: /skip to the desk/i }));
    expect(await screen.findByRole('img', { name: 'desk stub' })).toHaveAttribute('data-start', '[30,10]');
  });

  test('walking again from a link keeps its rules in the address bar, marked on foot, so a reload walks again', async () => {
    const Fresh = await withWorld(() => <div role="img" aria-label="stub" />);
    visit('?purpose=watchlist&matching=one-to-many&review=spot');
    const { unmount } = render(<Fresh />);
    fireEvent.click(screen.getByRole('button', { name: /walk the campus/i }));
    expect(window.location.search).toMatch(/seat=walk/);
    expect(window.location.search).toMatch(/review=spot/);
    unmount();
    render(<Fresh />);
    expect(screen.getByText('Monday. You have IS 201 at 08:00.')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Setup', hidden: true })).not.toHaveValue('operator-shift');
  });

  test('a first visit on foot keeps a bare address bar', async () => {
    const Fresh = await withWorld(() => <div role="img" aria-label="stub" />);
    render(<Fresh />);
    expect(window.location.search).toBe('');
  });

  test('your call on the student who entered at 07:15 reads as a sentence in the record', async () => {
    const Fresh = await withWorld(() => <div role="img" aria-label="stub" />);
    wide(true);
    render(<Fresh />);
    fireEvent.click(screen.getByRole('button', { name: /skip to the desk/i }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Your call' })).getByRole('button', { name: 'Dismiss' }));
    expect(document.body.textContent).toMatch(/the alert on the student who entered at 07:15/);
    expect(document.body.textContent).not.toMatch(/on The student/);
  });
});
