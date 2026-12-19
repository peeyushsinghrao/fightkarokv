// repose.mjs — bend a skinned model (rig.py output) into a new pose and bake it as a static mesh.
// Used to put a scan into a clean A-pose before rebuilding its surface: the arms are swung out
// about the shoulder joints so fists and arms stand clear of the body.
//   node repose.mjs <skinned.glb> <fit.json> <out.glb> <out.fit.json> [--arms=24]   (degrees, outward)
// Writes the posed mesh (textures kept, skin removed, re-centred on x/z) and the fit with the
// arm joints moved the same way.
import fs from 'node:fs';
import { makeIO, stripDraco, fns, parseArgs } from './common.mjs';
const [inPath, fitPath, outPath, outFit] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const args = parseArgs(process.argv.slice(2));
const deg = +(args.arms ?? 24), th = deg * Math.PI / 180;
const io = await makeIO();
const doc = await io.read(inPath); stripDraco(doc);
const root = doc.getRoot();
const skin = root.listSkins()[0];
const joints = skin.listJoints().map(j => j.getName());
const ibm = skin.getInverseBindMatrices();
// world position of each joint = translation of inverse(IBM)
const jpos = joints.map((_, i) => { const m = ibm.getElement(i, []); const inv = invert(m); return [inv[12], inv[13], inv[14]]; });
const rotZ = (a, piv) => { const c = Math.cos(a), s = Math.sin(a); return p => [piv[0] + (p[0] - piv[0]) * c - (p[1] - piv[1]) * s, piv[1] + (p[0] - piv[0]) * s + (p[1] - piv[1]) * c, p[2]]; };
const rotN = a => { const c = Math.cos(a), s = Math.sin(a); return n => [n[0] * c - n[1] * s, n[0] * s + n[1] * c, n[2]]; };
// per joint: rotation angle (0 = stays)
const ang = joints.map(n => /^Left(Arm|ForeArm|Hand)$/.test(n) ? th : /^Right(Arm|ForeArm|Hand)$/.test(n) ? -th : 0);
const piv = joints.map(n => n.startsWith('Left') ? jpos[joints.indexOf('LeftArm')] : jpos[joints.indexOf('RightArm')]);
let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
const smoothIt = +(args.smooth ?? 80), pivL = jpos[joints.indexOf('LeftArm')], pivR = jpos[joints.indexOf('RightArm')];
const seamY = Math.min(pivL[1], pivR[1]) - (+(args.seam ?? 0.25)); // blend only around the shoulders; fists stay a clean cut
for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) {
  const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), J = p.getAttribute('JOINTS_0'), Wt = p.getAttribute('WEIGHTS_0');
  const n0 = P.getCount(), v = [], j = [], w = [];
  // how much of each vertex follows the left / right arm
  const wl = new Float64Array(n0), wr = new Float64Array(n0), pos = new Float64Array(n0 * 3);
  for (let i = 0; i < n0; i++) {
    P.getElement(i, v); J.getElement(i, j); Wt.getElement(i, w); pos.set(v, i * 3);
    for (let k = 0; k < 4; k++) { if (ang[j[k]] > 0) wl[i] += w[k]; else if (ang[j[k]] < 0) wr[i] += w[k]; }
  }
  // weld by position (UV seams split vertices) and build neighbours from the triangles
  const key = new Map(), weld = new Int32Array(n0);
  for (let i = 0; i < n0; i++) { const k = `${pos[i*3].toFixed(5)},${pos[i*3+1].toFixed(5)},${pos[i*3+2].toFixed(5)}`; if (!key.has(k)) key.set(k, key.size); weld[i] = key.get(k); }
  const nu = key.size, nb = Array.from({ length: nu }, () => new Set());
  const idx = p.getIndices().getArray();
  for (let t = 0; t < idx.length; t += 3) { const a = weld[idx[t]], b = weld[idx[t+1]], c = weld[idx[t+2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const uy = new Float64Array(nu), ul = new Float64Array(nu), ur = new Float64Array(nu), cnt = new Float64Array(nu);
  for (let i = 0; i < n0; i++) { const u = weld[i]; uy[u] = pos[i*3+1]; ul[u] += wl[i]; ur[u] += wr[i]; cnt[u]++; }
  for (let u = 0; u < nu; u++) { ul[u] /= cnt[u]; ur[u] /= cnt[u]; }
  const nbA = nb.map(s => [...s]);
  for (const arr of [ul, ur]) for (let it = 0; it < smoothIt; it++) {
    const nx = arr.slice();
    for (let u = 0; u < nu; u++) if (uy[u] > seamY && nbA[u].length) { let s = 0; for (const q of nbA[u]) s += arr[q]; nx[u] = s / nbA[u].length; }
    arr.set(nx);
  }
  for (let i = 0; i < n0; i++) {
    const u = weld[i]; let q = [pos[i*3], pos[i*3+1], pos[i*3+2]], qn = N ? N.getElement(i, []) : null;
    if (ul[u] > 1e-4) { q = rotZ(th * ul[u], pivL)(q); if (qn) qn = rotN(th * ul[u])(qn); }
    if (ur[u] > 1e-4) { q = rotZ(-th * ur[u], pivR)(q); if (qn) qn = rotN(-th * ur[u])(qn); }
    P.setElement(i, q); if (qn) N.setElement(i, qn);
    for (let d = 0; d < 3; d++) { min[d] = Math.min(min[d], q[d]); max[d] = Math.max(max[d], q[d]); }
  }
  p.setAttribute('JOINTS_0', null); p.setAttribute('WEIGHTS_0', null);
}
// re-centre x/z on the new bounding box (so normalize.mjs leaves it alone) and drop the skeleton
const cx = (min[0] + max[0]) / 2, cz = (min[2] + max[2]) / 2;
const scene = root.getDefaultScene() ?? root.listScenes()[0];
for (const nd of root.listNodes()) if (nd.getMesh()) {
  for (const p of nd.getMesh().listPrimitives()) fns.transformPrimitive(p, [1,0,0,0, 0,1,0,0, 0,0,1,0, -cx,-min[1],-cz,1]);
  nd.setSkin(null); nd.setMatrix([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  if (nd.getParentNode()) { nd.getParentNode().removeChild(nd); scene.addChild(nd); }
}
skin.dispose();
for (const a of root.listAnimations()) a.dispose();
for (const nd of root.listNodes()) if (!nd.getMesh()) nd.dispose();
await doc.transform(fns.prune());
await io.write(outPath, doc);
// fit: move the arm joints the same way, then shift with the mesh
const fit = JSON.parse(fs.readFileSync(fitPath, 'utf8'));
const J = fit.joints;
for (const k of ['LeftForeArm', 'LeftHand', 'LeftHandEnd']) if (J[k]) J[k] = rotZ(th, J.LeftArm)(J[k]);
if (J.RightArm) for (const k of ['RightForeArm', 'RightHand', 'RightHandEnd']) if (J[k]) J[k] = rotZ(-th, J.RightArm)(J[k]);
for (const k in J) J[k] = [J[k][0] - cx, J[k][1] - min[1], J[k][2] - cz].map(x => +x.toFixed(4));
fs.writeFileSync(outFit, JSON.stringify(fit, null, 1));
console.log(JSON.stringify({ arms: deg, shift: [-cx, -min[1], -cz], height: max[1] - min[1] }));

function invert(m) { // 4x4 column-major
  const a = m, inv = new Array(16);
  inv[0] = a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];
  inv[4] = -a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];
  inv[8] = a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];
  inv[12] = -a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
  inv[1] = -a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];
  inv[5] = a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];
  inv[9] = -a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];
  inv[13] = a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
  inv[2] = a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];
  inv[6] = -a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];
  inv[10] = a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];
  inv[14] = -a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
  inv[3] = -a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];
  inv[7] = a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];
  inv[11] = -a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];
  inv[15] = a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
  const det = a[0]*inv[0]+a[1]*inv[4]+a[2]*inv[8]+a[3]*inv[12];
  return inv.map(x => x / det);
}
