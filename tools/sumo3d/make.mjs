// make.mjs — one command from an image-to-3D GLB (Meshy / Tripo) to a playable staff fighter.
//   node tools/sumo3d/make.mjs <id> [--source=path/to/model.glb] [--build]
// Reads staff/sumo3d/<id>.json (settings + joint fit). Steps:
//  1. normalize the source model (staff/sumo3d/<id>.source.glb, or --source=) -> staff/work/<id>.norm.glb
//  2. if the fit has no joints yet: write a first guess and stop, so you can check/edit it (see README)
//  3. fit preview -> staff/work/<id>.fit.png
//  4. skin (Blender module, python3 rig.py) + put on Nitin's skeleton and clips, desktop and mobile
//  5. write staff/models/<id>.glb, <id>.mobile.glb, faces/<id>.webp (committed) and the same into staff/out/
//  6. --build: rebuild the Staff Room overlay (tools/build-staff.mjs)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, sharp } from './common.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), HERE = import.meta.dirname;
const id = process.argv[2]; if (!id || id.startsWith('--')) throw new Error('usage: node tools/sumo3d/make.mjs <id> [--source=model.glb] [--build]');
const args = parseArgs(process.argv.slice(3));
const cfgPath = path.join(ROOT, 'staff/sumo3d', `${id}.json`);
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
const source = path.resolve(ROOT, args.source ?? cfg.source ?? `staff/sumo3d/${id}.source.glb`);
const work = path.join(ROOT, 'staff/work'); fs.mkdirSync(work, { recursive: true });
const node = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' });
const py = (...a) => execFileSync(process.env.PYTHON || 'python3', a, { cwd: ROOT, stdio: 'inherit' });
const W = f => path.join(work, f);
const base = cfg.base ?? 'nitin', M = path.join(ROOT, 'reference/site-mirror/models');

console.log('1/6 normalize', path.relative(ROOT, source));
node(path.join(HERE, 'normalize.mjs'), source, W(`${id}.norm.glb`), `--height=${cfg.height ?? 1.75}`, `--yaw=${cfg.yaw ?? 0}`);
const fitPath = W(`${id}.fit.json`);
if (!cfg.joints) {
  node(path.join(HERE, 'template.mjs'), W(`${id}.norm.glb`), fitPath);
  node(path.join(HERE, 'fitview.mjs'), W(`${id}.norm.glb`), fitPath, W(`${id}.fit.png`));
  console.log(`\nNo joints in ${path.relative(ROOT, cfgPath)} yet. A first guess is in ${path.relative(ROOT, fitPath)} and drawn in ${path.relative(ROOT, W(id + '.fit.png'))}.\nCorrect it, copy "joints" into the config, and run again.`);
  process.exit(2);
}
fs.writeFileSync(fitPath, JSON.stringify({ ...cfg, joints: cfg.joints }, null, 1));
let skinSrc = W(`${id}.norm.glb`);
if (cfg.retexture) {
  console.log('1b/6 repaint texture from', cfg.retexture.picture);
  py(path.join(HERE, 'retexture.py'), W(`${id}.norm.glb`), path.resolve(ROOT, cfg.retexture.picture), W(`${id}.tex.png`), fitPath);
  node(path.join(HERE, 'settexture.mjs'), W(`${id}.norm.glb`), W(`${id}.tex.png`), W(`${id}.textured.glb`));
  skinSrc = W(`${id}.textured.glb`);
}
console.log('2/6 fit preview');
node(path.join(HERE, 'fitview.mjs'), W(`${id}.norm.glb`), fitPath, W(`${id}.fit.png`));
const outDirs = [path.join(ROOT, 'staff/models'), path.join(ROOT, 'staff/out')];
for (const d of outDirs) fs.mkdirSync(path.join(d, 'faces'), { recursive: true });
for (const [tag, tris, tex, baseGlb] of [['', cfg.tris?.desktop ?? 60000, 2048, path.join(M, `${base}.glb`)], ['.mobile', cfg.tris?.mobile ?? 24000, 1024, path.join(M, `mobile/${base}.glb`)]]) {
  let src = skinSrc, budget = String(tris);
  if (cfg.simplify) { // meshoptimizer keeps UV seams and shape far better than Blender's decimate on dense scans
    src = W(`${id}${tag}.simplified.glb`);
    node(path.join(HERE, 'simplify.mjs'), skinSrc, src, String(tris), `--error=${cfg.simplifyError ?? 0.01}`);
    budget = '0';
  }
  console.log(`3/6 skin${tag || ' desktop'} (${tris} tris)`);
  py(path.join(HERE, 'rig.py'), src, fitPath, W(`${id}${tag}.skinned.glb`), budget);
  console.log(`4/6 assemble${tag || ' desktop'}`);
  node(path.join(HERE, 'assemble.mjs'), W(`${id}${tag}.skinned.glb`), fitPath, baseGlb, path.join(outDirs[0], `${id}${tag}.glb`), `--tex=${tex}`, `--name=${id}`, ...(cfg.singleSided ? ['--singleSided'] : []));
  fs.copyFileSync(path.join(outDirs[0], `${id}${tag}.glb`), path.join(outDirs[1], `${id}${tag}.glb`));
}
console.log('5/6 portrait');
node(path.join(ROOT, 'tools/render-glb.mjs'), `staff/models/${id}.glb`, W(`${id}_portrait_src.png`), 'head', String(cfg.portraitYaw ?? 0), '', '0', 'clear', cfg.portrait ?? '');
for (const d of outDirs) await sharp(W(`${id}_portrait_src.png`)).extract({ left: 37, top: 107, width: 615, height: 615 }).resize(320, 320, { kernel: 'lanczos3' }).webp({ quality: 88, alphaQuality: 100 }).toFile(path.join(d, 'faces', `${id}.webp`));
if (args.build) { console.log('6/6 build overlay'); node(path.join(ROOT, 'tools/build-staff.mjs')); }
else console.log('6/6 skipped overlay build (pass --build, or run node tools/build-staff.mjs)');
console.log('done.');
