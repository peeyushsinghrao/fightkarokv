// usage: node render-glb.mjs <glb path (relative to repo root)> <out.png> [view=full|head] [yaw] [clip] [t]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright-core';
const ROOT = path.resolve(import.meta.dirname, '..'), TOOLS = import.meta.dirname;
const [,, glb, out, view = 'full', yaw = '0', clip = '', t = '0', bg = '', extra = ''] = process.argv;
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.json': 'application/json' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = u.startsWith('/repo/') ? path.join(ROOT, u.slice(6)) : path.join(TOOLS, u === '/' ? 'viewer/index.html' : u);
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 700, height: 900 } });
p.on('console', m => { if (m.type() === 'error') console.log('console.error', m.text()); });
await p.goto(`http://localhost:${port}/viewer/index.html?m=/repo/${glb}&view=${view}&yaw=${yaw}&clip=${clip}&t=${t}&bg=${bg}${extra ? '&' + extra : ''}`);
await p.waitForFunction('window.__done', null, { timeout: 60000 });
const err = await p.evaluate('window.__err'); if (err) console.log('ERR', err);
console.log('anims', JSON.stringify(await p.evaluate('window.__anims')), 'box', JSON.stringify(await p.evaluate('window.__box')));
await p.screenshot({ path: out, omitBackground: bg === 'clear' }); await b.close(); srv.close();
