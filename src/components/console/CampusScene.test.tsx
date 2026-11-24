// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { model } from '@/model/model';
import { CampusScene } from './CampusScene';

afterEach(cleanup);

describe('CampusScene camera', () => {
  // A CSS transform on the map's group restyles every element under it: with a heavy extension stylesheet that cost
  // ~290ms per frame in a real browser, against ~0.3ms for the SVG attribute.
  test('the camera moves through the SVG transform attribute, never a CSS transform', () => {
    const { container } = render(<CampusScene config={model.defaults} follow={false} walk={0} />);
    const cam = container.querySelector('[data-part="camera"]') as SVGGElement;
    expect(cam).not.toBeNull();
    expect(cam.getAttribute('transform')).toMatch(/^translate\(-?[\d.]+ -?[\d.]+\) scale\([\d.]+\)$/);
    expect(cam.style.transform).toBe('');
    expect(cam.style.transition).toBe('');
  });
});
