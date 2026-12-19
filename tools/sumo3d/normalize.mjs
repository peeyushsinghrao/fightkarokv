// normalize.mjs — turn a static image-to-3D GLB (Meshy / Tripo / anything) into a clean, unrigged
// model in the fighters' space: +Y up, facing +Z, feet on y=0, centred on x/z, given height.
// Usage: node normalize.mjs <in.glb> <out.glb> [--height=1.75] [--yaw=0] (yaw in degrees, to turn it to face +Z)
import { makeIO, stripDraco, fns, parseArgs } from './common.mjs';
const [inPath, outPath] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const args = parseArgs(process.argv.slice(2));
if (!inPath || !outPath) throw new Error('usage: node normalize.mjs <in.glb> <out.glb> [--height=1.75] [--yaw=0]');
const H = +(args.height ?? 1.75), yaw = (+(args.yaw ?? 0)) * Math.PI / 180;
const io = await makeIO();
const doc = await io.read(inPath);
stripDraco(doc);
const root = doc.getRoot();
// drop anything that isn't geometry
for (const a of root.listAnimations()) a.dispose();
for (const s of root.listSkins()) s.dispose();
// bake every mesh node's world transform into its vertices, then hang the meshes off the scene root
const scene = root.getDefaultScene() ?? root.listScenes()[0];
const meshNodes = [];
scene.traverse(n => { if (n.getMesh()) meshNodes.push(n); });
for (const n of meshNodes) {
  const M = n.getWorldMatrix();
  for (const p of n.getMesh().listPrimitives()) fns.transformPrimitive(p, M);
  n.setMatrix([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  for (const a of p_attrs(n)) a.dispose?.();
  if (n.getParentNode()) { n.getParentNode().removeChild(n); scene.addChild(n); }
  n.setSkin(null);
}
function p_attrs(n) { const out = []; for (const p of n.getMesh().listPrimitives()) for (const s of ['JOINTS_0', 'WEIGHTS_0']) { const a = p.getAttribute(s); if (a) { p.setAttribute(s, null); out.push(a); } } return out; }
for (const n of root.listNodes()) if (!n.getMesh() && n.listChildren().length === 0) n.dispose();
// bounding box -> uniform scale to H, yaw, feet at 0, centre
let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
const prims = meshNodes.flatMap(n => n.getMesh().listPrimitives());
const cy = Math.cos(yaw), sy = Math.sin(yaw);
for (const p of prims) {
  const pos = p.getAttribute('POSITION'), v = [];
  for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; v[0] = x; v[2] = z; for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); } }
}
const s = H / (max[1] - min[1]);
const cx = (min[0] + max[0]) / 2, cz = (min[2] + max[2]) / 2;
const M = [ cy * s, 0, -sy * s, 0,  0, s, 0, 0,  sy * s, 0, cy * s, 0,  -cx * s, -min[1] * s, -cz * s, 1 ];
for (const p of prims) fns.transformPrimitive(p, M);
await doc.transform(fns.prune(), fns.dedup());
await io.write(outPath, doc);
console.log(JSON.stringify({ height: H, scale: s, meshes: meshNodes.length, primitives: prims.length, verts: prims.reduce((a, p) => a + p.getAttribute('POSITION').getCount(), 0) }));
