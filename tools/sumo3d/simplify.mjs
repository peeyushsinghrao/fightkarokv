// simplify.mjs — cut a dense image-to-3D model down to a triangle budget with meshoptimizer, keeping UV seams,
// texture coordinates and the silhouette (welds first, so the mesh is simplified as one surface).
// Usage: node simplify.mjs <in.glb> <out.glb> <target_tris> [--error=0.01]
import { MeshoptSimplifier } from 'meshoptimizer';
import { makeIO, stripDraco, fns, parseArgs } from './common.mjs';
const pos = process.argv.slice(2).filter(a => !a.startsWith('--'));
const args = parseArgs(process.argv.slice(2));
const [inp, out, target] = [pos[0], pos[1], +pos[2]];
const io = await makeIO(); const doc = await io.read(inp); stripDraco(doc);
const count = () => doc.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((a, p) => a + p.getIndices().getCount() / 3, 0);
const before = count();
await doc.transform(fns.weld());
const ratio = Math.min(1, target / count());
await doc.transform(fns.simplify({ simplifier: MeshoptSimplifier, ratio, error: +(args.error ?? 0.01), lockBorder: false }));
await doc.transform(fns.prune());
await io.write(out, doc);
console.log(JSON.stringify({ before, after: count(), ratio: +ratio.toFixed(4) }));
