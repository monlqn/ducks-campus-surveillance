// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Boundary } from './Boundary';

afterEach(cleanup);

describe('Boundary', () => {
  test('a 3D view that fails to load or render falls back instead of blanking the page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Boom = () => { throw new Error('WebGL context lost'); };
    render(<Boundary fallback={<p>flat map</p>}><Boom /></Boundary>);
    expect(screen.getByText('flat map')).toBeInTheDocument();
  });
});
