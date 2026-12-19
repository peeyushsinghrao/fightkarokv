// Slow-GPU friendly smoke test: poll state via evaluate, screenshot only when idle.
// env: MOBILE=1 PATCH_ZP=1 WAIT=600 STEPS='[...]'
import { chromium } from 'playwright-core';
const url = process.argv[2] || 'http://localhost:4173/?cine=0', out = process.argv[3] || '../staff/work/s2';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const mobile = process.env.MOBILE === '1';
const ctx = await b.newContext(mobile ? { viewport: { width: 640, height: 300 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36', serviceWorkers: 'block' } : { viewport: { width: 960, height: 540 }, serviceWorkers: 'block' });
await ctx.route('**/assets/main-CCWTWGpF.js', async r => { const res = await r.fetch(); let body = await res.text(); if (process.env.PATCH_ZP === '1') body = body.replace('Zp=12e3', 'Zp=9e8'); await r.fulfill({ response: res, body }); });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message.slice(0, 300))); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource/.test(t)) errs.push('console.error ' + t.slice(0, 300)); if (/\[staff\]|duggu|failed to load/i.test(t)) errs.push('log ' + t.slice(0, 300)); });
p.on('response', r => { if (r.status() >= 400) errs.push(`HTTP ${r.status()} ${r.url().replace('http://localhost:4173', '')}`); });
await p.goto(url, { waitUntil: 'domcontentloaded' });
const t0 = Date.now(), maxS = Number(process.env.WAIT || 600);
let last = '';
while ((Date.now() - t0) / 1000 < maxS) {
  await new Promise(r => setTimeout(r, 8000));
  let st; try { st = await p.evaluate(() => ({ screens: [...document.querySelectorAll('.screen:not(.hidden)')].map(e => e.id), txt: (document.querySelector('#loading')?.innerText || '').replace(/\s+/g, ' ').slice(0, 80) })); } catch (e) { st = { err: e.message.slice(0, 60) }; }
  const line = JSON.stringify(st); if (line !== last) { console.log(Math.round((Date.now() - t0) / 1000) + 's', line); last = line; }
  if (st.screens && st.screens.length && !st.screens.includes('loading')) break;
}
try { await p.screenshot({ path: out + '.png', timeout: 120000 }); console.log('screenshot ok'); } catch (e) { console.log('screenshot failed', e.message.slice(0, 80)); }
const staff = await p.evaluate(() => ({ staffTile: !!document.querySelector('[data-char="duggu_sir"], [data-tile="duggu_sir"]'), staffRow: !!document.querySelector('.cs-row.staff'), tiles: document.querySelectorAll('.cs-tile').length })).catch(() => null);
console.log('staff dom', JSON.stringify(staff));
console.log([...new Set(errs)].slice(0, 30).join('\n'));
await b.close();
