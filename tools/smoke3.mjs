// Full-flow check on a slow software GPU: boot -> legal -> title -> select (staff row) -> TestLab super.
import { chromium } from 'playwright-core';
const out = process.argv[2] || '../staff/work/s3', url = 'http://localhost:4173/?cine=0';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 760, height: 360 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36', serviceWorkers: 'block' });
await ctx.route('**/assets/main-CCWTWGpF.js', async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('Zp=12e3', 'Zp=9e8') }); });
const p = await ctx.newPage(); const log = []; const t0 = Date.now(); const T = () => Math.round((Date.now() - t0) / 1000) + 's';
p.on('pageerror', e => log.push(T() + ' PAGEERROR ' + e.message.slice(0, 400) + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource|AudioContext/.test(t)) log.push(T() + ' console.error ' + t.slice(0, 300)); if (/\[staff\]|failed to load/i.test(t)) log.push(T() + ' log ' + t.slice(0, 300)); });
p.on('response', r => { if (r.status() >= 400 && !/api\/coins|api\/profile/.test(r.url())) log.push(T() + ` HTTP ${r.status()} ${r.url().replace('http://localhost:4173', '')}`); });
const step = async (name, fn, ms = 240000) => { try { await fn(); console.log(T(), 'OK  ', name); return true; } catch (e) { console.log(T(), 'FAIL', name, e.message.split('\n')[0].slice(0, 120)); return false; } };
const shot = async n => { try { await p.screenshot({ path: `${out}_${n}.png`, timeout: 90000 }); console.log(T(), 'shot', n); } catch (e) { console.log(T(), 'shot failed', n); } };
await p.goto(url, { waitUntil: 'domcontentloaded' });
await step('legal visible', () => p.waitForSelector('#legal-ok', { state: 'visible', timeout: 600000 }));
await step('legal click', () => p.click('#legal-ok', { timeout: 120000 }));
// react to whichever screen shows: legal -> title -> select; dismiss the guest-progress modal
{ const t1 = Date.now(); let seen = '';
  while (Date.now() - t1 < 900000) {
    const st = await p.evaluate(() => ({ title: !!document.querySelector('#title:not(.hidden)'), select: !!document.querySelector('#select:not(.hidden)'), guest: [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent) })).catch(() => ({}));
    const k = JSON.stringify(st); if (k !== seen) { console.log(T(), 'state', k); seen = k; }
    if (st.guest) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()); await p.waitForTimeout(2500); continue; }
    if (st.title) { await p.evaluate(() => document.querySelector('#title')?.click()); await p.waitForTimeout(3000); continue; }
    if (st.select) { await p.waitForTimeout(6000); const again = await p.evaluate(() => [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent)).catch(() => false); if (!again) break; }
    await p.waitForTimeout(4000);
  } }
await p.waitForTimeout(3000);
const info = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.cs-row')].map(r => r.className + ':' + r.querySelectorAll('.cs-tile').length), staffTile: !!document.querySelector('[data-char="duggu_sir"]'), portrait: document.querySelector('[data-portrait="duggu_sir"]')?.src?.slice(-40) })).catch(e => ({ err: e.message }));
console.log(T(), 'select info', JSON.stringify(info));
await p.evaluate(() => document.querySelector('.cs-row.staff')?.scrollIntoView({ block: 'center' })).catch(() => {});
await shot('select');
// TestLab super: retry until the lab reports "playing" (the lab aborts if the slow software renderer misses its timing), then capture
const labState = () => p.evaluate(() => ({ txt: document.querySelector('.lab-what small')?.textContent || '', select: !!document.querySelector('#select:not(.hidden)'), guest: [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent) })).catch(() => ({ txt: '?' }));
let playing = false;
for (let attempt = 1; attempt <= 6 && !playing; attempt++) {
  console.log(T(), 'attempt', attempt);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()).catch(() => {});
  if (!(await p.$('[data-super="duggu_sir"]', { }).then(e => e && e.isVisible()).catch(() => false))) await p.click('.lab-toggle', { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(1200);
  await step('click duggu super', () => p.click('[data-super="duggu_sir"]', { timeout: 60000 }));
  for (let i = 0; i < 60 && !playing; i++) { await p.waitForTimeout(3000); const st = await labState(); if (i % 5 === 0) console.log(T(), 'lab', JSON.stringify(st)); if (/playing/.test(st.txt)) playing = true; else if (i > 8 && st.select && !st.txt) break; }
}
if (playing) for (let i = 0; i < Number(process.env.FRAMES || 30); i++) { await shot('super' + String(i).padStart(2, '0')); await p.waitForTimeout(Number(process.env.INTERVAL || 1200)); const st = await labState(); if (/done/.test(st.txt)) { await shot('super_done'); break; } }
else console.log(T(), 'super never reached playing');
console.log('--- log ---'); console.log([...new Set(log)].slice(0, 40).join('\n'));
await b.close();
