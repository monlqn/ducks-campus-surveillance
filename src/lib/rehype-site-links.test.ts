import { describe, expect, test } from 'vitest';
import { rehypeSiteLinks } from './rehype-site-links.mjs';

const link = (href: string) => ({ type: 'element', tagName: 'a', properties: { href }, children: [] });
const run = (...hrefs: string[]) => {
  const tree = { type: 'root', children: [{ type: 'element', tagName: 'p', properties: {}, children: hrefs.map(link) }] };
  rehypeSiteLinks({ base: '/ducks-campus-surveillance' })(tree);
  return tree.children[0].children.map((a) => a.properties.href);
};

describe('rehypeSiteLinks', () => {
  test('prefixes site-absolute links with the base path', () => {
    expect(run('/simulator/')).toEqual(['/ducks-campus-surveillance/simulator/']);
    expect(run('/model/#I1')).toEqual(['/ducks-campus-surveillance/model/#I1']);
  });

  test('turns ref:key into a link to that reference', () => {
    expect(run('ref:nist8280')).toEqual(['/ducks-campus-surveillance/references/#nist8280']);
  });

  test('leaves external links, in-page anchors, and already-prefixed links alone', () => {
    expect(run('https://example.org/a', '#stakeholders', '/ducks-campus-surveillance/ethics/')).toEqual([
      'https://example.org/a',
      '#stakeholders',
      '/ducks-campus-surveillance/ethics/',
    ]);
  });
});
