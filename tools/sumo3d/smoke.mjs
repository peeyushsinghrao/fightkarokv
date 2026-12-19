// smoke.mjs — boot the real game headlessly (SwiftShader), pick Sumo Sonii, and screenshot him on the
// select screen, in his entrance, throwing punches/kicks, and in his Super. Fails on page errors or 4xx/5xx.
// Usage: node smoke.mjs <outDir> [--mobile] [--opponent=trump] [--port=4178]
// Needs a built overlay (node tools/build-staff.mjs) and CHROME_PATH (or Chrome at the Windows default path).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { parseArgs } from './common.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..');
const args = parseArgs(process.argv.slice(2));
const OUT = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) ?? 'smoke-out');
const MOBILE = !!args.mobile, OPP = args.opponent ?? 'trump', PORT = +(args.port ?? 4178), ID = args.id ?? 'sumo_sonii';
fs.mkdirSync(OUT, { recursive: true });
const srv = spawn(process.execPath, ['app/server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'pipe'] });
await new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('server start timeout')), 15000);
  srv.stdout.on('data', d => { if (d.toString().includes(String(PORT))) { clearTimeout(t); res(); } });
  srv.on('exit', c => { clearTimeout(t); rej(new Error('server exited ' + c)); });
});
const url = `http://localhost:${PORT}/`;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
const log = []; let ok = true;
try {
  const ctx = await b.newContext(MOBILE
    ? { viewport: { width: 780, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block',
        userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36' }
    : { viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  await ctx.route('**/*', async r => {
    const u = r.request().url();
    if (!u.startsWith(`http://localhost:${PORT}`) && !u.startsWith('data:') && !u.startsWith('blob:')) return r.abort();
    if (/\/assets\/main-[\w-]+\.js$/.test(u)) { // software GL is slow: lift the 12 s download-stall guard in the test only
      const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()).replace('Zp=12e3', 'Zp=9e8') });
    }
    return r.continue();
  });
  const p = await ctx.newPage();
  const t0 = Date.now(), T = () => `${Math.round((Date.now() - t0) / 1000)}s`;
  p.on('pageerror', e => { ok = false; log.push(`${T()} PAGEERROR ${e.message.slice(0, 300)}`); });
  p.on('console', m => { const x = m.text(); if (m.type() === 'error' && !/Failed to load resource|AudioContext|WebGL|GPU stall/.test(x)) { ok = false; log.push(`${T()} console.error ${x.slice(0, 300)}`); } });
  p.on('response', r => { if (r.status() >= 400 && !/api\/(coins|profile|auth|mm|ice)/.test(r.url()) && !/\/fonts\//.test(r.url())) { ok = false; log.push(`${T()} HTTP ${r.status()} ${r.url().replace(url, '/')}`); } });
  const shot = async name => { try { await p.screenshot({ path: path.join(OUT, `${name}.png`), timeout: 90000 }); console.log(T(), 'shot', name); } catch (e) { console.log(T(), 'shot fail', name, e.message.split('\n')[0]); } };
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#legal-ok', { state: 'visible', timeout: 600000 });
  await p.click('#legal-ok', { timeout: 60000 });
  for (let deadline = Date.now() + 600000; Date.now() < deadline;) {
    const st = await p.evaluate(() => ({ title: !!document.querySelector('#title:not(.hidden)'), select: !!document.querySelector('#select:not(.hidden)'),
      guest: [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent) })).catch(() => ({}));
    if (st.guest) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()); await p.waitForTimeout(1000); continue; }
    if (st.title) { await p.evaluate(() => document.querySelector('#title')?.click()); await p.waitForTimeout(1500); continue; }
    if (st.select) break;
    await p.waitForTimeout(1500);
  }
  console.log(T(), 'select screen');
  const loaded = await p.evaluate(id => window.__game.ensureCharacterModel(id).then(() => true, e => String(e)), ID);
  console.log(T(), `${ID} model loaded:`, loaded);
  if (loaded !== true) throw new Error(`${ID} model failed to load: ${loaded}`);
  // pick him as P1 on the select screen so the 3D preview shows him
  await p.evaluate(id => { const el = document.querySelector(`[data-portrait="${id}"]`); (el?.closest('button,[data-id],.cs-card') ?? el)?.click(); }, ID);
  await p.waitForTimeout(8000);
  await shot('01_select');
  await p.evaluate(([id, opp]) => window.__game.start(id, 'easy', 'sansad', opp), [ID, OPP]);
  for (let w = 0; w < 200; w++) {
    const st = await p.evaluate(() => ({ phase: window.__game?.battle?.phase, entryT: window.__game?.battle?.entry?.t ?? null })).catch(() => ({}));
    if (st.phase === 'intro' && st.entryT !== null) break;
    if (st.phase === 'fight') break;
    await p.waitForTimeout(1500);
  }
  for (const [i, aim] of [[0, 1.2], [1, 3.5]]) {
    await p.waitForFunction(a => { const b = window.__game?.battle; return !b || b.phase !== 'intro' || (b.entry?.t ?? 0) >= a; }, aim, { timeout: 120000 }).catch(() => {});
    await shot(`02_entry_${i}`);
  }
  await p.evaluate(() => window.__game?.battle?.skipCinema?.());
  await p.waitForFunction(() => window.__game?.battle?.phase === 'fight', null, { timeout: 120000 });
  console.log(T(), 'fight');
  await p.evaluate(() => { const b = window.__game.battle; b.labHold = true; b.fighters[0].x = -0.9; b.fighters[1].x = 0.9; });
  await shot('03_idle');
  for (const [key, name, wait] of [['j', 'punch', 260], ['k', 'kick', 330], ['i', 'grab', 450]]) {
    await p.keyboard.down(key); await p.waitForTimeout(60); await p.keyboard.up(key);
    await p.waitForTimeout(wait); await shot(`04_${name}`);
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const b = window.__game.battle; b.fighters[0].x = -0.9; b.fighters[1].x = 0.9; b.fighters[0].hp = 100; b.fighters[1].hp = 100; });
  }
  await p.evaluate(() => { const b = window.__game.battle; b.fighters[0].x = -1.3; b.fighters[1].x = 1.3; b.fighters[0].meter = 100; b.startSuper(0, false); });
  await p.waitForFunction(() => window.__game?.battle?.phase === 'super', null, { timeout: 60000 }).catch(() => {});
  for (const [i, aim] of [[0, 1.0], [1, 2.4], [2, 5.0]]) {
    await p.waitForFunction(a => { const b = window.__game?.battle; return !b || b.phase !== 'super' || (b.super?.t ?? 0) >= a; }, aim, { timeout: 120000 }).catch(() => {});
    await shot(`05_super_${i}`);
  }
  await p.waitForFunction(() => window.__game?.battle?.phase === 'fight', null, { timeout: 120000 }).catch(() => {});
  const hp = await p.evaluate(() => window.__game.battle.fighters.map(f => f.hp));
  console.log(T(), 'hp after super', JSON.stringify(hp));
  await shot('06_after_super');
} catch (e) { ok = false; log.push('FAIL ' + e.message); }
finally {
  console.log('--- LOG ---'); console.log([...new Set(log)].join('\n') || 'NO ERRORS');
  process.exitCode = ok ? 0 : 1;
  await b.close().catch(() => {}); srv.kill();
}
