// make-staff.mjs - one command per teacher:  node tools/make-staff.mjs <id>
// bake desktop + mobile GLB, render the select-screen portrait, then rebuild the whole Staff Room overlay.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const id = process.argv[2]; if (!id) throw new Error('usage: node tools/make-staff.mjs <id>');
const ROOT = path.resolve(import.meta.dirname, '..'), T = import.meta.dirname;
const specPath = path.join(ROOT, 'staff', `${id}.json`); const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const out = path.join(ROOT, 'staff/out'); fs.mkdirSync(path.join(out, 'faces'), { recursive: true });
const node = (...a) => execFileSync(process.execPath, a, { cwd: T, stdio: 'inherit' });
const base = spec.base, M = path.join(ROOT, 'reference/site-mirror/models');
console.log('1/4 bake desktop'); node('bake-staff.mjs', path.join(M, `${base}.glb`), specPath, path.join(out, `${id}.glb`));
console.log('2/4 bake mobile');  node('bake-staff.mjs', path.join(M, `mobile/${base}.glb`), specPath, path.join(out, `${id}.mobile.glb`));
console.log('3/4 portrait');
const tmp = path.join(ROOT, 'staff/work', `${id}_portrait_src.png`); fs.mkdirSync(path.dirname(tmp), { recursive: true });
node('render-glb.mjs', `staff/out/${id}.glb`, tmp, 'head', '0', '', '0', 'clear');
await sharp(tmp).extract({ left: 37, top: 107, width: 615, height: 615 }).resize(320, 320, { kernel: 'lanczos3' }).webp({ quality: 88, alphaQuality: 100 }).toFile(path.join(out, 'faces', `${id}.webp`));
console.log('4/4 build overlay'); node('build-staff.mjs');
console.log(`done. Restart the server (start-server.bat / start-private.bat) and hard-refresh.`);
