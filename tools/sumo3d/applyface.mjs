// applyface.mjs — write face.py's result into a GLB: new vertex positions (.pos.npy) and textures.
//   node applyface.mjs <source.glb> <face-out-prefix> <out.glb>
import fs from 'node:fs';
import { makeIO, stripDraco } from './common.mjs';
const [src, pre, out] = process.argv.slice(2);
const io = await makeIO(); const doc = await io.read(src); stripDraco(doc);
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const buf = fs.readFileSync(pre + '.pos.npy'); const hl = buf.readUInt16LE(8); const arr = new Float32Array(buf.buffer.slice(buf.byteOffset + 10 + hl, buf.byteOffset + buf.length));
const P = prim.getAttribute('POSITION'); if (arr.length !== P.getCount() * 3) throw new Error('vertex count differs');
P.setArray(arr);
const mat = prim.getMaterial();
mat.getBaseColorTexture().setImage(fs.readFileSync(pre + '.base.png')).setMimeType('image/png');
if (mat.getNormalTexture() && fs.existsSync(pre + '.normal.png')) mat.getNormalTexture().setImage(fs.readFileSync(pre + '.normal.png')).setMimeType('image/png');
await io.write(out, doc);
console.log('wrote', out);
