// bake-staff.mjs - build a staff fighter GLB from a base scan + a face photo.
//   node bake-staff.mjs <base.glb> <spec.json> <out.glb> [--tex 2048|1024]
// 1. recolours the outfit by colour class (polo / trousers / shoes) and matches skin tone to the photo
// 2. projects the photo onto the FRONT of the head mesh through the mesh's own UVs (planar bake)
// 3. re-encodes the GLB (Draco + WebP like the originals). Skeleton and the 20+ animation clips are untouched.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';

const [, , basePath, specPath, outPath, ...rest] = process.argv;
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const B = spec.bake;
const specDir = path.dirname(path.resolve(specPath));

// ---------- colour helpers ----------
const rgb2hsv = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx]; };
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const clamp = (x, a = 0, b = 255) => (x < a ? a : x > b ? b : x);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- load GLB ----------
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression, EXTTextureWebP]).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(basePath);
const root = doc.getRoot();
const prim = root.listMeshes()[0].listPrimitives()[0];
const mat = prim.getMaterial();
const colorTex = mat.getBaseColorTexture();
const skin = root.listSkins()[0];
const joints = skin.listJoints().map(j => j.getName());
const headIdx = joints.indexOf('Head'), neckIdx = joints.indexOf('Neck');

const dec = await sharp(Buffer.from(colorTex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = dec.info.width, H = dec.info.height, px = dec.data; // RGBA
console.log(`base texture ${W}x${H}`);

// ---------- 1. photo prep ----------
const P = B.photo;
const photoMeta = await sharp(path.resolve(specDir, P.file)).metadata();
const crop = P.crop; // [left, top, width, height] in source px
const PW = 400;
let photoBuf = await sharp(path.resolve(specDir, P.file)).extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] })
  .resize(PW, PW, { kernel: 'lanczos3' }).median(3).blur(0.9).modulate({ saturation: P.saturation ?? 1.05, brightness: P.brightness ?? 1.0 }).linear(P.contrast ?? 1.0, P.offset ?? 0).sharpen({ sigma: 1.3, m1: 1.0, m2: 2.5 }).removeAlpha().raw().toBuffer();
for (let i = 0; i < PW * PW; i++) { const r = photoBuf[i * 3], g = photoBuf[i * 3 + 1], b = photoBuf[i * 3 + 2]; const v = Math.max(r, g, b) / 255; if (v < 0.4) { const k = 0.75 * (1 - v / 0.4), m = (r + g + b) / 3; photoBuf[i * 3] = r + (m - r) * k; photoBuf[i * 3 + 1] = g + (m - g) * k; photoBuf[i * 3 + 2] = b + (m - b) * k; } }
const photoAt = (x, y) => { // bilinear, local 400x400 coords
  x = clamp(x, 0, PW - 1.001); y = clamp(y, 0, PW - 1.001); const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0; const o = [0, 0, 0];
  for (let c = 0; c < 3; c++) { const a = photoBuf[(y0 * PW + x0) * 3 + c], b = photoBuf[(y0 * PW + x0 + 1) * 3 + c], d = photoBuf[((y0 + 1) * PW + x0) * 3 + c], e = photoBuf[((y0 + 1) * PW + x0 + 1) * 3 + c]; o[c] = (a * (1 - fx) + b * fx) * (1 - fy) + (d * (1 - fx) + e * fx) * fy; }
  return o;
};
// mean skin colour of the photo (cheek patches, local coords) -> target skin tone
const cheeks = P.skinPatches.map(([x, y, r]) => { let s = [0, 0, 0], n = 0; for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { const c = photoAt(x + i, y + j); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++; } return s.map(v => v / n); });
const skinTarget = P.skinTone ?? [0, 1, 2].map(c => cheeks.reduce((a, b) => a + b[c], 0) / cheeks.length);
console.log('photo skin tone', skinTarget.map(Math.round));

// ---------- 2. recolour the base atlas ----------
const C = B.outfit;
const top = hex(C.top), bottom = hex(C.bottom), shoes = hex(C.shoes);
// measure source classes first so shading is preserved relative to each class mean
const acc = { navy: [0, 0], trouser: [0, 0], skin: [0, 0, 0, 0] };
const cls = new Uint8Array(W * H); // 0 other,1 top,2 bottom,3 skin,4 shoe/white,5 hair
for (let i = 0; i < W * H; i++) {
  const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]; const [h, s, v] = rgb2hsv(r, g, b);
  let k = 0;
  if (v < 0.2) k = 5;
  else if (h > 195 && h < 275 && s > 0.22) k = 1;
  else if (h >= 5 && h < 38 && s > 0.16 && v > 0.58) k = 3;
  else if (s < 0.13 && v > 0.55) k = 4;
  else if (h >= 15 && h < 75 && s < 0.42 && v < 0.66) k = 2;
  cls[i] = k;
  if (k === 1) { acc.navy[0] += v; acc.navy[1]++; }
  else if (k === 2) { acc.trouser[0] += v; acc.trouser[1]++; }
  else if (k === 3) { acc.skin[0] += r; acc.skin[1] += g; acc.skin[2] += b; acc.skin[3]++; }
}
const vNavy = acc.navy[0] / Math.max(1, acc.navy[1]), vTr = acc.trouser[0] / Math.max(1, acc.trouser[1]);
const skinSrc = [acc.skin[0] / acc.skin[3], acc.skin[1] / acc.skin[3], acc.skin[2] / acc.skin[3]];
console.log('class pixels', { top: acc.navy[1], bottom: acc.trouser[1], skin: acc.skin[3] }, 'vNavy', vNavy.toFixed(2), 'vTr', vTr.toFixed(2), 'skinSrc', skinSrc.map(Math.round));
for (let i = 0; i < W * H; i++) {
  const k = cls[i]; if (!k) continue;
  const o = i * 4, r = px[o], g = px[o + 1], b = px[o + 2], [, , v] = rgb2hsv(r, g, b);
  let t;
  if (k === 1) { const f = clamp(v / vNavy, 0.55, 1.5); t = top.map(c => clamp(c * f)); }
  else if (k === 2) { const f = clamp(v / vTr, 0.55, 1.6); t = bottom.map(c => clamp(c * f)); }
  else if (k === 3) t = [0, 1, 2].map(c => clamp(px[o + c] * skinTarget[c] / skinSrc[c]));
  else if (k === 4) { const f = clamp(v * 1.0, 0.25, 1); t = shoes.map(c => clamp(c * f)); }
  else continue;
  px[o] = t[0]; px[o + 1] = t[1]; px[o + 2] = t[2];
}

// ---------- 3. project the photo onto the head front ----------
const pos = prim.getAttribute('POSITION'), uvA = prim.getAttribute('TEXCOORD_0'), idx = prim.getIndices(), J = prim.getAttribute('JOINTS_0'), Wt = prim.getAttribute('WEIGHTS_0');
const nV = pos.getCount();
const P3 = new Float32Array(nV * 3), UV = new Float32Array(nV * 2), isHead = new Uint8Array(nV);
{ const v = [0, 0, 0], u = [0, 0], a = [0, 0, 0, 0], w = [0, 0, 0, 0]; for (let i = 0; i < nV; i++) { pos.getElement(i, v); P3.set(v, i * 3); uvA.getElement(i, u); UV.set(u, i * 2); J.getElement(i, a); Wt.getElement(i, w); let b = 0; for (let k = 1; k < 4; k++) if (w[k] > w[b]) b = k; isHead[i] = (a[b] === headIdx || a[b] === neckIdx) && v[1] > B.map.neckMinY ? 1 : 0; } }
// ---- v2 head pipeline ----
const Pn = new Float32Array(P3); // warped copy; the photo projection keeps using the ORIGINAL positions so the texture follows the surface
const isHair = new Uint8Array(nV);
for (let i = 0; i < nV; i++) { if (!isHead[i]) continue; const tx = Math.min(W - 1, Math.max(0, Math.round(UV[i * 2] * W))), ty = Math.min(H - 1, Math.max(0, Math.round(UV[i * 2 + 1] * H))); const o = (ty * W + tx) * 4; const [, , vv] = rgb2hsv(px[o], px[o + 1], px[o + 2]); if (vv < 0.3 && P3[i * 3 + 1] > 1.575) isHair[i] = 1; }
// weld seam duplicates: vertices at the same position must share flags or the warp tears the mesh at UV seams
{ const key = i => Math.round(P3[i * 3] * 1e5) + ',' + Math.round(P3[i * 3 + 1] * 1e5) + ',' + Math.round(P3[i * 3 + 2] * 1e5); const groups = new Map();
  for (let i = 0; i < nV; i++) { const k = key(i); (groups.get(k) || groups.set(k, []).get(k)).push(i); }
  for (const g of groups.values()) if (g.length > 1) { const h = g.some(i => isHair[i]) ? 1 : 0, hd = g.some(i => isHead[i]) ? 1 : 0; for (const i of g) { isHair[i] = h; isHead[i] = hd; } } }
const WP = B.warp || {};
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// diffused hair weight: colour says "hair", geometry says "above the hairline"; then smooth over mesh adjacency so displacement has no cliffs
const hw = new Float32Array(nV);
{
  const key = i => Math.round(P3[i * 3] * 1e5) + ',' + Math.round(P3[i * 3 + 1] * 1e5) + ',' + Math.round(P3[i * 3 + 2] * 1e5);
  const gidOf = new Int32Array(nV); const gmap = new Map(); let ng = 0;
  for (let i = 0; i < nV; i++) { const k = key(i); let g = gmap.get(k); if (g === undefined) { g = ng++; gmap.set(k, g); } gidOf[i] = g; }
  const w0 = new Float32Array(ng), headG = new Uint8Array(ng), ys = new Float32Array(ng);
  for (let i = 0; i < nV; i++) { const g = gidOf[i]; if (isHead[i]) headG[g] = 1; ys[g] = P3[i * 3 + 1]; if (isHair[i] || P3[i * 3 + 1] > (WP.hairTopY ?? 1.705)) w0[g] = 1; }
  const nb = Array.from({ length: ng }, () => new Set());
  for (let t = 0; t < idx.getCount(); t += 3) { const g = [gidOf[idx.getScalar(t)], gidOf[idx.getScalar(t + 1)], gidOf[idx.getScalar(t + 2)]]; for (const x of g) for (const y of g) if (x !== y) nb[x].add(y); }
  let cur = w0;
  for (let pass = 0; pass < (WP.smoothPasses ?? 6); pass++) { const nx = new Float32Array(ng); for (let g = 0; g < ng; g++) { if (!headG[g]) continue; let sum = cur[g], n = 1; for (const h of nb[g]) if (headG[h]) { sum += cur[h]; n++; } nx[g] = 0.4 * cur[g] + 0.6 * sum / n; } cur = nx; }
  for (let i = 0; i < nV; i++) hw[i] = isHead[i] ? Math.min(1, cur[gidOf[i]] * 1.25) * sstep(1.57, 1.62, P3[i * 3 + 1]) : 0; // diffused hair weight
}
{
  const zc = B.headCenterZ;
  for (let i = 0; i < nV; i++) {
    if (!isHead[i]) continue;
    let x = P3[i * 3], y = P3[i * 3 + 1], z = P3[i * 3 + 2];
    const wBlend = sstep(1.46, 1.54, y); // do not distort the neck
    const h = hw[i], f = 1 - h;
    // hair: pull in toward the skull, flatten the crown, bring the quiff back
    const rl = Math.hypot(x, z - zc) || 1, shrink = (WP.hairShrink ?? 0.011) * h;
    x -= (x / rl) * shrink; z -= ((z - zc) / rl) * shrink;
    const crown = WP.crownY ?? 1.69; if (y > crown) y -= (y - crown) * (WP.crownFlatten ?? 0.30) * h;
    if (z > 0.06 && y > 1.68) { z -= (WP.quiffBack ?? 0.018) * h; y -= 0.006 * h; }
    // face: narrower jaw, longer chin, hollower cheeks
    const jaw = sstep(1.64, 1.53, y);
    x *= 1 - (WP.jawNarrow ?? 0.075) * jaw * wBlend * f;
    y -= (WP.chinDrop ?? 0.010) * sstep(1.58, 1.50, y) * wBlend * f;
    const cheek = sstep(1.50, 1.56, y) * (1 - sstep(1.60, 1.64, y));
    if (Math.abs(x) > 0.035) z -= (WP.cheekHollow ?? 0.004) * cheek * wBlend * f;
    Pn[i * 3] = x; Pn[i * 3 + 1] = y; Pn[i * 3 + 2] = z;
  }
}
const M = B.map; // render-space landmark mapping (see header of spec)
const pxPerM = M.pxPerM, cx = M.cx, cy = M.cy, y0 = M.y0;
// photo landmark rows (local 400px) <-> render rows (700x900 head view)
const pr = M.photoRows, rr = M.renderRows; // arrays, ascending in y
const invRow = ry => { // render y -> photo y (piecewise linear, extrapolate at ends)
  let i = 0; while (i < rr.length - 2 && ry > rr[i + 1]) i++;
  return pr[i] + (ry - rr[i]) * (pr[i + 1] - pr[i]) / (rr[i + 1] - rr[i]);
};
const proj = (X, Y) => { const rx = cx + X * pxPerM, ry = cy - (Y - y0) * pxPerM; return [M.photoEyeX + (rx - M.renderEyeX) / M.xScale, invRow(ry)]; };
let painted = 0;
const skinFill = (P.skinTone ?? skinTarget).map(Math.round);
const rasterTri = (a, b, c, fn) => { const U = [[UV[a * 2] * W, UV[a * 2 + 1] * H], [UV[b * 2] * W, UV[b * 2 + 1] * H], [UV[c * 2] * W, UV[c * 2 + 1] * H]]; const minx = Math.floor(Math.min(U[0][0], U[1][0], U[2][0])) - 2, maxx = Math.ceil(Math.max(U[0][0], U[1][0], U[2][0])) + 2, miny = Math.floor(Math.min(U[0][1], U[1][1], U[2][1])) - 2, maxy = Math.ceil(Math.max(U[0][1], U[1][1], U[2][1])) + 2; const den = (U[1][1] - U[2][1]) * (U[0][0] - U[2][0]) + (U[2][0] - U[1][0]) * (U[0][1] - U[2][1]); if (Math.abs(den) < 1e-9) return; for (let y = Math.max(0, miny); y <= Math.min(H - 1, maxy); y++) for (let x = Math.max(0, minx); x <= Math.min(W - 1, maxx); x++) { const sx = x + .5, sy = y + .5; const l0 = ((U[1][1] - U[2][1]) * (sx - U[2][0]) + (U[2][0] - U[1][0]) * (sy - U[2][1])) / den, l1 = ((U[2][1] - U[0][1]) * (sx - U[2][0]) + (U[0][0] - U[2][0]) * (sy - U[2][1])) / den, l2 = 1 - l0 - l1; if (l0 < -.06 || l1 < -.06 || l2 < -.06) continue; fn(x, y, l0, l1, l2); } };
for (let t = 0; t < idx.getCount(); t += 3) { const a = idx.getScalar(t), b = idx.getScalar(t + 1), c = idx.getScalar(t + 2); if (!(isHead[a] && isHead[b] && isHead[c])) continue; const my = (P3[a * 3 + 1] + P3[b * 3 + 1] + P3[c * 3 + 1]) / 3, mz = (P3[a * 3 + 2] + P3[b * 3 + 2] + P3[c * 3 + 2]) / 3; const hairVerts = (hw[a] > 0.5) + (hw[b] > 0.5) + (hw[c] > 0.5); const mx = (P3[a * 3] + P3[b * 3] + P3[c * 3]) / 3; const sideOK = hairVerts < 2 && my < (M.sideFillY ?? 1.665) && mz > B.headCenterZ - 0.03 && !(Math.abs(mx) > 0.082 && mz < 0.03); if (!sideOK && (my > M.fillBelowY || mz < B.headCenterZ - 0.02)) continue; rasterTri(a, b, c, (x, y) => { const o = (y * W + x) * 4; const k = 0.9 + 0.2 * (px[o] / 255); px[o] = skinFill[0] * k; px[o + 1] = skinFill[1] * k; px[o + 2] = skinFill[2] * k; }); }
const tri = [0, 0, 0];
for (let t = 0; t < idx.getCount(); t += 3) {
  const a = idx.getScalar(t), b = idx.getScalar(t + 1), c = idx.getScalar(t + 2);
  if (!(isHead[a] && isHead[b] && isHead[c])) continue;
  const A = [P3[a * 3], P3[a * 3 + 1], P3[a * 3 + 2]], Bv = [P3[b * 3], P3[b * 3 + 1], P3[b * 3 + 2]], Cv = [P3[c * 3], P3[c * 3 + 1], P3[c * 3 + 2]];
  const e1 = [Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]], e2 = [Cv[0] - A[0], Cv[1] - A[1], Cv[2] - A[2]];
  let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const nl = Math.hypot(...n) || 1; n = n.map(x => x / nl);
  // winding may be flipped: use the sign that points away from the head centre
  const mid = [(A[0] + Bv[0] + Cv[0]) / 3, (A[1] + Bv[1] + Cv[1]) / 3, (A[2] + Bv[2] + Cv[2]) / 3];
  const out = [mid[0], 0, mid[2] - B.headCenterZ]; if (n[0] * out[0] + n[2] * out[2] < 0) n = n.map(x => -x);
  const nz = n[2]; if (nz < M.minNz) continue;
  if (mid[1] < M.chinY - 0.02 || mid[1] > M.topY + 0.01) continue;
  const U = [[UV[a * 2] * W, UV[a * 2 + 1] * H], [UV[b * 2] * W, UV[b * 2 + 1] * H], [UV[c * 2] * W, UV[c * 2 + 1] * H]];
  const minx = Math.floor(Math.min(U[0][0], U[1][0], U[2][0])) - 2, maxx = Math.ceil(Math.max(U[0][0], U[1][0], U[2][0])) + 2;
  const miny = Math.floor(Math.min(U[0][1], U[1][1], U[2][1])) - 2, maxy = Math.ceil(Math.max(U[0][1], U[1][1], U[2][1])) + 2;
  const den = (U[1][1] - U[2][1]) * (U[0][0] - U[2][0]) + (U[2][0] - U[1][0]) * (U[0][1] - U[2][1]); if (Math.abs(den) < 1e-9) continue;
  for (let y = Math.max(0, miny); y <= Math.min(H - 1, maxy); y++) for (let x = Math.max(0, minx); x <= Math.min(W - 1, maxx); x++) {
    const sx = x + 0.5, sy = y + 0.5;
    const l0 = ((U[1][1] - U[2][1]) * (sx - U[2][0]) + (U[2][0] - U[1][0]) * (sy - U[2][1])) / den;
    const l1 = ((U[2][1] - U[0][1]) * (sx - U[2][0]) + (U[0][0] - U[2][0]) * (sy - U[2][1])) / den;
    const l2 = 1 - l0 - l1; const e = -0.06; if (l0 < e || l1 < e || l2 < e) continue;
    const X = l0 * A[0] + l1 * Bv[0] + l2 * Cv[0], Y = l0 * A[1] + l1 * Bv[1] + l2 * Cv[1];
    const [lx, ly] = proj(X, Y);
    const col = photoAt(lx, ly);
    const E = M.mask; const ed = Math.hypot((lx - E.cx) / E.rx, (ly - E.cy) / E.ry); const em = 1 - smooth(1 - E.feather, 1, ed);
    // feather: strongest on the front, fading to the sides and at top/bottom limits
    let al = em * smooth(M.hairlineY - 12, M.hairlineY + 8, ly) * smooth(M.minNz, M.fullNz, nz) * smooth(M.chinY - 0.02, M.chinY + 0.025, Y) * (1 - smooth(M.topY - 0.03, M.topY + 0.005, Y));
    if (al <= 0.01) continue;
    const o = (y * W + x) * 4; px[o] = px[o] * (1 - al) + col[0] * al; px[o + 1] = px[o + 1] * (1 - al) + col[1] * al; px[o + 2] = px[o + 2] * (1 - al) + col[2] * al; painted++;
  }
}
console.log('face texels painted', painted);

// ---------- 3b. commit the warped head, build 3D glasses ----------
{ const v = [0, 0, 0]; for (let i = 0; i < nV; i++) if (isHead[i]) { v[0] = Pn[i * 3]; v[1] = Pn[i * 3 + 1]; v[2] = Pn[i * 3 + 2]; pos.setElement(i, v); } }
const G = B.glasses;
if (G) {
  const worldFromPhoto = (lx, ly) => { // inverse of proj(): photo-local px -> model X,Y
    const rx = M.renderEyeX + (lx - M.photoEyeX) * M.xScale; let i = 0; while (i < pr.length - 2 && ly > pr[i + 1]) i++;
    const ry = rr[i] + (ly - pr[i]) * (rr[i + 1] - rr[i]) / (pr[i + 1] - pr[i]);
    return [(rx - cx) / pxPerM, y0 - (ry - cy) / pxPerM];
  };
  const zAt = (X, Y, r = 0.014) => { let best = -1e9; for (let i = 0; i < nV; i++) { if (!isHead[i] || isHair[i]) continue; const dx = Pn[i * 3] - X, dy = Pn[i * 3 + 1] - Y; if (dx * dx + dy * dy < r * r && Pn[i * 3 + 2] > best) best = Pn[i * 3 + 2]; } return best; };
  const earAt = sgn => { let best = null; for (let i = 0; i < nV; i++) { if (!isHead[i] || Math.sign(Pn[i * 3]) !== sgn) continue; const y = Pn[i * 3 + 1]; if (y < G.earY - 0.012 || y > G.earY + 0.012) continue; if (!best || Math.abs(Pn[i * 3]) > Math.abs(best[0])) best = [Pn[i * 3], y, Pn[i * 3 + 2]]; } return best; };
  const gp = [], gn = [], gi = [];
  const addBar = (p0, p1, th, dep) => { // oriented thin box between two points
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]; const L = Math.hypot(...d) || 1e-6; const ax = d.map(x => x / L);
    let up = Math.abs(ax[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
    let u = [ax[1] * up[2] - ax[2] * up[1], ax[2] * up[0] - ax[0] * up[2], ax[0] * up[1] - ax[1] * up[0]]; const ul = Math.hypot(...u) || 1; u = u.map(x => x / ul);
    const w = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]];
    const hu = th / 2, hw = dep / 2; const corners = []; for (const e of [0, 1]) for (const a of [-1, 1]) for (const b of [-1, 1]) { const c = e ? p1 : p0; corners.push([c[0] + u[0] * a * hu + w[0] * b * hw, c[1] + u[1] * a * hu + w[1] * b * hw, c[2] + u[2] * a * hu + w[2] * b * hw]); }
    const faces = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
    for (const q of faces) { const base = gp.length / 3; const A = corners[q[0]], Bq = corners[q[1]], C = corners[q[2]]; const e1 = [Bq[0] - A[0], Bq[1] - A[1], Bq[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const nl = Math.hypot(...n) || 1; n = n.map(x => x / nl);
      for (const k of q) { gp.push(...corners[k]); gn.push(...n); } gi.push(base, base + 1, base + 2, base, base + 2, base + 3); }
  };
  const rim = G.rim ?? 0.0028, depth = G.depth ?? 0.0035, lift = G.lift ?? 0.004;
  // temple arms only: start at the OUTER corner of each baked lens, run back to the top of the ear
  const eyes = [G.lensL, G.lensR].map(([lx, ly]) => worldFromPhoto(lx, ly)).sort((p, q) => p[0] - q[0]);
  for (const [[X, Y], sgn] of [[eyes[0], -1], [eyes[1], 1]]) {
    const ox = X + sgn * (G.w / 2), oy = Y + (G.armDy ?? 0.004);
    const corner = [ox, oy, zAt(ox, oy) + lift];
    const ear = earAt(sgn); if (!ear) continue;
    const mid = [corner[0] + sgn * 0.006, corner[1], corner[2] - 0.016];
    addBar(corner, mid, rim, depth); addBar(mid, [ear[0] + sgn * 0.002, ear[1] + 0.004, ear[2] + 0.014], rim, depth);
    addBar([corner[0] - sgn * 0.004, corner[1] + 0.003, corner[2] + 0.001], [corner[0] + sgn * 0.002, corner[1] - 0.003, corner[2] + 0.001], rim * 2.2, depth * 1.4); // hinge
  }
  const nG = gp.length / 3, headJoint = headIdx;
  const buf = doc.getRoot().listBuffers()[0];
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const joints = new Uint16Array(nG * 4); const weights = new Float32Array(nG * 4); for (let i = 0; i < nG; i++) { joints[i * 4] = headJoint; weights[i * 4] = 1; }
  const gmat = doc.createMaterial('glasses').setBaseColorFactor(G.color ?? [0.07, 0.07, 0.08, 1]).setRoughnessFactor(0.35).setMetallicFactor(0.4);
  const prim2 = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', new Float32Array(gp))).setAttribute('NORMAL', acc('VEC3', new Float32Array(gn))).setAttribute('JOINTS_0', acc('VEC4', joints)).setAttribute('WEIGHTS_0', acc('VEC4', weights)).setIndices(acc('SCALAR', new Uint16Array(gi))).setMaterial(gmat);
  // the base mesh has a TEXCOORD_0 on every primitive; give the glasses a dummy one so shaders/loaders see a consistent layout
  prim2.setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(nG * 2)));
  root.listMeshes()[0].addPrimitive(prim2);
  console.log('glasses geometry:', nG, 'verts');
}

// ---------- 4. write textures + glb ----------
const target = Number((rest.find(a => a.startsWith('--tex=')) || '--tex=' + W).split('=')[1]);
let img = sharp(px, { raw: { width: W, height: H, channels: 4 } });
if (target !== W) img = img.resize(target, target, { kernel: 'lanczos3' });
const outImg = await img.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
colorTex.setImage(outImg);
// the other texture is the normal map: downscale for mobile base if requested (base mobile glb already 1024)
await doc.transform(); // no-op, keeps structure
doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({ method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER, encodeSpeed: 5, decodeSpeed: 5, quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeColor: 8, quantizeGeneric: 12 });
await io.write(outPath, doc);
console.log('wrote', outPath, fs.statSync(outPath).size, 'bytes');
