// Spawns a private server on :4180 with the gate ON and checks that nothing leaks without the password.
import { spawn } from 'node:child_process'; import path from 'node:path';
const app = path.resolve(import.meta.dirname, '../app');
const child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', 'server.mjs'], { cwd: app, env: { ...process.env, PORT: '4180', SS_GATE: '1', SS_PASSWORD: 'test-pass-123' }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 2500));
const B = 'http://localhost:4180'; let fails = 0;
const check = (name, ok, extra = '') => { console.log(ok ? 'PASS' : 'FAIL', name, extra); if (!ok) fails++; };
const f = (u, o = {}) => fetch(B + u, { redirect: 'manual', ...o });
try {
  let r = await f('/'); let t = await r.text(); check('anonymous / shows login page, not the game', r.status === 200 && t.includes('Private class game') && !t.includes('id="game"'));
  r = await f('/assets/main-CCWTWGpF.js'); t = await r.text(); check('anonymous cannot fetch game code', t.includes('Private class game') && !t.includes('__StaffSuper'));
  r = await f('/models/duggu_sir.glb'); check('anonymous cannot fetch the teacher model', (r.headers.get('content-type') || '').includes('text/html'));
  r = await f('/faces/duggu_sir.webp'); check('anonymous cannot fetch the teacher portrait', (r.headers.get('content-type') || '').includes('text/html'));
  r = await f('/api/ice'); check('anonymous API is 401', r.status === 401);
  r = await f('/robots.txt'); t = await r.text(); check('robots.txt disallows everything', t.includes('Disallow: /'));
  check('noindex header present', (r.headers.get('x-robots-tag') || '').includes('noindex'));
  r = await f('/sitemap.xml'); check('no sitemap', r.status === 404);
  r = await f('/__gate', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=nope' }); check('wrong password rejected', r.status === 401);
  r = await f('/__gate', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=test-pass-123' });
  const ck = (r.headers.get('set-cookie') || '').split(';')[0]; check('right password -> redirect + cookie', r.status === 303 && ck.startsWith('ss_gate='), 'httponly=' + /HttpOnly/i.test(r.headers.get('set-cookie') || ''));
  r = await f('/', { headers: { cookie: ck } }); t = await r.text(); check('with cookie the game loads', t.includes('id="game"'));
  r = await f('/models/duggu_sir.glb', { headers: { cookie: ck } }); check('with cookie the model loads', r.status === 200 && r.headers.get('content-type') === 'model/gltf-binary');
  r = await f('/api/ice', { headers: { cookie: ck } }); check('with cookie the API works', r.status === 200);
  const { default: WS } = await import('file:///E:/PROJECT/games/SANSAD-SHOWDOWN/app/node_modules/ws/wrapper.mjs');
  const wsRes = await new Promise(res => { const w = new WS('ws://localhost:4180/api/room/ws'); w.on('open', () => { res('open'); w.close(); }); w.on('unexpected-response', (q, s) => res('http' + s.statusCode)); w.on('error', () => res('error')); });
  check('websocket without cookie refused', wsRes !== 'open', wsRes);
  const wsOk = await new Promise(res => { const w = new WS('ws://localhost:4180/api/room/ws', { headers: { cookie: ck } }); w.on('open', () => { res('open'); w.close(); }); w.on('error', () => res('error')); });
  check('websocket with cookie works', wsOk === 'open');
  let blocked = 0; for (let i = 0; i < 12; i++) { r = await f('/__gate', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=bad' + i }); if (r.status === 429) blocked++; }
  check('brute force gets rate-limited (429)', blocked > 0, `${blocked} blocked`);
} finally { child.kill(); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
