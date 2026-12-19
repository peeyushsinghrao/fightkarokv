// usage: node smoke.mjs [url] [outPrefix] [gpu=hw|sw]
import { chromium } from 'playwright-core';
const url = process.argv[2] || 'http://localhost:4173/?cine=0', out = process.argv[3] || '../staff/work/smoke', gpu = process.argv[4] || 'hw';
const args = gpu === 'hw' ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-unsafe-webgpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args });
const mobile = process.env.MOBILE === '1';
const ctx = await b.newContext(mobile ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36', serviceWorkers: 'block' } : { viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
await ctx.route('**/assets/main-CCWTWGpF.js', async r => { const res = await r.fetch(); let body = await res.text(); if (process.env.PATCH_ZP === '1') body = body.replace('Zp=12e3', 'Zp=9e8'); await r.fulfill({ response: res, body }); });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ' ' + m.text().slice(0, 200)); });
p.on('requestfailed', r => errs.push('REQFAIL ' + r.url()));
await p.goto(url, { waitUntil: 'domcontentloaded' });
try { for (let i = 0; i < 40; i++) { await p.waitForTimeout(5000); const st = await p.evaluate(() => ({ loading: !!document.querySelector('#loading:not(.hidden)'), screens: [...document.querySelectorAll('.screen:not(.hidden)')].map(e => e.id) })); console.log(i * 5 + 5 + 's', JSON.stringify(st), errs.length); await p.screenshot({ path: `${out}_${i}.png` }); if (!st.loading && st.screens.length) break; } } catch (e) { console.log('LOOP ERR', e.message.slice(0, 200)); }
console.log(errs.slice(0, 25).join('\n'));
await b.close();
