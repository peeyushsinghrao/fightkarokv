// Fast Super + Style verification (400x200 viewport for faster SwiftShader FPS)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = 'C:/Users/brazi/.gemini/antigravity/brain/c275fc42-ae6e-4f31-9d54-b0eeeb039b78/scratch/sumo-e2e-super';
fs.mkdirSync(OUT, { recursive: true });

const PORT = 4178;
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

const url = `http://localhost:${PORT}/?cine=0`;
const b = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});

const log = [];
let ok = true;
try {
  const ctx = await b.newContext({
    viewport: { width: 400, height: 200 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36',
    serviceWorkers: 'block',
  });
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
    if (r.status() >= 400 && !/api\/(coins|profile|auth)/.test(r.url())) { ok = false; log.push(`${T()} HTTP ${r.status()} ${r.url().replace(url.split('?')[0], '/')}`); console.log('HTTP ERR:', r.status(), r.url()); }
  });
  const shot = async name => {
    await p.screenshot({ path: path.join(OUT, `${name}.png`), timeout: 45000 });
    console.log(T(), 'shot', name);
  };

  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#legal-ok', { state: 'visible', timeout: 240000 });
  await p.click('#legal-ok', { timeout: 60000 });
  for (let deadline = Date.now() + 240000; Date.now() < deadline;) {
    const st = await p.evaluate(() => ({
      title: !!document.querySelector('#title:not(.hidden)'),
      select: !!document.querySelector('#select:not(.hidden)'),
      guest: [...document.querySelectorAll('button')].some(b => /play as a guest/i.test(b.textContent) && b.offsetParent),
    })).catch(() => ({}));
    if (st.guest) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()); await p.waitForTimeout(800); continue; }
    if (st.title) { await p.evaluate(() => document.querySelector('#title')?.click()); await p.waitForTimeout(1000); continue; }
    if (st.select) { await p.waitForTimeout(1200); break; }
    await p.waitForTimeout(1000);
  }
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /play as a guest/i.test(b.textContent) && b.offsetParent)?.click()).catch(() => {});

  // Trigger TestLab Gorilla Chomp directly (skips entry!)
  await p.evaluate(() => {
    document.querySelector('#test-lab .lab-toggle')?.click();
    setTimeout(() => document.querySelector('[data-super="sumo_sonii"]')?.click(), 200);
  });
  await p.waitForFunction(() => window.__game?.battle?.phase === 'super' && !!window.__game?.battle?.super, null, { timeout: 240000 });
  console.log(T(), 'Gorilla Chomp Super started');
  for (const [idx, aim] of [[0, 0.95], [1, 2.3], [2, 5.1]]) {
    await p.waitForFunction(a => { const b = window.__game?.battle; return !b || b.phase !== 'super' || (b.super?.t ?? 0) >= a; }, aim, { timeout: 90000 });
    await shot(`03_gorilla_${idx}`);
  }
  await p.waitForFunction(() => window.__game?.battle?.phase === 'fight', null, { timeout: 90000 });
  const hp1 = await p.evaluate(() => window.__game.battle.fighters.find(f => f.char.id !== 'sumo_sonii').hp);
  console.log(T(), 'Target HP after Gorilla Chomp:', hp1);
  if (hp1 > 71 || hp1 < 68) throw new Error('Bad Gorilla Chomp dmg: ' + hp1);

  // Trigger TestLab Hathi Stampede on already-loaded page!
  await p.evaluate(() => {
    if (!document.querySelector('#test-lab .lab-panel.open')) document.querySelector('#test-lab .lab-toggle')?.click();
    setTimeout(() => document.querySelector('[data-style="sumo_hathi"]')?.click(), 200);
  });
  await p.waitForFunction(() => window.__game?.battle?.phase === 'super' && !!window.__game?.battle?.super, null, { timeout: 180000 });
  console.log(T(), 'Hathi Stampede Style started');
  for (const [idx, aim] of [[0, 2.2], [1, 4.75]]) {
    await p.waitForFunction(a => { const b = window.__game?.battle; return !b || b.phase !== 'super' || (b.super?.t ?? 0) >= a; }, aim, { timeout: 90000 });
    await shot(`04_hathi_${idx}`);
  }
  await p.waitForFunction(() => window.__game?.battle?.phase === 'fight', null, { timeout: 90000 });
  const hp2 = await p.evaluate(() => window.__game.battle.fighters.find(f => f.char.id !== 'sumo_sonii').hp);
  console.log(T(), 'Target HP after Hathi Stampede:', hp2);
  if (hp2 > 71 || hp2 < 68) throw new Error('Bad Hathi Stampede dmg: ' + hp2);

  console.log('--- LOG ---');
  console.log([...new Set(log)].join('\n') || 'NO ERRORS');
  process.exitCode = ok ? 0 : 1;
} finally {
  await b.close().catch(() => {});
  srv.kill();
}
