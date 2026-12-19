import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression, EXTTextureWebP]).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(process.argv[2]); const root = doc.getRoot();
const skin = root.listSkins()[0]; const joints = skin.listJoints().map(j => j.getName());
console.log('joints', joints.length, joints.slice(0, 8).join(','), '... head idx', joints.indexOf('Head'), 'neck', joints.indexOf('Neck'));
for (const n of root.listNodes()) { const s = n.getScale(), r = n.getRotation(), t = n.getTranslation(); if (!n.getName().startsWith('Left') && !n.getName().startsWith('Right') && n.listChildren().length < 4) console.log('node', n.getName(), 't', t.map(x => +x.toFixed(2)), 'r', r.map(x => +x.toFixed(2)), 's', s.map(x => +x.toFixed(3)), 'mesh', !!n.getMesh(), 'skin', !!n.getSkin()); }
const p = root.listMeshes()[0].listPrimitives()[0];
const pos = p.getAttribute('POSITION'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), N = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0');
const hi = joints.indexOf('Head'); let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], cnt = 0; const a = [0, 0, 0, 0], w = [0, 0, 0, 0], v = [0, 0, 0];
for (let i = 0; i < pos.getCount(); i++) { J.getElement(i, a); W.getElement(i, w); let b = 0; for (let k = 1; k < 4; k++) if (w[k] > w[b]) b = k; if (a[b] === hi && w[b] > .5) { pos.getElement(i, v); cnt++; for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); } } }
console.log('head verts', cnt, 'min', min.map(x => +x.toFixed(3)), 'max', max.map(x => +x.toFixed(3)));
const all = pos.getMinNormalized ? null : null; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); } } console.log('mesh bbox', mn.map(x => +x.toFixed(2)), mx.map(x => +x.toFixed(2)));
// nose: the head vertex with max z
let best = -1e9, bi = 0; for (let i = 0; i < pos.getCount(); i++) { J.getElement(i, a); W.getElement(i, w); let b = 0; for (let k = 1; k < 4; k++) if (w[k] > w[b]) b = k; if (a[b] === hi && w[b] > .5) { pos.getElement(i, v); if (v[2] > best) { best = v[2]; bi = i; } } } pos.getElement(bi, v); console.log('max-z head vertex (nose tip?)', v.map(x => +x.toFixed(3)));
