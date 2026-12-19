// template.mjs — first-guess joint positions for a normalized model, from Nitin's skeleton
// scaled to the model's height and widened to its girth. Edit the result by eye (fitview.mjs).
// Usage: node template.mjs <normalized.glb> <out.fit.json>
import fs from 'node:fs';
import path from 'node:path';
import { makeIO, stripDraco } from './common.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..');
const [inPath, outPath] = process.argv.slice(2);
const io = await makeIO();
const nit = await io.read(path.join(ROOT, 'reference/site-mirror/models/nitin.glb'));
const W = {};
for (const n of nit.getRoot().listNodes()) { const m = n.getWorldMatrix(); W[n.getName()] = [m[12], m[13], m[14]]; }
const NH = 1.75; // Nitin's height
const doc = await io.read(inPath); stripDraco(doc);
let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], v = [];
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'); for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); } } }
const H = max[1] - min[1], s = H / NH;
const g = (n, kx = 1) => [+(W[n][0] * s * kx).toFixed(4), +(W[n][1] * s).toFixed(4), +(W[n][2] * s).toFixed(4)];
const joints = {};
for (const n of ['Hips','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','Spine','Spine1','Spine2','LeftShoulder','LeftArm','LeftForeArm','LeftHand','Neck','Head']) joints[n] = g(n);
joints.HeadTop = [0, +H.toFixed(4), joints.Head[2]];
joints.LeftHandEnd = joints.LeftHand.map((x, i) => +(x + (joints.LeftHand[i] - joints.LeftForeArm[i]) * 0.7).toFixed(4));
joints.LeftToeEnd = [joints.LeftToeBase[0], joints.LeftToeBase[1], +(joints.LeftToeBase[2] + 0.08 * s).toFixed(4)];
fs.writeFileSync(outPath, '{\n "note": "joint positions in normalized model space (metres, +Y up, facing +Z). Right side mirrors Left unless given.",\n "height": ' + H.toFixed(4) + ',\n "joints": {\n' + Object.entries(joints).map(([k, v]) => `  "${k}": [${v.join(', ')}]`).join(',\n') + '\n }\n}\n');
console.log('wrote', outPath);
