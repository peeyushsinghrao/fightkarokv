// Shared glTF I/O for the sumo3d pipeline (Draco + WebP aware).
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
export const { NodeIO, Document } = req('@gltf-transform/core');
export const { ALL_EXTENSIONS, KHRDracoMeshCompression, EXTTextureWebP } = req('@gltf-transform/extensions');
export const fns = req('@gltf-transform/functions');
export const sharp = req('sharp');
const draco3d = req('draco3dgltf');
export async function makeIO() {
  return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
  });
}
export function stripDraco(doc) {
  for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === 'KHR_draco_mesh_compression') e.dispose();
}
export const parseArgs = argv => Object.fromEntries(argv.filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
