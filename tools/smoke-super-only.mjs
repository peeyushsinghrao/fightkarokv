// E2E SwiftShader runtime verification for Sumo Sonii & Duggu Sir:
//   1) TestLab -> GORILLA CHOMP super (03_gorilla_*)
//   2) TestLab -> HATHI STAMPEDE unlocked style (04_hathi_*)
//   3) TestLab -> Duggu Sir SURPRISE TEST regression (05_duggu_*)
//   4) Normal Fight -> Sumo Sonii Hathi Walk-In entrance (06_entry_*)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = 'C:/Users/brazi/.gemini/antigravity/brain/c275fc42-ae6e-4f31-9d54-b0eeeb039b78/scratch/sumo-e2e-fast';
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
    viewport: { width: 640, height: 320 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36',
    serviceWorkers: 'block',
  });
  await ctx.route('**/assets/main-CCWTWGpF.js', async r => {
    const res = await r.fetch();
    await r.fulfill({ response: res, body: (await res.text()).replace('Zp=12e3', 'Zp=9e8') });
  });
  const p = await ctx.newPage();
  const t0 = Date.now();
  const T = () => `${Math.round((Date.now() - t0) / 1000)}s`;
  p.on('pageerror', e => { ok = false; log.push(`${T()} PAGEERROR ${e.message.slice(0, 300)}`); });
  p.on('console', m => {
    const txt = m.text();
    if (m.type() === 'error' && !/Failed to load resource|AudioContext/.test(txt)) { ok = false; log.push(`${T()} console.error ${txt.slice(0, 300)}`); }
    if (/\[staff\]|failed to load/i.test(txt)) { ok = false; log.push(`${T()} log ${txt.slice(0, 300)}`); }
  });
  p.on('response', r => {
    if (r.status() >= 400 && !/api\/(coins|profile|auth)/.test(r.url())) { ok = false; log.push(`${T()} HTTP ${r.status()} ${r.url().replace(url, '/')}`); }
  });

  const shot = async name => {
    try { await p.screenshot({ path: path.join(OUT, `${name}.png`), timeout: 90000 }); console.log(T(), 'shot', name); }
    catch (e) { console.log(T(), 'shot fail', name, e.message.split('\n')[0]); }
  };

  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#legal-ok', { state: 'visible', timeout: 300000 });
  await p.click('#legal-ok', { timeout: 120000 });

  for (let deadline = Date.now() + 420000; Date.now() < deadline;) {
    const st = await p.evaluate(() => ({
      title: !!document.querySelector('#title:not(.hidden)'),
      select: !!document.querySelector('#select:not(.hidden)'),
      guest: [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent),
    })).catch(() => ({}));
    if (st.guest) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()); await p.waitForTimeout(1500); continue; }
    if (st.title) { await p.evaluate(() => document.querySelector('#title')?.click()); await p.waitForTimeout(2000); continue; }
    if (st.select) { await p.waitForTimeout(2500); break; }
    await p.waitForTimeout(2000);
  }
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()).catch(() => {});
  await p.evaluate(() => document.querySelector('.cs-row.staff')?.scrollIntoView({ block: 'center' })).catch(() => {});
  await p.waitForTimeout(1000);
  await shot('01_select');

  async function runLab(selector, tag, targetTs) {
    await p.evaluate(() => {
      const btn = document.querySelector('#test-lab .lab-toggle');
      if (btn && !document.querySelector('#test-lab .lab-panel.open')) btn.click();
    });
    await p.waitForTimeout(400);
    const has = await p.evaluate(sel => {
      const btn = document.querySelector(sel);
      if (!btn) return false;
      btn.click();
      return true;
    }, selector);
    console.log(T(), 'triggered', selector, has);
    if (!has) throw new Error('Missing TestLab button ' + selector);

    // TestLab passes noIntro:true, so battle skips entry -> phase:'fight' -> triggers super -> phase:'super'
    await p.waitForFunction(() => window.__game?.battle?.phase === 'super' && !!window.__game?.battle?.super, null, { timeout: 300000 });
    console.log(T(), tag, 'super active');
    for (let i = 0; i < targetTs.length; i++) {
      await p.waitForFunction(aim => {
        const b = window.__game?.battle;
        return !b || b.phase !== 'super' || (b.super?.t ?? 0) >= aim;
      }, targetTs[i], { timeout: 180000 }).catch(() => {});
      await shot(`${tag}_${i}`);
    }
  }

  // 1) Sumo Sonii main Super: GORILLA CHOMP
  await runLab('[data-super="sumo_sonii"]', '03_gorilla', [0.95, 2.2, 3.6, 5.1]);
  // 2) Sumo Sonii unlocked Super Style: HATHI STAMPEDE
  await runLab('[data-style="sumo_hathi"]', '04_hathi', [0.45, 2.35, 4.7]);
  // 3) Duggu Sir regression check: SURPRISE TEST
  await runLab('[data-style="duggu_test"]', '05_duggu', [1.2, 5.2]);

  // 4) Exit TestLab to Select Screen -> pick Sumo Sonii -> FIGHT! -> capture Hathi Walk-In entrance
  await p.evaluate(() => document.querySelector('#test-lab .lab-bar [data-b="exit"]')?.click());
  await p.waitForSelector('#select:not(.hidden)', { timeout: 60000 });
  await p.waitForTimeout(1000);
  await p.evaluate(() => {
    const img = document.querySelector('[data-portrait="sumo_sonii"]');
    const tile = img?.closest('.cs-tile, button, [role=button]') || img;
    tile?.click();
  });
  await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('#fight-btn')?.click());
  await p.waitForFunction(() => window.__game?.battle?.phase === 'intro' && !!window.__game?.battle?.entry, null, { timeout: 180000 });
  console.log(T(), '06_entry active');
  for (let i = 0; i < 3; i++) {
    const aim = [0.6, 3.5, 6.85][i];
    await p.waitForFunction(tAim => {
      const b = window.__game?.battle;
      return !b || b.phase !== 'intro' || (b.entry?.t ?? 0) >= tAim;
    }, aim, { timeout: 180000 }).catch(() => {});
    await shot(`06_entry_${i}`);
  }

  console.log('--- LOG ---');
  console.log([...new Set(log)].join('\n') || 'NO ERRORS');
  process.exitCode = ok ? 0 : 1;
} finally {
  await b.close();
  srv.kill();
}
