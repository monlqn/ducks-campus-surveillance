// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { model } from '@/model/model';
import { simulateDay } from '@/model/day';
import { CameraFeed } from './CameraFeed';

afterEach(cleanup);

const lockport = model.presets.find((p) => p.id === 'lockport')!.config;
const ben = simulateDay(lockport).find((e) => e.id === 'ben-stands')!;

describe('CameraFeed', () => {
  test('names the camera, the place, the person and what the system decided', () => {
    render(<CameraFeed event={ben} number={7} reader={false} />);
    const feed = screen.getByRole('img', { name: /camera 7 at gate 2/i });
    expect(feed.getAttribute('aria-label')).toMatch(/Ben T\./);
    expect(feed.getAttribute('aria-label')).toMatch(/false match/i);
    expect(feed.textContent).toMatch(/CAM 07/);
  });

  test('a masked person is drawn masked', () => {
    const { container } = render(<CameraFeed event={ben} number={7} reader={false} />);
    expect(container.querySelector('[data-part="mask"]')).not.toBeNull();
  });

  test('a card reader is not a camera: nothing about the face is stored', () => {
    render(<CameraFeed event={ben} number={1} reader />);
    const feed = screen.getByRole('img', { name: /card reader/i });
    expect(feed.textContent).toMatch(/nothing stored/i);
  });
});

describe('CameraFeed tag for the student who entered at 07:15', () => {
  const you = simulateDay(model.presets.find((p) => p.id === 'operator-shift')!.config).find((e) => e.alert?.id === 'you')!;
  const unnamed = { ...you, who: you.who.map((p) => ({ ...p, name: 'The student who entered at 07:15' })) };
  test('the tag is short enough for the feed, on the flat frame and the live view', () => {
    for (const live of [undefined, <div key="l" />]) {
      const { unmount } = render(<CameraFeed event={unnamed} number={1} reader={false} tag="FLAGGED" live={live} />);
      const feed = screen.getByRole('img', { name: /camera 1 at main gate/i });
      expect(feed.textContent).toMatch(/Entered 07:15 · FLAGGED/);
      expect(feed.textContent).not.toMatch(/The student who entered/);
      unmount();
    }
  });
});
