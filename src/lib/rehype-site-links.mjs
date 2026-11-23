// Lets the group write site links in Markdown without knowing the GitHub Pages base path:
//   [the simulator](/simulator/)   ->  /ducks-campus-surveillance/simulator/
//   [NIST, 2019](ref:nist8280)     ->  /ducks-campus-surveillance/references/#nist8280
export function rehypeSiteLinks({ base }) {
  const prefix = base.replace(/\/$/, '');
  const fix = (href) => {
    if (typeof href !== 'string') return href;
    if (href.startsWith('ref:')) return `${prefix}/references/#${href.slice(4)}`;
    if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith(`${prefix}/`)) return `${prefix}${href}`;
    return href;
  };
  const walk = (node) => {
    if (node.type === 'element' && node.tagName === 'a' && node.properties) node.properties.href = fix(node.properties.href);
    if (node.children) node.children.forEach(walk);
  };
  return (tree) => walk(tree);
}
