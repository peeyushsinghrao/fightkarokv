// assemble.mjs — put a rig.py-skinned model onto the real fighter skeleton (Nitin's 22 bones and 22 clips),
// so every move, super and entrance animates it exactly like a built-in fighter.
//  - bone rest rotations stay Nitin's (the game's procedural poses and clips assume them);
//  - bone offsets (lengths, hip/shoulder width) take the model's own proportions from the fit;
//  - inverse bind matrices come from the fit pose, so the mesh can be in any pose (A-pose, arms down...);
//  - the Hips translation keys are scaled to the new hip height so feet stay on the floor.
// Usage: node assemble.mjs <skinned.glb> <fit.json> <base fighter.glb> <out.glb> [--tex=2048] [--name=sumo_sonii] [--quality=86]
import { makeIO, stripDraco, fns, sharp, parseArgs, KHRDracoMeshCompression, EXTTextureWebP } from './common.mjs';
import fs from 'node:fs';
import { JOINTS, AIM, completeFit } from './skeleton.mjs';
const pos = process.argv.slice(2).filter(a => !a.startsWith('--'));
const args = parseArgs(process.argv.slice(2));
const [skinnedPath, fitPath, basePath, outPath] = pos;
if (!outPath) throw new Error('usage: node assemble.mjs <skinned.glb> <fit.json> <base.glb> <out.glb> [--tex=2048]');
const TEX = +(args.tex ?? 2048), NAME = args.name ?? 'sumo_sonii', QUALITY = +(args.quality ?? 86);
const FIT = JSON.parse(fs.readFileSync(fitPath, 'utf8'));
const P = completeFit(FIT);
// "turn": { joint: degrees about +Y } = how far that part is turned in the source model (e.g. a head looking
// sideways, as in the picture). It goes into the bind pose, so in the game the part faces forward again.
const TURN = FIT.turn ?? {};

// --- tiny vector / quaternion helpers ([x,y,z], [x,y,z,w]) ---
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const norm = a => scl(a, 1 / (len(a) || 1));
const qmul = (a, b) => [a[3]*b[0] + a[0]*b[3] + a[1]*b[2] - a[2]*b[1], a[3]*b[1] - a[0]*b[2] + a[1]*b[3] + a[2]*b[0], a[3]*b[2] + a[0]*b[1] - a[1]*b[0] + a[2]*b[3], a[3]*b[3] - a[0]*b[0] - a[1]*b[1] - a[2]*b[2]];
const qinv = q => [-q[0], -q[1], -q[2], q[3]];
const qrot = (q, v) => { const r = qmul(qmul(q, [v[0], v[1], v[2], 0]), qinv(q)); return [r[0], r[1], r[2]]; };
const qnorm = q => { const l = Math.hypot(...q); return q.map(x => x / l); };
function qfromto(a, b) { // shortest rotation taking direction a to direction b
  a = norm(a); b = norm(b);
  const d = a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  if (d < -0.999999) { let ax = [0, -a[2], a[1]]; if (len(ax) < 1e-6) ax = [-a[2], 0, a[0]]; ax = norm(ax); return [ax[0], ax[1], ax[2], 0]; }
  const c = [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
  return qnorm([c[0], c[1], c[2], 1 + d]);
}
function invTR(t, q) { // inverse of [rotation q, translation t] as a column-major 4x4
  const qi = qinv(q), ti = scl(qrot(qi, t), -1);
  const [x, y, z, w] = qi;
  return [1 - 2*(y*y + z*z), 2*(x*y + z*w), 2*(x*z - y*w), 0,
          2*(x*y - z*w), 1 - 2*(x*x + z*z), 2*(y*z + x*w), 0,
          2*(x*z + y*w), 2*(y*z - x*w), 1 - 2*(x*x + y*y), 0,
          ti[0], ti[1], ti[2], 1];
}

const io = await makeIO();
const base = await io.read(basePath); stripDraco(base);
const R = base.getRoot();
const skin = R.listSkins()[0];
const nodes = Object.fromEntries(skin.listJoints().map(n => [n.getName(), n]));
for (const n of JOINTS) if (!nodes[n]) throw new Error(`base model has no joint ${n}`);
const hipsRestY = nodes.Hips.getTranslation()[1];

// --- solve new rest offsets + the fit pose (world rotation of every joint when the mesh was made) ---
const FREE = new Set(['LeftUpLeg', 'RightUpLeg', 'Spine', 'LeftShoulder', 'RightShoulder', 'Neck']); // placed directly from the fit
const T = {}, Wq = {};
const parentQ = n => { const p = nodes[n].getParentNode(); return p && Wq[p.getName()] ? Wq[p.getName()] : (p ? p.getWorldRotation?.() ?? [0, 0, 0, 1] : [0, 0, 0, 1]); };
const rigRootQ = nodes.Hips.getParentNode() ? nodes.Hips.getParentNode().getWorldRotation() : [0, 0, 0, 1];
function solve(n) {
  const node = nodes[n], par = node.getParentNode()?.getName();
  const pq = n === 'Hips' ? rigRootQ : Wq[par];
  if (n === 'Hips') T[n] = P.Hips;
  else if (FREE.has(n)) T[n] = qrot(qinv(pq), sub(P[n], P[par]));
  else T[n] = scl(norm(node.getTranslation()), len(sub(P[n], P[par])));
  let q = qmul(pq, node.getRotation());
  const a = AIM[n];
  // aim this bone at its chain child, unless it only has FREE children (Hips, Spine2 keep their rest turn)
  if (a && !FREE.has(a)) {
    const child = nodes[a];
    const dirLocal = child ? norm(child.getTranslation()) : [0, 1, 0];
    q = qmul(qfromto(qrot(q, dirLocal), sub(P[a], P[n])), q);
  }
  if (TURN[n]) { const h = TURN[n] * Math.PI / 360; q = qmul([0, Math.sin(h), 0, Math.cos(h)], q); }
  Wq[n] = qnorm(q);
  for (const c of node.listChildren()) if (nodes[c.getName()]) solve(c.getName());
}
solve('Hips');

// --- move the rest offsets onto the skeleton, scale Hips translation keys ---
for (const n of JOINTS) nodes[n].setTranslation(T[n]);
const k = P.Hips[1] / hipsRestY;
const done = new Set();
for (const anim of R.listAnimations()) for (const ch of anim.listChannels()) {
  if (ch.getTargetNode() !== nodes.Hips || ch.getTargetPath() !== 'translation') continue;
  const out = ch.getSampler().getOutput();
  if (done.has(out)) continue; done.add(out);
  const arr = out.getArray().slice(); for (let i = 0; i < arr.length; i++) arr[i] *= k;
  out.setArray(arr);
}
const ibm = new Float32Array(JOINTS.length * 16);
skin.listJoints().forEach((n, i) => ibm.set(invTR(P[n.getName()], Wq[n.getName()]), i * 16));
const ibmAcc = base.createAccessor().setType('MAT4').setArray(ibm).setBuffer(R.listBuffers()[0]);
skin.getInverseBindMatrices()?.dispose(); skin.setInverseBindMatrices(ibmAcc);

// --- swap the base fighter's meshes for the new one ---
const src = await io.read(skinnedPath); stripDraco(src);
const sSkin = src.getRoot().listSkins()[0];
const sNames = sSkin.listJoints().map(n => n.getName());
const remap = sNames.map(nm => skin.listJoints().findIndex(n => n.getName() === nm));
if (remap.some(i => i < 0)) throw new Error('skinned model has joints the base fighter lacks: ' + sNames.filter((_, i) => remap[i] < 0));
const meshNode = R.listNodes().find(n => n.getMesh() && n.getSkin());
const oldMesh = meshNode.getMesh();
const mesh = base.createMesh(NAME);
const buf = R.listBuffers()[0];
const texCache = new Map();
async function copyTexture(t) {
  if (!t) return null;
  if (texCache.has(t)) return texCache.get(t);
  let img = sharp(Buffer.from(t.getImage()));
  const meta = await img.metadata();
  if (Math.max(meta.width, meta.height) > TEX) img = img.resize(TEX, TEX, { fit: 'inside', kernel: 'lanczos3' });
  const out = base.createTexture(`${NAME}_${texCache.size}`).setMimeType('image/webp').setImage(new Uint8Array(await img.webp({ quality: QUALITY }).toBuffer()));
  texCache.set(t, out); return out;
}
let mi = 0;
for (const sm of src.getRoot().listMeshes()) for (const sp of sm.listPrimitives()) {
  const p = base.createPrimitive();
  for (const sem of ['POSITION', 'NORMAL', 'TEXCOORD_0', 'WEIGHTS_0']) {
    const a = sp.getAttribute(sem); if (!a) continue;
    p.setAttribute(sem, base.createAccessor().setType(a.getType()).setArray(a.getArray().slice()).setNormalized(a.getNormalized()).setBuffer(buf));
  }
  const j = sp.getAttribute('JOINTS_0'), ja = j.getArray(), jo = new Uint8Array(ja.length);
  for (let i = 0; i < ja.length; i++) jo[i] = remap[ja[i]];
  p.setAttribute('JOINTS_0', base.createAccessor().setType('VEC4').setArray(jo).setBuffer(buf));
  p.setIndices(base.createAccessor().setType('SCALAR').setArray(new Uint32Array(sp.getIndices().getArray())).setBuffer(buf));
  const sMat = sp.getMaterial();
  // the game's material pass styles materials by name: "outfit" in it gives the matte look of the built-in
  // fighters' bodies (roughness .88, low reflections); "AvatarBody" would make baked-photo skin look shiny and pale
  // double-sided: image-to-3D meshes have small holes and thin flaps that would otherwise show through
  const m = base.createMaterial(`${NAME}_outfit_skin${mi ? '_' + mi : ''}`).setRoughnessFactor(0.88).setMetallicFactor(0).setDoubleSided(args.singleSided ? false : true); // a closed (clean) mesh can cull back faces, so skin pressed into skin never shows its dark inside
  if (sMat) {
    m.setBaseColorFactor(sMat.getBaseColorFactor());
    const bt = await copyTexture(sMat.getBaseColorTexture()); if (bt) m.setBaseColorTexture(bt);
    const nt = await copyTexture(sMat.getNormalTexture()); if (nt) m.setNormalTexture(nt);
  }
  p.setMaterial(m); mesh.addPrimitive(p); mi++;
}
meshNode.setMesh(mesh).setName(NAME);
oldMesh.dispose();
await base.transform(fns.prune(), fns.dedup());
base.createExtension(EXTTextureWebP).setRequired(true);
base.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({ method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER });
await io.write(outPath, base);
const tris = mesh.listPrimitives().reduce((a, p) => a + p.getIndices().getCount() / 3, 0);
console.log(JSON.stringify({ out: outPath, bytes: fs.statSync(outPath).size, tris, hipsHeight: +P.Hips[1].toFixed(3), hipsKeyScale: +k.toFixed(3), textures: texCache.size }));
