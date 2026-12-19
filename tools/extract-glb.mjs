import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import fs from 'node:fs';
const [,, glb, outDir] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression, EXTTextureWebP]).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(glb);
const root = doc.getRoot();
console.log('materials', root.listMaterials().map(m => m.getName()));
for (const m of root.listMaterials()) {
  const bt = m.getBaseColorTexture(); console.log(' mat', m.getName(), 'base', bt?.getName(), bt?.getMimeType(), 'color', m.getBaseColorFactor().map(x=>+x.toFixed(2)), 'rough', m.getRoughnessFactor(), 'metal', m.getMetallicFactor(), 'emis', m.getEmissiveFactor(), 'alpha', m.getAlphaMode());
}
for (const t of root.listTextures()) { const img = t.getImage(); const f = `${outDir}/${t.getName()||'tex'}.webp`; fs.writeFileSync(f, img); console.log(' tex', t.getName(), t.getSize(), img.length); }
for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) console.log(' prim', mesh.getName(), 'verts', p.getAttribute('POSITION').getCount(), 'attrs', p.listSemantics().join(','), 'mat', p.getMaterial()?.getName());
console.log('anims', root.listAnimations().length, 'skins', root.listSkins().length);
