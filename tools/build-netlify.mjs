// build-netlify.mjs - assemble netlify-site/ (static files + stateless API edge function) for a Netlify deploy.
//   node tools/build-netlify.mjs      then:  cd netlify-site && npx netlify-cli deploy --prod --dir=public
// Never touches reference/site-mirror. Cookie signing secret is kept in netlify-site/ (git-ignored).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'netlify-site'), PUB = path.join(OUT, 'public');
const MIRROR = path.join(ROOT, 'reference/site-mirror'), OVERLAY = path.join(ROOT, 'app/public'), VENDOR = path.join(ROOT, 'app/vendor');
if (!fs.existsSync(path.join(OVERLAY, 'BUILD.txt'))) throw new Error('run tools/make-staff.mjs / build-staff.mjs first (app/public missing)');

fs.rmSync(PUB, { recursive: true, force: true });
fs.mkdirSync(PUB, { recursive: true });
const copyDir = (from, to, skip = () => false) => { for (const e of fs.readdirSync(from, { withFileTypes: true })) { const f = path.join(from, e.name), t = path.join(to, e.name); if (skip(f, e)) continue; if (e.isDirectory()) { fs.mkdirSync(t, { recursive: true }); copyDir(f, t, skip); } else fs.copyFileSync(f, t); } };

// 1) the mirror; pages/*.html live at the site root (index.html at "/")
copyDir(MIRROR, PUB, (f, e) => e.name === 'pages' || e.name === 'glb-inspection.json' || e.name === 'sitemap.xml');
for (const f of fs.readdirSync(path.join(MIRROR, 'pages'))) fs.copyFileSync(path.join(MIRROR, 'pages', f), path.join(PUB, f));
// 2) the Staff Room overlay wins over the mirror
copyDir(OVERLAY, PUB, (f, e) => e.name === 'BUILD.txt');
// 3) Draco decoder where the game asks for it (/assets/...): wasm from the mirror, wrapper vendored (see app/vendor/README.txt)
fs.copyFileSync(path.join(MIRROR, 'wasm/draco_decoder-C32yEggz.wasm'), path.join(PUB, 'assets/draco_decoder-C32yEggz.wasm'));
fs.copyFileSync(path.join(VENDOR, 'draco_wasm_wrapper-DxJM36Ib.js'), path.join(PUB, 'assets/draco_wasm_wrapper-DxJM36Ib.js'));
fs.writeFileSync(path.join(PUB, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(PUB, '__noop.js'), '/* analytics disabled */');

// 4) headers + config
fs.writeFileSync(path.join(PUB, '_headers'), `/*
  X-Robots-Tag: noindex, nofollow, noarchive
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
/
  Cache-Control: no-cache, no-store, must-revalidate
/index.html
  Cache-Control: no-cache, no-store, must-revalidate
/sw.js
  Cache-Control: no-cache, no-store, must-revalidate
/assets/*
  Cache-Control: public, max-age=0, must-revalidate
/*.glb
  Content-Type: model/gltf-binary
/*.wasm
  Content-Type: application/wasm
`);
fs.writeFileSync(path.join(OUT, 'netlify.toml'), `[build]
  publish = "public"
[[edge_functions]]
  path = "/*"
  function = "gate"
`);

// 5) edge function with stable cookie signing secret (no password gate)
const pwFile = path.join(OUT, 'PASSWORD.txt'), secFile = path.join(OUT, '.secret');
if (fs.existsSync(pwFile)) fs.rmSync(pwFile);
if (!fs.existsSync(secFile)) fs.writeFileSync(secFile, crypto.randomBytes(32).toString('hex'));
const edgeDir = path.join(OUT, 'netlify/edge-functions'); fs.mkdirSync(edgeDir, { recursive: true });
const src = fs.readFileSync(path.join(import.meta.dirname, 'netlify/gate.edge.js'), 'utf8')
  .replaceAll('__SECRET__', fs.readFileSync(secFile, 'utf8').trim());
if (/__SECRET__/.test(src)) throw new Error('placeholder not replaced');
fs.writeFileSync(path.join(edgeDir, 'gate.js'), src);
fs.writeFileSync(path.join(edgeDir, 'package.json'), '{"type":"module"}\n'); // so Node-based tests can import it

let n = 0, bytes = 0; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; } } })(PUB);
console.log(`netlify-site/ ready: ${n} files, ${(bytes / 1048576).toFixed(1)} MB (password gate removed).`);
