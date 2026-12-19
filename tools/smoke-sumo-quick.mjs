// Focused single-session E2E check under SwiftShader for Sumo Sonii + Hathi Style + Duggu Sir regression.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = 'C:/Users/brazi/.gemini/antigravity/brain/c275fc42-ae6e-4f31-9d54-b0eeeb039b78/scratch/sumo-e2e-quick';
fs.mkdirSync(OUT, { recursive: true });

const PORT = 4177;
const srv = spawn(process.execPath, ['app/server.mjs'], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
await new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('server start timeout')), 10000);
  srv.stdout.on('data', d => { if (d.toString().includes(String(PORT))) { clearTimeout(t); res(); } });
  srv.on('exit', c => { clearTimeout(t); rej(new Error('server exited ' + c)); });
});

const url = `http://localhost:${PORT}/`;
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});

const log = [];
let ok = true;
try {
  const ctx = await b.newContext({
    viewport: { width: 520, height: 260 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36',
    serviceWorkers: 'block',
  });
  // Abort external requests (fonts, etc.) so offline/headless runs never stall; patch Zp download stall timer
  await ctx.route('**/*', async r => {
    const u = r.request().url();
    if (!u.startsWith(`http://localhost:${PORT}`) && !u.startsWith('data:') && !u.startsWith('blob:')) return r.abort();
    if (u.endsWith('/assets/main-CCWTWGpF.js')) {
      const res = await r.fetch();
      return r.fulfill({ response: res, body: (await res.text()).replace('Zp=12e3', 'Zp=9e8') });
    }
    return r.continue();
  });

  const p = await ctx.newPage();
  const t0 = Date.now();
  const T = () => `${Math.round((Date.now() - t0) / 1000)}s`;
  p.on('pageerror', e => { ok = false; log.push(`${T()} PAGEERROR ${e.message.slice(0, 300)}`); console.log('PAGEERROR:', e.message); });
  p.on('console', m => {
    const txt = m.text();
    if (m.type() === 'error' && !/Failed to load resource|AudioContext/.test(txt)) { ok = false; log.push(`${T()} console.error ${txt.slice(0, 300)}`); }
    if (/\[staff\]|failed to load/i.test(txt)) { ok = false; log.push(`${T()} log ${txt.slice(0, 300)}`); console.log('LOG:', txt); }
  });
  p.on('response', r => {
    if (r.status() >= 400 && !/api\/(coins|profile|auth)/.test(r.url())) { ok = false; log.push(`${T()} HTTP ${r.status()} ${r.url().replace(url, '/')}`); console.log('HTTP ERR:', r.status(), r.url()); }
  });
  const shot = async name => {
    try { await p.screenshot({ path: path.join(OUT, `${name}.png`), timeout: 60000 }); console.log(T(), 'shot', name); }
    catch (e) { console.log(T(), 'shot fail', name, e.message.split('\n')[0]); }
  };

  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#legal-ok', { state: 'visible', timeout: 240000 });
  await p.click('#legal-ok', { timeout: 60000 });
  console.log(T(), 'legal clicked');

  for (let deadline = Date.now() + 240000; Date.now() < deadline;) {
    const st = await p.evaluate(() => ({
      title: !!document.querySelector('#title:not(.hidden)'),
      select: !!document.querySelector('#select:not(.hidden)'),
      guest: [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent),
    })).catch(() => ({}));
    if (st.guest) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()); await p.waitForTimeout(1000); continue; }
    if (st.title) { await p.evaluate(() => document.querySelector('#title')?.click()); await p.waitForTimeout(1200); continue; }
    if (st.select) { await p.waitForTimeout(1500); break; }
    await p.waitForTimeout(1200);
  }
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()).catch(() => {});
  await p.evaluate(() => document.querySelector('.cs-row.staff')?.scrollIntoView({ block: 'center' })).catch(() => {});
  await shot('01_select');

  // Verify Staff Room DOM & portraits
  const dom = await p.evaluate(() => ({
    sumo: document.querySelector('[data-portrait="sumo_sonii"]')?.getAttribute('src'),
    duggu: document.querySelector('[data-portrait="duggu_sir"]')?.getAttribute('src'),
  }));
  console.log(T(), 'staff portraits:', JSON.stringify(dom));
  if (!dom.sumo || !dom.duggu) throw new Error('Missing staff portraits on select screen');

  // Step 1: Ensure sumo_sonii GLB loaded first, then call __game.start()
  console.log(T(), 'preloading sumo_sonii GLB...');
  const okModel = await p.evaluate(() => window.__game.ensureCharacterModel('sumo_sonii').then(() => true, () => false));
  console.log(T(), 'sumo_sonii model loaded:', okModel);
  if (!okModel) throw new Error('sumo_sonii model failed to load');

  await p.evaluate(() => window.__game.start('sumo_sonii', 'easy', 'sansad', 'modi'));
  for (let w = 0; w < 60; w++) {
    const st = await p.evaluate(() => ({
      launch: window.__game?.launch?.screen,
      downloading: window.__game?.launch?.download,
      phase: window.__game?.battle?.phase,
      entryT: window.__game?.battle?.entry?.t ?? null,
    })).catch(() => ({}));
    if (st.phase === 'intro' && st.entryT !== null) break;
    if (w % 4 === 0) console.log(T(), 'wait entry:', JSON.stringify(st));
    await p.waitForTimeout(1500);
  }

  const phaseCheck = await p.evaluate(() => ({ phase: window.__game?.battle?.phase, hasEntry: !!window.__game?.battle?.entry }));
  console.log(T(), 'entry check:', JSON.stringify(phaseCheck));
  if (!phaseCheck.hasEntry) throw new Error('Sumo entry did not start');

  for (const [idx, aim] of [[0, 0.45], [1, 3.2], [2, 6.85]]) {
    await p.waitForFunction(a => { const b = window.__game?.battle; return !b || b.phase !== 'intro' || (b.entry?.t ?? 0) >= a; }, aim, { timeout: 90000 }).catch(() => {});
    await shot(`02_entry_${idx}`);
  }
  await p.evaluate(() => window.__game?.battle?.skipCinema?.());
  await p.waitForFunction(() => window.__game?.battle?.phase === 'fight', null, { timeout: 45000 });
  console.log(T(), 'fight phase active');

  // Step 2: Run Gorilla Chomp (main Super)
  await p.evaluate(() => {
    const b = window.__game.battle;
    b.labHold = true;
    b.fighters[0].x = -1.3; b.fighters[1].x = 1.3;
    b.fighters[0].hp = 100; b.fighters[1].hp = 100;
    b.fighters[0].meter = 100;
    b.startSuper(0, false);
  });
  await p.waitForFunction(() => window.__game?.battle?.phase === 'super' && !!window.__game?.battle?.super, null, { timeout: 30000 });
  console.log(T(), 'Gorilla Chomp active');
  for (const [idx, aim] of [[0, 0.95], [1, 2.25], [2, 5.15]]) {
    await p.waitForFunction(a => { const b = window.__game?.battle; return !b || b.phase !== 'super' || (b.super?.t ?? 0) >= a; }, aim, { timeout: 90000 }).catch(() => {});
    await shot(`03_gorilla_${idx}`);
  }
  await p.waitForFunction(() => window.__game?.battle?.phase === 'fight', null, { timeout: 90000 });
  const hpAfterGorilla = await p.evaluate(() => window.__game.battle.fighters[1].hp);
  console.log(T(), 'HP after Gorilla Chomp:', hpAfterGorilla);
  if (hpAfterGorilla > 71 || hpAfterGorilla < 68) throw new Error(`Bad Gorilla Chomp damage: target HP=${hpAfterGorilla}`);

  // Step 3: Trigger HATHI STAMPEDE (unlocked 2nd Style) via TestLab button (which calls host.styleReady)
  await p.evaluate(() => {
    const btn = document.querySelector('#test-lab .lab-toggle');
    if (btn && !document.querySelector('#test-lab .lab-panel.open')) btn.click();
  });
  await p.waitForTimeout(400);
  const clickedStyle = await p.evaluate(() => {
    const el = document.querySelector('[data-style="sumo_hathi"]');
    if (!el) return false;
    el.click();
    return true;
  });
  console.log(T(), 'TestLab clicked sumo_hathi:', clickedStyle);
  if (!clickedStyle) throw new Error('Missing TestLab button for sumo_hathi');
  await p.waitForFunction(() => window.__game?.battle?.phase === 'super' && !!window.__game?.battle?.super, null, { timeout: 120000 });
  console.log(T(), 'Hathi Stampede active');
  for (const [idx, aim] of [[0, 2.2], [1, 4.75]]) {
    await p.waitForFunction(a => { const b = window.__game?.battle; return !b || b.phase !== 'super' || (b.super?.t ?? 0) >= a; }, aim, { timeout: 90000 }).catch(() => {});
    await shot(`04_hathi_${idx}`);
  }
  await p.waitForFunction(() => window.__game?.battle?.phase === 'fight', null, { timeout: 90000 });
  const hpAfterHathi = await p.evaluate(() => {
    const f = window.__game.battle.fighters;
    return Math.min(f[0].hp, f[1].hp);
  });
  console.log(T(), 'Min HP after Hathi Stampede:', hpAfterHathi);
  if (hpAfterHathi > 71 || hpAfterHathi < 68) throw new Error(`Bad Hathi Stampede damage: min HP=${hpAfterHathi}`);

  console.log('--- LOG ---');
  console.log([...new Set(log)].join('\n') || 'NO ERRORS');
  process.exitCode = ok ? 0 : 1;
} finally {
  await b.close().catch(() => {});
  srv.kill();
}
