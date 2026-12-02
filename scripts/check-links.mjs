// Checks that every reference URL still answers. Run: npm run check-links   (needs internet; Node 22+)
// Some government sites refuse automated requests (HTTP 403) but open fine in a browser: those are listed
// separately so a person can open them by hand. Exit code 1 only for links that are clearly gone.
import { references } from '../js/references.js';

const TIMEOUT = 20000;
const BLOCKS_ROBOTS = [401, 403, 405, 406, 429, 999];

async function check(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT),
        headers: { 'user-agent': 'faces-on-campus-link-check/1.0 (student project)' },
      });
      if (res.ok || method === 'GET') return { status: res.status, final: res.url };
    } catch (err) {
      if (method === 'GET') return { status: 0, error: err.cause?.code ?? err.name };
    }
  }
}

const entries = Object.entries(references);
const results = await Promise.all(entries.map(async ([key, r]) => ({ key, url: r.url, ...(await check(r.url)) })));
const ok = results.filter((r) => r.status >= 200 && r.status < 400);
const blocked = results.filter((r) => BLOCKS_ROBOTS.includes(r.status));
const broken = results.filter((r) => !ok.includes(r) && !blocked.includes(r));

console.log(`Checked ${results.length} reference links: ${ok.length} OK, ${blocked.length} refused automated access, ${broken.length} failed.\n`);
for (const r of blocked) console.log(`OPEN BY HAND  ${r.status}  ${r.key}  ${r.url}`);
for (const r of broken) console.log(`FAILED        ${r.status || r.error}  ${r.key}  ${r.url}`);
process.exitCode = broken.length ? 1 : 0;
