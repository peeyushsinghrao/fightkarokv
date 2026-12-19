// fitview.mjs — render front + side views of a model with its fit joints, to check the rig fit by eye.
// Grid lines are every 0.1 m. Left joints red, right joints blue. Usage:
//   node fitview.mjs <model.glb> <fit.json> <out.png>      (needs CHROME_PATH or Chrome installed)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright-core';
const TOOLS = path.resolve(import.meta.dirname, '..');
const [model, fitPath, out] = process.argv.slice(2).map(p => path.resolve(p));
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.json': 'application/json' };
const files = { '/m.glb': model, '/f.json': fitPath };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = files[u] ?? (u === '/' ? path.join(TOOLS, 'sumo3d/fitview.html') : u.startsWith('/tools/') ? path.join(TOOLS, u.slice(7)) : null);
  if (!f || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
p.on('console', m => { if (m.type() === 'error') console.log('console.error', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/?m=/m.glb&f=/f.json`);
await p.waitForFunction('window.__done', null, { timeout: 120000 });
const err = await p.evaluate('window.__err'); if (err) console.log('ERR', err);
await p.screenshot({ path: out }); await b.close(); srv.close(); console.log('wrote', out);
