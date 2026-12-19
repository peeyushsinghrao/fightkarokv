// Patch 2: weld seam duplicates before warping; glasses = temple arms only (the front frames come from the photo).
import fs from 'node:fs';
const f = new URL('./bake-staff.mjs', import.meta.url);
let s = fs.readFileSync(f, 'utf8');
if (s.includes('// weld seam duplicates')) { console.log('already patched'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) throw new Error('anchor missing: ' + a.slice(0, 70)); s = s.replace(a, b); };

rep("const WP = B.warp || {};",
`// weld seam duplicates: vertices at the same position must share flags or the warp tears the mesh at UV seams
{ const key = i => Math.round(P3[i * 3] * 1e5) + ',' + Math.round(P3[i * 3 + 1] * 1e5) + ',' + Math.round(P3[i * 3 + 2] * 1e5); const groups = new Map();
  for (let i = 0; i < nV; i++) { const k = key(i); (groups.get(k) || groups.set(k, []).get(k)).push(i); }
  for (const g of groups.values()) if (g.length > 1) { const h = g.some(i => isHair[i]) ? 1 : 0, hd = g.some(i => isHead[i]) ? 1 : 0; for (const i of g) { isHair[i] = h; isHead[i] = hd; } } }
const WP = B.warp || {};`);

// replace the rim/bridge/temple block with temples only
const a = s.indexOf("  const rim = G.rim ?? 0.0028");
const b = s.indexOf("  const nG = gp.length / 3");
if (a < 0 || b < 0) throw new Error('glasses block anchors');
s = s.slice(0, a) + `  const rim = G.rim ?? 0.0028, depth = G.depth ?? 0.0035, lift = G.lift ?? 0.004;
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
` + s.slice(b);
fs.writeFileSync(f, s);
console.log('patched v2b');
