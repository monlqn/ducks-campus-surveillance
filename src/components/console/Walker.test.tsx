// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { Walker, legSwing } from './Walker';

afterEach(cleanup);

const draw = (props: Partial<Parameters<typeof Walker>[0]> = {}) =>
  render(<svg><Walker x={0} y={0} step={0} facing={1} look={0} {...props} /></svg>).container;

describe('Walker', () => {
  test('a student is a figure, not a dot: head, body, two legs and a bag', () => {
    const c = draw();
    expect(c.querySelector('[data-part="head"]')).not.toBeNull();
    expect(c.querySelector('[data-part="body"]')).not.toBeNull();
    expect(c.querySelectorAll('[data-part="leg"]')).toHaveLength(2);
    expect(c.querySelector('[data-part="bag"]')).not.toBeNull();
  });

  test('legs swing with the distance walked, opposite each other', () => {
    expect(legSwing(0)).toBeCloseTo(0);
    expect(legSwing(0.25)).toBeGreaterThan(10);
    expect(legSwing(0.75)).toBeLessThan(-10);
    const legs = [...draw({ step: 0.25 }).querySelectorAll('[data-part="leg"]')].map((l) => l.getAttribute('transform'));
    expect(legs[0]).not.toEqual(legs[1]);
  });

  test('the figure faces the way it walks', () => {
    expect(draw({ facing: 1 }).querySelector('[data-part="figure"]')?.getAttribute('transform')).toMatch(/scale\(1 1\)|scale\(1\)/);
    expect(draw({ facing: -1 }).querySelector('[data-part="figure"]')?.getAttribute('transform')).toMatch(/scale\(-1/);
  });

  test('looks vary: shirt and skin come from small fixed sets', () => {
    const shirts = new Set([0, 1, 2, 3, 4, 5, 6, 7].map((look) => draw({ look }).querySelector('[data-part="body"]')?.getAttribute('class')));
    expect(shirts.size).toBeGreaterThan(2);
  });
});
