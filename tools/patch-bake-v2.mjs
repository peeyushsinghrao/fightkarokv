// One-off patcher: upgrades tools/bake-staff.mjs to the v2 head pipeline (hair slimming, face warp, side skin fill, 3D glasses).
import fs from 'node:fs';
const f = new URL('./bake-staff.mjs', import.meta.url);
let s = fs.readFileSync(f, 'utf8');
if (s.includes('// ---- v2 head pipeline ----')) { console.log('already patched'); process.exit(0); }
const rep = (a, b) => { if (!s.includes(a)) throw new Error('anchor missing: ' + a.slice(0, 70)); s = s.replace(a, b); };

// 1. wider navy class so collar-edge pixels are recoloured too
rep("else if (h > 205 && h < 265 && s > 0.35) k = 1;", "else if (h > 195 && h < 275 && s > 0.22) k = 1;");

// 2. hair flags + warped positions, right after the vertex arrays exist
rep("const M = B.map; // render-space landmark mapping (see header of spec)",
`// ---- v2 head pipeline ----
const Pn = new Float32Array(P3); // warped copy; the photo projection keeps using the ORIGINAL positions so the texture follows the surface
const isHair = new Uint8Array(nV);
for (let i = 0; i < nV; i++) { if (!isHead[i]) continue; const tx = Math.min(W - 1, Math.max(0, Math.round(UV[i * 2] * W))), ty = Math.min(H - 1, Math.max(0, Math.round(UV[i * 2 + 1] * H))); const o = (ty * W + tx) * 4; const [, , vv] = rgb2hsv(px[o], px[o + 1], px[o + 2]); if (vv < 0.3 && P3[i * 3 + 1] > 1.575) isHair[i] = 1; }
const WP = B.warp || {};
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
{
  const zc = B.headCenterZ;
  for (let i = 0; i < nV; i++) {
    if (!isHead[i]) continue;
    let x = P3[i * 3], y = P3[i * 3 + 1], z = P3[i * 3 + 2];
    const wBlend = sstep(1.46, 1.54, y); // do not distort the neck
    if (isHair[i]) {
      const rl = Math.hypot(x, z - zc) || 1;
      const shrink = (WP.hairShrink ?? 0.011);
      x -= (x / rl) * shrink; z -= ((z - zc) / rl) * shrink;
      if (y > (WP.crownY ?? 1.69)) y -= (y - (WP.crownY ?? 1.69)) * (WP.crownFlatten ?? 0.30);
      if (z > 0.06 && y > 1.68) { z -= WP.quiffBack ?? 0.018; y -= 0.006; }
    } else {
      const jaw = sstep(1.64, 1.53, y); // 0 at eye level, 1 at the jaw
      x *= 1 - (WP.jawNarrow ?? 0.075) * jaw * wBlend;
      y -= (WP.chinDrop ?? 0.010) * sstep(1.58, 1.50, y) * wBlend;
      const cheek = sstep(1.50, 1.56, y) * (1 - sstep(1.60, 1.64, y));
      if (Math.abs(x) > 0.035) z -= (WP.cheekHollow ?? 0.004) * cheek * wBlend;
    }
    Pn[i * 3] = x; Pn[i * 3 + 1] = y; Pn[i * 3 + 2] = z;
  }
}
const M = B.map; // render-space landmark mapping (see header of spec)`);

// 3. side/cheek skin fill: any non-hair head triangle in front of the ears below the hairline gets a flat skin tone first
rep("if (my > M.fillBelowY || mz < B.headCenterZ - 0.02) continue;",
    "const hairVerts = isHair[a] + isHair[b] + isHair[c]; const mx = (P3[a * 3] + P3[b * 3] + P3[c * 3]) / 3; const sideOK = hairVerts < 2 && my < (M.sideFillY ?? 1.665) && mz > B.headCenterZ - 0.03 && !(Math.abs(mx) > 0.082 && mz < 0.03); if (!sideOK && (my > M.fillBelowY || mz < B.headCenterZ - 0.02)) continue;");

// 4. write the warped positions + glasses geometry before the textures are written
rep("// ---------- 4. write textures + glb ----------",
`// ---------- 3b. commit the warped head, build 3D glasses ----------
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
  const lensPts = [];
  for (const [lx, ly] of [G.lensL, G.lensR]) {
    const [X, Y] = worldFromPhoto(lx, ly), hw = G.w / 2, hh = G.h / 2;
    const P = (dx, dy) => [X + dx, Y + dy, zAt(X + dx, Y + dy) + lift];
    const tl = P(-hw, hh), tr = P(hw, hh), bl = P(-hw, -hh), br = P(hw, -hh);
    addBar(tl, tr, rim, depth); addBar(bl, br, rim, depth); addBar(tl, bl, rim, depth); addBar(tr, br, rim, depth);
    lensPts.push({ X, Y, tl, tr, bl, br });
  }
  const [Lp, Rp] = lensPts[0].X < lensPts[1].X ? [lensPts[0], lensPts[1]] : [lensPts[1], lensPts[0]];
  addBar([Lp.tr[0], Lp.tr[1] - 0.006, Lp.tr[2]], [Rp.tl[0], Rp.tl[1] - 0.006, Rp.tl[2]], rim * 1.1, depth); // bridge
  for (const [lp, sgn, corner] of [[Lp, -1, Lp.tl], [Rp, 1, Rp.tr]]) { // temple arms to the ears
    const ear = earAt(sgn); if (!ear) continue;
    const mid = [corner[0] + sgn * 0.004, corner[1], corner[2] - 0.012];
    addBar(corner, mid, rim, depth); addBar(mid, [ear[0] + sgn * 0.003, ear[1] + 0.004, ear[2] + 0.012], rim, depth);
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

// ---------- 4. write textures + glb ----------`);
fs.writeFileSync(f, s);
console.log('bake-staff.mjs patched to v2');
