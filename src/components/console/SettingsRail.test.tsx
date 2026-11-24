// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { model } from '@/model/model';
import { SettingsRail } from './SettingsRail';

afterEach(cleanup);
const base = { config: model.defaults, onChange: () => {}, onPreset: () => {} };
const headers = () => screen.getAllByRole('button').filter((b) => b.hasAttribute('aria-expanded') && b.getAttribute('aria-controls')?.startsWith('set-'));

describe('SettingsRail', () => {
  test('closed rows show no effect chips', () => {
    render(<SettingsRail {...base} openId={null} onOpenIdChange={() => {}} />);
    expect(headers()).toHaveLength(7);
    for (const h of headers()) expect(h.textContent).not.toMatch(/[+−]\d+/);
  });

  test('the open row is the one passed in', () => {
    render(<SettingsRail {...base} openId="matching" onOpenIdChange={() => {}} />);
    expect(screen.getByRole('radiogroup', { name: 'Matching mode' })).toBeInTheDocument();
    expect(screen.getAllByRole('radiogroup')).toHaveLength(1);
  });

  test('clicking a header asks to open it, and the open one asks to close', async () => {
    const onOpenIdChange = vi.fn();
    const { rerender } = render(<SettingsRail {...base} openId={null} onOpenIdChange={onOpenIdChange} />);
    await userEvent.click(document.getElementById('row-matching')!);
    expect(onOpenIdChange).toHaveBeenLastCalledWith('matching');
    rerender(<SettingsRail {...base} openId="matching" onOpenIdChange={onOpenIdChange} />);
    await userEvent.click(document.getElementById('row-matching')!);
    expect(onOpenIdChange).toHaveBeenLastCalledWith(null);
  });

  test('no group label is set in uppercase', () => {
    render(<SettingsRail {...base} openId={null} onOpenIdChange={() => {}} />);
    for (const h of screen.getAllByRole('heading', { level: 3 })) expect(h.className).not.toMatch(/uppercase/);
  });
});
