// Renders a page the way a browser does once js/shell.js has run: <site-header> and <site-footer> filled with
// the one shared header and footer. Tests that read the header or footer read this, not the raw file.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = {};
vm.runInNewContext(readFileSync(new URL('../js/shell.js', import.meta.url), 'utf8'), Object.assign(context, { globalThis: context }));
export const shell = context.SiteShell;

export function render(html) {
  return html
    .replace(/<site-header([^>]*)><\/site-header>/, (_, attrs) =>
      shell.header({
        page: /page="([^"]+)"/.exec(attrs)?.[1],
        banner: /\sbanner\b/.test(attrs),
        film: /\sfilm\b/.test(attrs),
      }),
    )
    .replace(/<site-footer( note)?><\/site-footer>/, (_, note) => shell.footer({ note: !!note }));
}
