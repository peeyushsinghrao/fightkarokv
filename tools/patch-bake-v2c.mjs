// Patch 3: continuous (diffused) hair weight instead of a binary flag; photo fades out above the hairline.
import fs from 'node:fs';
const f = new URL('./bake-staff.mjs', import.meta.url);
let s = fs.readFileSync(f, 'utf8');
if (s.includes('// diffused hair weight')) { console.log('already patched'); process.exit(0); }

const a = s.indexOf('const WP = B.warp || {};');
const endMarker = "    Pn[i * 3] = x; Pn[i * 3 + 1] = y; Pn[i * 3 + 2] = z;\n  }\n}";
const b = s.indexOf(endMarker, a);
if (a < 0 || b < 0) throw new Error('warp block anchors');
const block = `const WP = B.warp || {};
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
}`;
s = s.slice(0, a) + block + s.slice(b + endMarker.length);
// hair-triangle test for the skin fill now uses the weight
s = s.replace("const hairVerts = isHair[a] + isHair[b] + isHair[c];", "const hairVerts = (hw[a] > 0.5) + (hw[b] > 0.5) + (hw[c] > 0.5);");
// photo fades out above the hairline
if (!s.includes("let al = em * smooth(M.minNz")) throw new Error('alpha anchor');
s = s.replace("let al = em * smooth(M.minNz", "let al = em * smooth(M.hairlineY - 12, M.hairlineY + 8, ly) * smooth(M.minNz");
fs.writeFileSync(f, s);
console.log('patched v2c');
