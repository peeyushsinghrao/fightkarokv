// E2E runtime verification for Sumo Sonii + Duggu Sir under SwiftShader headless Chrome.
// Starts app/server.mjs on an ephemeral port (or 4175), boots game -> select screen ->
// tests Sumo Sonii entry, Gorilla Chomp super, Hathi Stampede style, and Duggu Surprise Test style.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = process.argv[2] || 'C:/Users/brazi/.gemini/antigravity/brain/c275fc42-ae6e-4f31-9d54-b0eeeb039b78/scratch/sumo-e2e';
fs.mkdirSync(OUT, { recursive: true });

const PORT = 4175;
const srv = spawn(process.execPath, ['app/server.mjs'], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
await new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('server start timeout')), 10000);
  srv.stdout.on('data', d => { if (d.toString().includes('4175')) { clearTimeout(t); res(); } });
  srv.stderr.on('data', d => console.error('[srv]', d.toString().trim()));
  srv.on('exit', c => { clearTimeout(t); rej(new Error('server exited ' + c)); });
});

const url = `http://localhost:${PORT}/`;
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});

const log = [];
try {
  const ctx = await b.newContext({
    viewport: { width: 520, height: 260 },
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
  p.on('pageerror', e => log.push(`${T()} PAGEERROR ${e.message.slice(0, 300)}`));
  p.on('console', m => {
    const txt = m.text();
    if (m.type() === 'error' && !/Failed to load resource|AudioContext/.test(txt)) log.push(`${T()} console.error ${txt.slice(0, 300)}`);
    if (/\[staff\]|failed to load/i.test(txt)) log.push(`${T()} log ${txt.slice(0, 300)}`);
  });
  p.on('response', r => {
    if (r.status() >= 400 && !/api\/(coins|profile)/.test(r.url())) log.push(`${T()} HTTP ${r.status()} ${r.url().replace(url, '/')}`);
  });

  const shot = async name => {
    try { await p.screenshot({ path: path.join(OUT, `${name}.png`), timeout: 90000 }); console.log(T(), 'shot', name); }
    catch (e) { console.log(T(), 'shot fail', name, e.message.split('\n')[0]); }
  };

  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#legal-ok', { state: 'visible', timeout: 600000 });
  await p.click('#legal-ok', { timeout: 120000 });

  for (let deadline = Date.now() + 900000; Date.now() < deadline;) {
    const st = await p.evaluate(() => ({
      title: !!document.querySelector('#title:not(.hidden)'),
      select: !!document.querySelector('#select:not(.hidden)'),
      guest: [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent),
    })).catch(() => ({}));
    if (st.guest) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()); await p.waitForTimeout(2500); continue; }
    if (st.title) { await p.evaluate(() => document.querySelector('#title')?.click()); await p.waitForTimeout(3000); continue; }
    if (st.select) { await p.waitForTimeout(5000); break; }
    await p.waitForTimeout(3000);
  }

  // Dismiss modal if present again
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()).catch(() => {});
  await p.waitForTimeout(2000);

  const info = await p.evaluate(() => ({
    staffRow: document.querySelectorAll('.cs-row.staff .cs-tile, .cs-row.staff [data-portrait]').length,
    sumoImg: document.querySelector('[data-portrait="sumo_sonii"]')?.getAttribute('src'),
    dugguImg: document.querySelector('[data-portrait="duggu_sir"]')?.getAttribute('src'),
    hasLab: !!document.querySelector('#test-lab .lab-toggle'),
  }));
  console.log(T(), 'select info:', JSON.stringify(info));
  await p.evaluate(() => document.querySelector('.cs-row.staff')?.scrollIntoView({ block: 'center' })).catch(() => {});
  await shot('01_select_staff');

  // Helper: trigger a TestLab Super/Style, optionally capture Entrance frames too, then capture exact Super timestamps
  async function runLab(selector, tag, targetTs, entryTs = []) {
    await p.evaluate(() => {
      const btn = document.querySelector('#test-lab .lab-toggle');
      if (btn && !document.querySelector('#test-lab .lab-panel.open')) btn.click();
    });
    await p.waitForTimeout(500);
    const found = await p.evaluate(sel => {
      const btn = document.querySelector(sel);
      if (!btn) return false;
      btn.click();
      return true;
    }, selector);
    console.log(T(), 'lab trigger', selector, found);

    if (entryTs.length) {
      await p.waitForFunction(() => window.__game?.battle?.phase === 'entry' && !!window.__game?.battle?.entry, null, { timeout: 240000 }).catch(() => {});
      console.log(T(), tag, 'ENTRY STARTED!');
      for (let i = 0; i < entryTs.length; i++) {
        const aim = entryTs[i];
        await p.waitForFunction(tAim => {
          const b = window.__game?.battle;
          return !b || b.phase !== 'entry' || (b.entry?.t ?? 0) >= tAim;
        }, aim, { timeout: 120000 }).catch(() => {});
        await shot(`02_entry_${i}`);
      }
    }

    await p.waitForFunction(() => window.__game?.battle?.phase === 'super' && !!window.__game?.battle?.super, null, { timeout: 240000 });
    console.log(T(), tag, 'SUPER STARTED!');
    for (let s = 0; s < targetTs.length; s++) {
      const aim = targetTs[s];
      await p.waitForFunction(tAim => {
        const b = window.__game?.battle;
        return !b || b.phase !== 'super' || (b.super?.t ?? 0) >= tAim;
      }, aim, { timeout: 120000 }).catch(() => {});
      await shot(`${tag}_${s}`);
    }
  }

  // 1) Sumo Sonii Entrance + main Super (GORILLA CHOMP)
  await runLab('[data-super="sumo_sonii"]', '03_super_gorilla', [0.88, 2.25, 3.6, 5.1], [0.8, 3.6, 6.8]);
  // 2) Sumo Sonii unlocked Super Style: HATHI STAMPEDE
  await runLab('[data-style="sumo_hathi"]', '04_style_hathi', [0.45, 2.35, 4.7]);
  // 3) Duggu Sir regression check: SURPRISE TEST
  await runLab('[data-style="duggu_test"]', '05_duggu_reg', [1.2, 5.2]);

  console.log('--- LOG START ---');
  console.log([...new Set(log)].join('\n') || 'NO ERRORS');
  console.log('--- LOG END ---');
} finally {
  await b.close();
  srv.kill();
}
