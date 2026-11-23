// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { Simulator } from './Simulator';

beforeEach(() => {
  window.history.replaceState(null, '', '/ducks-campus-surveillance/simulator/');
});
afterEach(cleanup);

const meter = (name: string) => screen.getByRole('meter', { name });
const radio = (group: string, option: string) =>
  within(screen.getByRole('radiogroup', { name: group })).getByRole('radio', { name: new RegExp(option) });

describe('Simulator', () => {
  test('each variable renders as a radiogroup with an accessible name', () => {
    render(<Simulator />);
    const groups = screen.getAllByRole('radiogroup');
    expect(groups).toHaveLength(7);
    expect(screen.getByRole('radiogroup', { name: 'Purpose' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Matching mode' })).toBeInTheDocument();
  });

  test('changing an option updates the privacy meter', async () => {
    render(<Simulator />);
    expect(meter('Privacy and Digital Rights')).toHaveAttribute('aria-valuenow', '75');
    await userEvent.click(radio('Matching mode', '1:N identification'));
    expect(meter('Privacy and Digital Rights')).toHaveAttribute('aria-valuenow', '45');
  });

  test("meter exposes 'beyond scale' text when the raw score is below zero", async () => {
    render(<Simulator />);
    await userEvent.click(screen.getByRole('button', { name: /Security-max/ }));
    const privacy = meter('Privacy and Digital Rights');
    expect(privacy).toHaveAttribute('aria-valuenow', '0');
    expect(privacy).toHaveAttribute('aria-valuetext', expect.stringMatching(/beyond the scale.*-20/));
    expect(screen.getAllByText(/beyond the scale/i).length).toBeGreaterThan(0);
  });

  test('fired rules list includes the crowd-scanning interaction for 1:N with no review', async () => {
    render(<Simulator />);
    await userEvent.click(radio('Matching mode', '1:N identification'));
    await userEvent.click(radio('Human review', 'None'));
    const rules = screen.getByRole('list', { name: 'What the rules did' });
    expect(within(rules).getByText('Crowd scanning makes human review matter more')).toBeInTheDocument();
  });

  test('applying a preset sets every radio', async () => {
    render(<Simulator />);
    await userEvent.click(screen.getByRole('button', { name: /Lockport-style/ }));
    expect(radio('Purpose', 'security watchlist')).toBeChecked();
    expect(radio('Matching mode', '1:N identification')).toBeChecked();
    expect(radio('Participation', 'Mandatory')).toBeChecked();
    expect(radio('Human review', 'None')).toBeChecked();
    expect(radio('Processing and storage', 'Cloud vendor')).toBeChecked();
    expect(radio('Retention', 'One semester')).toBeChecked();
    expect(radio('Governance', 'Vendor black box')).toBeChecked();
    expect(screen.getByRole('button', { name: /Lockport-style/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('pinning then changing shows the difference from the pinned setup', async () => {
    render(<Simulator />);
    await userEvent.click(screen.getByRole('button', { name: /Pin this setup/ }));
    await userEvent.click(radio('Matching mode', '1:N identification'));
    expect(meter('Privacy and Digital Rights')).toHaveAttribute('aria-valuetext', expect.stringMatching(/30 lower than pinned/));
  });

  test('the URL reflects the selection and the pinned comparison', async () => {
    render(<Simulator />);
    await userEvent.click(radio('Matching mode', '1:N identification'));
    expect(window.location.search).toContain('matching=one-to-many');
    await userEvent.click(screen.getByRole('button', { name: /Pin this setup/ }));
    expect(window.location.search).toContain('cmp=');
  });

  test('a shared link restores its decisions on load', () => {
    window.history.replaceState(null, '', '/ducks-campus-surveillance/simulator/?retention=indefinite&purpose=bogus');
    render(<Simulator />);
    expect(radio('Retention', 'Indefinitely')).toBeChecked();
    expect(radio('Purpose', 'Attendance only')).toBeChecked();
  });
});
