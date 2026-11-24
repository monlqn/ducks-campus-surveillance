// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { WalkHud, tagFor } from './WalkHud';
import { model } from '@/model/model';

afterEach(cleanup);
const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;

describe('WalkHud', () => {
  test('arrival: the morning, and a way to skip to the desk', () => {
    const onSkip = vi.fn();
    render(<WalkHud tag={null} nearOffice={false} onTakeDesk={() => {}} onSkip={onSkip} />);
    expect(screen.getByText('Monday. You have IS 201 at 08:00.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /skip to the desk/i }));
    expect(onSkip).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /take the desk/i })).toBeNull();
  });

  test('at the Security office door: take the desk', () => {
    const onTakeDesk = vi.fn();
    render(<WalkHud tag={null} nearOffice onTakeDesk={onTakeDesk} onSkip={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /take the desk/i }));
    expect(onTakeDesk).toHaveBeenCalled();
  });

  test('the tag never names who You were taken for', () => {
    expect(tagFor(shift)).toBe('Identified · 0.88');
    expect(tagFor({ ...shift, matching: 'one-to-one' })).toBe('Verified · card');
    expect(tagFor({ ...shift, processing: 'on-device' })).toBe('Verified · card');
    render(<WalkHud tag={tagFor(shift)} nearOffice={false} onTakeDesk={() => {}} onSkip={() => {}} />);
    expect(screen.getByRole('status')).toHaveTextContent('Identified · 0.88');
  });
});
