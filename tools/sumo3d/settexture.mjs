// settexture.mjs — swap a model's base-colour image (e.g. retexture.py output) and drop its metal/roughness map.
// Usage: node settexture.mjs <in.glb> <texture.png> <out.glb>
import fs from 'node:fs';
import { makeIO, stripDraco } from './common.mjs';
const [inp, texPath, out] = process.argv.slice(2);
const io = await makeIO(); const doc = await io.read(inp); stripDraco(doc);
for (const m of doc.getRoot().listMaterials()) {
  m.getBaseColorTexture()?.setImage(new Uint8Array(fs.readFileSync(texPath))).setMimeType('image/png');
  m.setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(0.6);
}
await io.write(out, doc);
