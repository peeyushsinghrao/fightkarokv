// sculpt-sumo-real.mjs — build a realistic, game-native Sumo Sonii GLB from nitin.glb
// matching the user's reference photo (shirtless heavyweight sumo physique, cream mawashi,
// bare feet with toes, curly hair, ear stud, and photo-projected face) while keeping nitin's
// exact 22-bone Mixamo skeleton and all 22 combat animation clips.
// Usage: node tools/sculpt-sumo-real.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const { NodeIO } = req('@gltf-transform/core');
const { KHRDracoMeshCompression, EXTTextureWebP, KHRTextureTransform } = req('@gltf-transform/extensions');
const draco3d = req('draco3dgltf');
const sharp = req('sharp');

const ROOT = path.resolve(import.meta.dirname, '..');
const FRONT_FACE_IMG = 'C:/Users/brazi/.gemini/antigravity/brain/c275fc42-ae6e-4f31-9d54-b0eeeb039b78/sumo_front_face_1797619495137.jpg';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

const SKIN_RGB = [206, 146, 110];

// 1) Load straight-on 1024x1024 Sumo portrait directly (zero cross-eyed mirroring)
const { data: facePx, info: faceInfo } = await sharp(FRONT_FACE_IMG).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const photoAt = (fx, fy) => {
  const x = clamp(Math.round(fx), 0, faceInfo.width - 1);
  const y = clamp(Math.round(fy), 0, faceInfo.height - 1);
  const o = (y * faceInfo.width + x) * 4;
  return [facePx[o], facePx[o + 1], facePx[o + 2]];
};

// Triangle UV rasterizer
function rasterTri(UV, W, H, a, b, c, fn) {
  const U = [
    [UV[a * 2] * W, UV[a * 2 + 1] * H],
    [UV[b * 2] * W, UV[b * 2 + 1] * H],
    [UV[c * 2] * W, UV[c * 2 + 1] * H],
  ];
  const minx = Math.floor(Math.min(U[0][0], U[1][0], U[2][0])) - 2;
  const maxx = Math.ceil(Math.max(U[0][0], U[1][0], U[2][0])) + 2;
  const miny = Math.floor(Math.min(U[0][1], U[1][1], U[2][1])) - 2;
  const maxy = Math.ceil(Math.max(U[0][1], U[1][1], U[2][1])) + 2;
  const den = (U[1][1] - U[2][1]) * (U[0][0] - U[2][0]) + (U[2][0] - U[1][0]) * (U[0][1] - U[2][1]);
  if (Math.abs(den) < 1e-9) return;
  for (let y = Math.max(0, miny); y <= Math.min(H - 1, maxy); y++) {
    for (let x = Math.max(0, minx); x <= Math.min(W - 1, maxx); x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((U[1][1] - U[2][1]) * (sx - U[2][0]) + (U[2][0] - U[1][0]) * (sy - U[2][1])) / den;
      const l1 = ((U[2][1] - U[0][1]) * (sx - U[2][0]) + (U[0][0] - U[2][0]) * (sy - U[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.06 || l1 < -0.06 || l2 < -0.06) continue;
      fn(x, y, clamp(l0, 0, 1), clamp(l1, 0, 1), clamp(l2, 0, 1));
    }
  }
}

// Compute smooth vertex normals, welding across UV seam vertices that share 3D position
function computeNormals(posArr, idxArr) {
  const nV = posArr.length / 3;
  const nrm = new Float32Array(nV * 3);
  for (let i = 0; i < idxArr.length; i += 3) {
    const a = idxArr[i], b = idxArr[i + 1], c = idxArr[i + 2];
    const ax = posArr[a * 3], ay = posArr[a * 3 + 1], az = posArr[a * 3 + 2];
    const e1x = posArr[b * 3] - ax, e1y = posArr[b * 3 + 1] - ay, e1z = posArr[b * 3 + 2] - az;
    const e2x = posArr[c * 3] - ax, e2y = posArr[c * 3 + 1] - ay, e2z = posArr[c * 3 + 2] - az;
    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;
    for (const v of [a, b, c]) { nrm[v * 3] += nx; nrm[v * 3 + 1] += ny; nrm[v * 3 + 2] += nz; }
  }
  // Weld normals across coincident positions (removes UV wrap seam crease)
  const buckets = new Map();
  for (let i = 0; i < nV; i++) {
    const key = `${Math.round(posArr[i * 3] * 2000)}_${Math.round(posArr[i * 3 + 1] * 2000)}_${Math.round(posArr[i * 3 + 2] * 2000)}`;
    let acc = buckets.get(key);
    if (!acc) { acc = [0, 0, 0, []]; buckets.set(key, acc); }
    acc[0] += nrm[i * 3]; acc[1] += nrm[i * 3 + 1]; acc[2] += nrm[i * 3 + 2];
    acc[3].push(i);
  }
  for (const acc of buckets.values()) {
    const l = Math.hypot(acc[0], acc[1], acc[2]) || 1;
    const nx = acc[0] / l, ny = acc[1] / l, nz = acc[2] / l;
    for (const i of acc[3]) {
      nrm[i * 3] = nx; nrm[i * 3 + 1] = ny; nrm[i * 3 + 2] = nz;
    }
  }
  return nrm;
}

// Torso cross-section profile at height y in [0.70, 1.505]
function torsoProfile(y) {
  const belly = Math.exp(-Math.pow((y - 1.05) / 0.16, 2));
  const chest = Math.exp(-Math.pow((y - 1.32) / 0.10, 2));
  const hips = Math.exp(-Math.pow((y - 0.82) / 0.11, 2));
  const neckT = smooth(1.41, 1.495, y);

  const rxBody = 0.21 + 0.085 * belly + 0.080 * chest + 0.050 * hips;
  const rzFrontBody = 0.14 + 0.190 * belly + 0.085 * chest + 0.055 * hips;
  const rzBackBody = 0.13 + 0.035 * belly + 0.030 * chest + 0.065 * hips;

  const rx = lerp(rxBody, 0.080, neckT);
  const rzFront = lerp(rzFrontBody, 0.080, neckT);
  const rzBack = lerp(rzBackBody, 0.080, neckT);
  const cz = lerp(0.0, 0.018, neckT);
  return { rx, rzFront, rzBack, cz };
}

function buildAnatomicalBody(jIdx) {
  const pos = [], uv = [], jnt = [], wgt = [], idx = [];

  const pushVert = (x, y, z, u, v, j0, w0, j1 = 0, w1 = 0, j2 = 0, w2 = 0) => {
    const sum = w0 + w1 + w2 || 1;
    const vi = pos.length / 3;
    pos.push(x, y, z);
    uv.push(u, v);
    jnt.push(j0, j1, j2, 0);
    wgt.push(w0 / sum, w1 / sum, w2 / sum, 0);
    return vi;
  };

  // --- 1. TORSO + NECK (y = 0.70 .. 1.505) ---
  {
    const segs = 48, rings = 36;
    const base = pos.length / 3;
    for (let ir = 0; ir <= rings; ir++) {
      const t = ir / rings;
      const y = lerp(0.70, 1.505, t);
      const { rx, rzFront, rzBack, cz } = torsoProfile(y);

      let jA = jIdx.Hips, jB = jIdx.Spine, wb = 0;
      if (y < 0.94) { jA = jIdx.Hips; jB = jIdx.Spine; wb = smooth(0.84, 0.98, y); }
      else if (y < 1.12) { jA = jIdx.Spine; jB = jIdx.Spine1; wb = smooth(0.98, 1.12, y); }
      else if (y < 1.26) { jA = jIdx.Spine1; jB = jIdx.Spine2; wb = smooth(1.12, 1.26, y); }
      else if (y < 1.43) { jA = jIdx.Spine2; jB = jIdx.Neck; wb = smooth(1.36, 1.45, y); }
      else { jA = jIdx.Neck; jB = jIdx.Head; wb = smooth(1.44, 1.51, y) * 0.45; }

      for (let is = 0; is <= segs; is++) {
        const a = (is / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const pecSh = Math.exp(-Math.pow((y - 1.31) / 0.065, 2)) * smooth(0.2, 0.8, sa) * (1 - smooth(0.0, 0.14, Math.abs(ca)));
        const gluteSh = Math.exp(-Math.pow((y - 0.81) / 0.075, 2)) * smooth(-0.9, -0.3, sa) * Math.sin(Math.abs(ca) * Math.PI);
        const capScale = ir === 0 ? 0.02 : 1.0;
        const rz = (sa >= 0 ? rzFront : rzBack) + 0.015 * gluteSh - 0.012 * pecSh;
        const x = ca * rx * capScale;
        const z = cz + sa * rz * capScale;
        const u = 0.02 + 0.46 * (is / segs);
        const v = 0.02 + 0.96 * t;
        pushVert(x, y, z, u, v, jA, 1 - wb, jB, wb);
      }
    }
    for (let ir = 0; ir < rings; ir++) {
      for (let is = 0; is < segs; is++) {
        const a = base + ir * (segs + 1) + is, b = a + 1, c = a + (segs + 1), d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    }
  }

  // --- 2. ARMS + CLENCHED FISTS (Left: +X, Right: -X) ---
  for (const side of [1, -1]) {
    const jSh = side > 0 ? jIdx.LeftShoulder : jIdx.RightShoulder;
    const jAr = side > 0 ? jIdx.LeftArm : jIdx.RightArm;
    const jFa = side > 0 ? jIdx.LeftForeArm : jIdx.RightForeArm;
    const jHa = side > 0 ? jIdx.LeftHand : jIdx.RightHand;

    const segs = 24, rings = 28;
    const base = pos.length / 3;
    const xStart = 0.095 * side; // starts inside upper torso so deltoid blends seamlessly
    const xEnd = 0.875 * side;
    for (let ir = 0; ir <= rings; ir++) {
      const t = ir / rings;
      const x = lerp(xStart, xEnd, t);
      const ax = Math.abs(x);

      let rY = 0.088, rZ = 0.088, cy = 1.385, cz = -0.015;
      if (ax < 0.24) {
        const k = smooth(0.095, 0.24, ax);
        rY = lerp(0.108, 0.095, k);
        rZ = lerp(0.105, 0.092, k);
        cy = lerp(1.365, 1.396, k);
      } else if (ax < 0.48) {
        const k = (ax - 0.24) / 0.24;
        const bicep = Math.sin(k * Math.PI) * 0.014;
        rY = lerp(0.095, 0.074, k) + bicep;
        rZ = lerp(0.092, 0.074, k) + bicep * 0.6;
        cy = 1.396;
      } else if (ax < 0.74) {
        const k = (ax - 0.48) / 0.26;
        const fore = Math.sin(k * Math.PI * 0.8) * 0.012;
        rY = lerp(0.074, 0.046, k) + fore;
        rZ = lerp(0.074, 0.046, k) + fore;
        cy = 1.396;
      } else {
        const k = (ax - 0.74) / 0.135;
        const fistDome = Math.sin(clamp(k, 0, 1) * Math.PI);
        rY = 0.042 + 0.024 * fistDome;
        rZ = 0.046 + 0.026 * fistDome;
        if (ir === rings) { rY = 0.004; rZ = 0.004; }
        cy = 1.394 - 0.006 * fistDome;
      }

      let jA = jSh, jB = jAr, wb = 0;
      if (ax < 0.22) { jA = jSh; jB = jAr; wb = smooth(0.14, 0.22, ax); }
      else if (ax < 0.48) { jA = jAr; jB = jFa; wb = smooth(0.42, 0.50, ax); }
      else if (ax < 0.75) { jA = jFa; jB = jHa; wb = smooth(0.70, 0.76, ax); }
      else { jA = jHa; jB = jHa; wb = 0; }

      for (let is = 0; is <= segs; is++) {
        const a = (is / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const y = cy + ca * rY;
        const z = cz + sa * rZ;
        const u = 0.55 + 0.40 * (is / segs);
        const v = 0.10 + 0.80 * t;
        pushVert(x, y, z, u, v, jA, 1 - wb, jB, wb);
      }
    }
    for (let ir = 0; ir < rings; ir++) {
      for (let is = 0; is < segs; is++) {
        const a = base + ir * (segs + 1) + is, b = a + 1, c = a + (segs + 1), d = c + 1;
        if (side > 0) idx.push(a, d, b, a, c, d);
        else idx.push(a, b, d, a, d, c);
      }
    }
  }

  // --- 3. LEGS + CALVES + BARE FEET WITH 5 TOES (Left: +X, Right: -X) ---
  for (const side of [1, -1]) {
    const jUp = side > 0 ? jIdx.LeftUpLeg : jIdx.RightUpLeg;
    const jLg = side > 0 ? jIdx.LeftLeg : jIdx.RightLeg;
    const jFt = side > 0 ? jIdx.LeftFoot : jIdx.RightFoot;
    const jTb = side > 0 ? jIdx.LeftToeBase : jIdx.RightToeBase;

    // 3a. Thigh + Calf + Ankle extending smoothly into foot instep (y = 0.89 down to 0.030)
    const segs = 28, rings = 28;
    const base = pos.length / 3;
    for (let ir = 0; ir <= rings; ir++) {
      const t = ir / rings;
      const y = lerp(0.89, 0.030, t);
      const cx = lerp(0.115 * side, 0.102 * side, t);
      const cz = 0.005 * Math.sin(t * Math.PI);

      let rX = 0.10, rZ = 0.10;
      if (y > 0.47) {
        const k = (y - 0.47) / 0.42;
        rX = lerp(0.088, 0.138, smooth(0, 0.85, k));
        rZ = lerp(0.090, 0.140, smooth(0, 0.85, k));
      } else {
        const k = (0.47 - y) / 0.44;
        const calf = Math.exp(-Math.pow((k - 0.36) / 0.24, 2)) * 0.022;
        rX = lerp(0.088, 0.044, smooth(0.15, 0.95, k)) + calf;
        rZ = lerp(0.090, 0.048, smooth(0.15, 0.95, k)) + calf * 1.15;
      }

      let jA = jUp, jB = jLg, wb = 0;
      if (y > 0.47) { jA = jUp; jB = jLg; wb = smooth(0.55, 0.43, y); }
      else { jA = jLg; jB = jFt; wb = smooth(0.14, 0.055, y); }

      for (let is = 0; is <= segs; is++) {
        const a = (is / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = cx + ca * rX;
        const z = cz + sa * rZ;
        const u = 0.55 + 0.40 * (is / segs);
        const v = 0.10 + 0.80 * t;
        pushVert(x, y, z, u, v, jA, 1 - wb, jB, wb);
      }
    }
    for (let ir = 0; ir < rings; ir++) {
      for (let is = 0; is < segs; is++) {
        const a = base + ir * (segs + 1) + is, b = a + 1, c = a + (segs + 1), d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    }

    // 3b. Bare Foot (heel z=-0.055 .. forefoot z=+0.135, flat sole at y=0.002)
    const fBase = pos.length / 3;
    const fSegs = 20, fRings = 12;
    for (let ir = 0; ir <= fRings; ir++) {
      const t = ir / fRings;
      const z = lerp(-0.055, 0.135, t);
      const cx = lerp(0.102 * side, 0.120 * side, t);
      const halfW = lerp(0.044, 0.060, smooth(0.15, 0.85, t)) * (ir === 0 || ir === fRings ? 0.35 : 1.0);
      const topH = lerp(0.075, 0.036, smooth(0.1, 0.95, t)) * (ir === 0 || ir === fRings ? 0.4 : 1.0);
      const wb = smooth(0.04, 0.11, z);

      for (let is = 0; is <= fSegs; is++) {
        const a = (is / fSegs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = cx + ca * halfW;
        const y = sa >= 0 ? 0.002 + sa * topH : 0.002 + sa * 0.002;
        pushVert(x, y, z, 0.72, 0.50, jFt, 1 - wb, jTb, wb);
      }
    }
    for (let ir = 0; ir < fRings; ir++) {
      for (let is = 0; is < fSegs; is++) {
        const a = fBase + ir * (fSegs + 1) + is, b = a + 1, c = a + (fSegs + 1), d = c + 1;
        idx.push(a, d, b, a, c, d);
      }
    }

    // 3c. 5 Sculpted Rounded Toes on each bare foot
    const toeOffsets = [-0.042, -0.021, 0.0, 0.021, 0.041];
    const toeRadii = [0.014, 0.0105, 0.0098, 0.0090, 0.0082];
    const toeLens = [0.040, 0.038, 0.035, 0.031, 0.026];
    for (let ti = 0; ti < 5; ti++) {
      const tx = 0.120 * side + toeOffsets[ti] * side;
      const tr = toeRadii[ti], tl = toeLens[ti];
      const tBase = pos.length / 3;
      const tLat = 6, tLon = 10;
      for (let lat = 0; lat <= tLat; lat++) {
        const th = (lat / tLat) * Math.PI;
        for (let lon = 0; lon <= tLon; lon++) {
          const ph = (lon / tLon) * Math.PI * 2;
          const x = tx + Math.sin(th) * Math.cos(ph) * tr;
          const y = 0.012 + Math.cos(th) * tr * 0.85;
          const z = 0.130 + (Math.sin(th) * Math.sin(ph) * 0.5 + 0.5) * tl;
          pushVert(x, Math.max(0.002, y), z, 0.72, 0.50, jTb, 1);
        }
      }
      for (let lat = 0; lat < tLat; lat++) {
        for (let lon = 0; lon < tLon; lon++) {
          const a = tBase + lat * (tLon + 1) + lon, b = a + 1, c = a + (tLon + 1), d = c + 1;
          idx.push(a, c, d, a, d, b);
        }
      }
    }
  }

  const posArr = new Float32Array(pos);
  const idxArr = new Uint16Array(idx);
  const nrmArr = computeNormals(posArr, idxArr);
  return {
    posArr,
    nrmArr,
    uvArr: new Float32Array(uv),
    jntArr: new Uint16Array(jnt),
    wgtArr: new Float32Array(wgt),
    idxArr,
  };
}

// Build a clean, rounded, snug 3D Cream Mawashi (waistband + thick front apron flap + under-groin wrap)
function buildMawashi(jIdx) {
  const pos = [], uv = [], jnt = [], wgt = [], idx = [];
  const pushVert = (x, y, z, u, v, j0, w0, j1 = 0, w1 = 0) => {
    const sum = w0 + w1 || 1;
    const vi = pos.length / 3;
    pos.push(x, y, z); uv.push(u, v);
    jnt.push(j0, j1, 0, 0); wgt.push(w0 / sum, w1 / sum, 0, 0);
    return vi;
  };

  // 1) Thick rounded waistband covering y = 0.71 .. 0.895 snugly
  const segs = 48, vRings = 10;
  const bBase = pos.length / 3;
  for (let ir = 0; ir <= vRings; ir++) {
    const vt = ir / vRings;
    const y = lerp(0.71, 0.895, vt);
    const { rx, rzFront, rzBack, cz } = torsoProfile(y);
    const puff = 0.008 + 0.020 * Math.sin(vt * Math.PI);
    const wb = smooth(0.76, 0.89, y) * 0.25;
    for (let is = 0; is <= segs; is++) {
      const a = (is / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rz = sa >= 0 ? rzFront : rzBack;
      const x = ca * (rx + puff);
      const z = cz + sa * (rz + puff);
      pushVert(x, y, z, is / segs, vt, jIdx.Hips, 1 - wb, jIdx.Spine, wb);
    }
  }
  for (let ir = 0; ir < vRings; ir++) {
    for (let is = 0; is < segs; is++) {
      const a = bBase + ir * (segs + 1) + is, b = a + 1, c = a + (segs + 1), d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }

  // 2) Closed 3D Front Apron Flap + Under-groin Wrap (passes OVER the front waistband, tapers smoothly under groin)
  const fBase = pos.length / 3;
  const rows = 16, segRing = 16;
  for (let r = 0; r <= rows; r++) {
    const vt = r / rows; // 0 = top tucked over waistband (y=0.90), 0.62 = bottom front curve (y=0.58), 1.0 = back waistband (y=0.73)
    let y, zCenter, halfW, thick;
    if (vt <= 0.62) {
      const k = vt / 0.62;
      y = lerp(0.892, 0.585, k);
      const { rzFront } = torsoProfile(clamp(y, 0.71, 0.90));
      zCenter = k < 0.15
        ? lerp(rzFront + 0.012, rzFront + 0.032, k / 0.15)
        : k < 0.45
          ? rzFront + 0.032
          : lerp(torsoProfile(0.76).rzFront + 0.026, 0.145, (k - 0.45) / 0.55);
      halfW = lerp(0.112, 0.068, k);
      thick = lerp(0.012, 0.010, k);
    } else {
      const k = (vt - 0.62) / 0.38;
      y = lerp(0.585, 0.77, k);
      zCenter = lerp(0.145, -0.175, k);
      halfW = lerp(0.068, 0.088, k);
      thick = 0.010;
    }
    for (let is = 0; is <= segRing; is++) {
      const a = (is / segRing) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = ca * halfW;
      const z = zCenter + sa * thick - (ca * ca) * 0.012;
      pushVert(x, y, z, is / segRing, vt, jIdx.Hips, 0.92, jIdx.Spine, 0.08);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let is = 0; is < segRing; is++) {
      const a = fBase + r * (segRing + 1) + is, b = a + 1, c = a + (segRing + 1), d = c + 1;
      idx.push(a, c, d, a, d, b);
    }
  }

  const posArr = new Float32Array(pos);
  const idxArr = new Uint16Array(idx);
  const nrmArr = computeNormals(posArr, idxArr);
  return {
    posArr,
    nrmArr,
    uvArr: new Float32Array(uv),
    jntArr: new Uint16Array(jnt),
    wgtArr: new Float32Array(wgt),
    idxArr,
  };
}

// Build 3D curly black hair cap clusters matching the reference photo's thick curly hair
function buildCurlyHair(jIdx) {
  const pos = [], uv = [], jnt = [], wgt = [], idx = [];
  const addBlob = (cx, cy, cz, rx, ry, rz) => {
    const base = pos.length / 3;
    const latN = 6, lonN = 8;
    for (let lat = 0; lat <= latN; lat++) {
      const th = (lat / latN) * Math.PI;
      for (let lon = 0; lon <= lonN; lon++) {
        const ph = (lon / lonN) * Math.PI * 2;
        const x = cx + Math.sin(th) * Math.cos(ph) * rx;
        const y = cy + Math.cos(th) * ry;
        const z = cz + Math.sin(th) * Math.sin(ph) * rz;
        pos.push(x, y, z);
        uv.push(lon / lonN, lat / latN);
        jnt.push(jIdx.Head, 0, 0, 0);
        wgt.push(1, 0, 0, 0);
      }
    }
    for (let lat = 0; lat < latN; lat++) {
      for (let lon = 0; lon < lonN; lon++) {
        const a = base + lat * (lonN + 1) + lon, b = a + 1, c = a + (lonN + 1), d = c + 1;
        idx.push(a, c, d, a, d, b);
      }
    }
  };

  // Deterministic curly cluster grid hugging the cranium surface (no mushroom overhang)
  for (let i = 0; i < 84; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt((i + 0.5) / 84);
    const theta = r * 1.18;
    const x = Math.sin(theta) * Math.cos(a) * 0.080;
    const z = 0.014 + Math.sin(theta) * Math.sin(a) * 0.088;
    const y = 1.648 + Math.cos(theta) * 0.078;
    if (z > 0.056 && y < 1.672) continue; // keep forehead/face clear
    const rad = 0.018 + 0.005 * Math.sin(i * 3.7);
    addBlob(x, y, z, rad, rad * 0.90, rad);
  }

  const posArr = new Float32Array(pos);
  const idxArr = new Uint16Array(idx);
  const nrmArr = computeNormals(posArr, idxArr);
  return {
    posArr,
    nrmArr,
    uvArr: new Float32Array(uv),
    jntArr: new Uint16Array(jnt),
    wgtArr: new Float32Array(wgt),
    idxArr,
  };
}

// Build a clean, smooth, youthful 3D Sumo Head mesh + 1:1 UV projection of sumo_front_face
function buildSumoHead(jIdx) {
  const pos = [], uv = [], jnt = [], wgt = [], idx = [];
  const segs = 56, rings = 40;

  for (let ir = 0; ir <= rings; ir++) {
    const v = ir / rings; // 0 = neck base (y=1.475), 1 = crown top (y=1.745)
    const y = lerp(1.475, 1.745, v);

    // Smooth head silhouette profile from neck -> chin/jaw -> cheeks -> cranium -> crown
    let rx = 0.088, rzFront = 0.092, rzBack = 0.095, cz = 0.018;
    if (y < 1.505) {
      const k = smooth(1.475, 1.505, y);
      rx = lerp(0.074, 0.086, k);
      rzFront = lerp(0.068, 0.090, k);
      rzBack = lerp(0.074, 0.084, k);
    } else if (y < 1.625) {
      const k = (y - 1.505) / 0.120;
      const cheek = Math.sin(k * Math.PI) * 0.008;
      rx = 0.088 + cheek;
      rzFront = 0.092 + Math.sin(k * Math.PI) * 0.012;
      rzBack = lerp(0.084, 0.098, k);
    } else {
      const k = (y - 1.625) / 0.120; // 0 -> 1 to crown
      const dome = Math.sqrt(Math.max(0.0004, 1 - k * k * 0.96));
      rx = 0.090 * dome;
      rzFront = 0.095 * dome;
      rzBack = 0.098 * dome;
      cz = lerp(0.018, 0.010, k);
    }

    const hw = smooth(1.475, 1.525, y);
    for (let is = 0; is <= segs; is++) {
      const a = (is / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      let x = ca * rx;
      let z = cz + sa * (sa >= 0 ? rzFront : rzBack);

      // Gentle 3D nose bridge/tip & brow/lip sculpting on front face (sa > 0.4)
      if (sa > 0.35) {
        const noseW = Math.exp(-Math.pow(x / 0.016, 2) - Math.pow((y - 1.578) / 0.020, 2));
        const browW = Math.exp(-Math.pow(x / 0.045, 2) - Math.pow((y - 1.628) / 0.012, 2));
        const lipW = Math.exp(-Math.pow(x / 0.024, 2) - Math.pow((y - 1.541) / 0.011, 2));
        z += 0.022 * noseW + 0.005 * browW + 0.006 * lipW;
      }
      // Subtle sculpted ears on sides
      const earW = Math.exp(-Math.pow((Math.abs(x) - 0.090) / 0.012, 2) - Math.pow((y - 1.582) / 0.024, 2)) * (1 - smooth(0.01, 0.04, Math.abs(z - 0.012)));
      x += Math.sign(x) * 0.010 * earW;

      pos.push(x, y, z);
      // UV: front hemisphere (sa >= 0) maps to u in [0.05, 0.45], back/sides in [0.55, 0.95]
      uv.push(is / segs, v);
      jnt.push(jIdx.Neck, jIdx.Head, 0, 0);
      wgt.push(1 - hw, hw, 0, 0);
    }
  }

  for (let ir = 0; ir < rings; ir++) {
    for (let is = 0; is < segs; is++) {
      const a = ir * (segs + 1) + is, b = a + 1, c = a + (segs + 1), d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }

  const posArr = new Float32Array(pos);
  const idxArr = new Uint16Array(idx);
  const nrmArr = computeNormals(posArr, idxArr);
  return {
    posArr,
    nrmArr,
    uvArr: new Float32Array(uv),
    jntArr: new Uint16Array(jnt),
    wgtArr: new Float32Array(wgt),
    idxArr,
  };
}

const io = new NodeIO()
  .registerExtensions([KHRDracoMeshCompression, EXTTextureWebP, KHRTextureTransform])
  .registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
  });

async function buildVariant(inPath, outPath, texTargetSize) {
  const doc = await io.read(inPath);
  const root = doc.getRoot();
  const mesh = root.listMeshes()[0];
  const prims = mesh.listPrimitives();
  const headPrim = prims.find(p => p.getMaterial().getName().includes('head'));
  const bodyPrim = prims.find(p => p.getMaterial().getName().includes('body'));
  const skinJoints = root.listNodes().find(n => n.getName() === 'Nitin').getSkin().listJoints();
  const jIdx = Object.fromEntries(skinJoints.map((j, i) => [j.getName(), i]));
  const buf = root.listBuffers()[0];
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);

  // ---------------- A. CLEAN SCULPTED YOUTHFUL SUMO HEAD + 1:1 PHOTO FACE ----------------
  const earPos = [0.094, 1.568, 0.010];
  {
    const head = buildSumoHead(jIdx);
    const W = texTargetSize, H = texTargetSize;
    const px = new Uint8Array(W * H * 4);
    const hairBase = [16, 14, 15];

    // Paint head texture directly in head UV space (u = angle/2PI, v = (y-1.475)/(1.745-1.475))
    for (let py = 0; py < H; py++) {
      const vt = py / H;
      const Y = lerp(1.475, 1.745, vt);
      for (let px_i = 0; px_i < W; px_i++) {
        const ut = px_i / W;
        const a = ut * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const X = ca * 0.092;

        // Hairline boundary: higher in front (y ~ 1.668), wrapping down on sides & back (y ~ 1.555)
        const hairlineY = 1.555 + 0.112 * smooth(-0.1, 0.65, sa) * (1 - smooth(0.052, 0.088, Math.abs(X)));
        const isHair = Y > 1.668 ? 1.0 : smooth(hairlineY - 0.007, hairlineY + 0.007, Y);
        const neckShade = 0.92 + 0.08 * smooth(1.475, 1.525, Y);

        let r = SKIN_RGB[0] * neckShade * (1 - isHair) + hairBase[0] * isHair;
        let g = SKIN_RGB[1] * neckShade * (1 - isHair) + hairBase[1] * isHair;
        let b = SKIN_RGB[2] * neckShade * (1 - isHair) + hairBase[2] * isHair;

        // 1:1 Front Face Projection from sumo_front_face_1797619495137.jpg (2708 px/m)
        if (sa > 0.18 && Y >= 1.490 && Y <= 1.735) {
          const lx = 512 + X * 2708;
          const ly = 445 - (Y - 1.615) * 2708;
          const col = photoAt(lx, ly);
          // Reject studio grey/white background pixels outside jaw/neck
          const chroma = Math.max(col[0], col[1], col[2]) - Math.min(col[0], col[1], col[2]);
          const isBg = col[0] > 185 && chroma < 24 ? 0 : 1;
          const maxX = lerp(0.056, 0.080, smooth(1.490, 1.585, Y));
          const mask = isBg * smooth(0.18, 0.62, sa) *
            smooth(1.490, 1.515, Y) *
            (1 - smooth(1.685, 1.725, Y)) *
            (1 - smooth(maxX - 0.014, maxX, Math.abs(X)));
          r = r * (1 - mask) + col[0] * mask;
          g = g * (1 - mask) + col[1] * mask;
          b = b * (1 - mask) + col[2] * mask;
        }

        const o = (py * W + px_i) * 4;
        px[o] = Math.round(clamp(r, 0, 255));
        px[o + 1] = Math.round(clamp(g, 0, 255));
        px[o + 2] = Math.round(clamp(b, 0, 255));
        px[o + 3] = 255;
      }
    }

    const headTex = headPrim.getMaterial().getBaseColorTexture();
    headTex.setImage(await sharp(px, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92 }).toBuffer());
    headPrim
      .setAttribute('POSITION', acc('VEC3', head.posArr))
      .setAttribute('NORMAL', acc('VEC3', head.nrmArr))
      .setAttribute('TEXCOORD_0', acc('VEC2', head.uvArr))
      .setAttribute('JOINTS_0', acc('VEC4', head.jntArr))
      .setAttribute('WEIGHTS_0', acc('VEC4', head.wgtArr))
      .setIndices(acc('SCALAR', head.idxArr));
    headPrim.getMaterial().setName('sumo_head').setRoughnessFactor(0.65).setMetallicFactor(0);
  }

  // ---------------- B. REPLACE KURTA/PAJAMA BODY WITH CLEAN ANATOMICAL SUMO BODY ----------------
  {
    const body = buildAnatomicalBody(jIdx);
    const W = texTargetSize, H = texTargetSize;
    const px = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) {
      const v = y / H;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        let shade = 1.0;
        if (u < 0.5) {
          const ang = ((u - 0.02) / 0.46) * Math.PI * 2;
          const sa = Math.sin(ang), ca = Math.cos(ang);
          shade = 0.92 + 0.10 * smooth(-0.2, 0.9, sa);
          const pec = Math.exp(-Math.pow((v - 0.68) / 0.025, 2)) * smooth(0.3, 0.9, sa) * smooth(0.1, 0.5, Math.abs(ca));
          shade -= 0.14 * pec;
          const navD = Math.hypot((ang - Math.PI / 2) / 0.14, (v - 0.44) / 0.022);
          if (navD < 1.0) shade -= 0.22 * (1 - navD);
          const nipL = Math.hypot((ang - (Math.PI / 2 - 0.44)) / 0.09, (v - 0.75) / 0.018);
          const nipR = Math.hypot((ang - (Math.PI / 2 + 0.44)) / 0.09, (v - 0.75) / 0.018);
          const nip = Math.min(nipL, nipR);
          if (nip < 1.0) shade -= 0.16 * (1 - nip);
        } else {
          shade = 0.95 + 0.05 * Math.sin(u * Math.PI * 4);
        }
        const o = (y * W + x) * 4;
        for (let k = 0; k < 3; k++) px[o + k] = Math.round(clamp(SKIN_RGB[k] * shade, 0, 255));
        px[o + 3] = 255;
      }
    }

    const bodyTex = bodyPrim.getMaterial().getBaseColorTexture();
    bodyTex.setImage(await sharp(px, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92 }).toBuffer());
    bodyPrim
      .setAttribute('POSITION', acc('VEC3', body.posArr))
      .setAttribute('NORMAL', acc('VEC3', body.nrmArr))
      .setAttribute('TEXCOORD_0', acc('VEC2', body.uvArr))
      .setAttribute('JOINTS_0', acc('VEC4', body.jntArr))
      .setAttribute('WEIGHTS_0', acc('VEC4', body.wgtArr))
      .setIndices(acc('SCALAR', body.idxArr));
    bodyPrim.getMaterial().setName('sumo_body').setRoughnessFactor(0.68).setMetallicFactor(0.0);
  }

  // ---------------- C. ADD SCULPTED CREAM MAWASHI + 3D CURLY HAIR + EAR STUD ----------------
  {
    const mw = buildMawashi(jIdx);
    const mwW = 256, mwH = 256;
    const mwPx = new Uint8Array(mwW * mwH * 4);
    for (let y = 0; y < mwH; y++) {
      const vt = y / mwH;
      for (let x = 0; x < mwW; x++) {
        const ut = x / mwW;
        const weave = 0.97 + 0.03 * Math.sin(x * 1.4) * Math.cos(y * 1.4);
        const fold = 0.94 + 0.06 * Math.sin(vt * Math.PI * 6) + 0.03 * Math.cos(ut * Math.PI * 8);
        const o = (y * mwW + x) * 4;
        mwPx[o] = Math.round(clamp(232 * weave * fold, 0, 255));
        mwPx[o + 1] = Math.round(clamp(223 * weave * fold, 0, 255));
        mwPx[o + 2] = Math.round(clamp(202 * weave * fold, 0, 255));
        mwPx[o + 3] = 255;
      }
    }
    const mwTex = doc.createTexture('mawashi_tex').setMimeType('image/webp').setImage(
      await sharp(mwPx, { raw: { width: mwW, height: mwH, channels: 4 } }).webp({ quality: 92 }).toBuffer()
    );
    const mwMat = doc.createMaterial('outfit_bottom')
      .setBaseColorTexture(mwTex)
      .setBaseColorFactor([1, 1, 1, 1])
      .setRoughnessFactor(0.88)
      .setMetallicFactor(0.0)
      .setDoubleSided(true);

    mesh.addPrimitive(
      doc.createPrimitive()
        .setAttribute('POSITION', acc('VEC3', mw.posArr))
        .setAttribute('NORMAL', acc('VEC3', mw.nrmArr))
        .setAttribute('TEXCOORD_0', acc('VEC2', mw.uvArr))
        .setAttribute('JOINTS_0', acc('VEC4', mw.jntArr))
        .setAttribute('WEIGHTS_0', acc('VEC4', mw.wgtArr))
        .setIndices(acc('SCALAR', mw.idxArr))
        .setMaterial(mwMat)
    );

    // 3D curly hair clusters
    const hair = buildCurlyHair(jIdx);
    const hairMat = doc.createMaterial('sumo_hair')
      .setBaseColorFactor([0.055, 0.045, 0.048, 1])
      .setRoughnessFactor(0.92)
      .setMetallicFactor(0.0);
    mesh.addPrimitive(
      doc.createPrimitive()
        .setAttribute('POSITION', acc('VEC3', hair.posArr))
        .setAttribute('NORMAL', acc('VEC3', hair.nrmArr))
        .setAttribute('TEXCOORD_0', acc('VEC2', hair.uvArr))
        .setAttribute('JOINTS_0', acc('VEC4', hair.jntArr))
        .setAttribute('WEIGHTS_0', acc('VEC4', hair.wgtArr))
        .setIndices(acc('SCALAR', hair.idxArr))
        .setMaterial(hairMat)
    );

    // Small silver ear stud snapped to actual left earlobe vertex
    const sp = [], sn = [], su = [], sj = [], sw = [], si = [];
    const [ex, ey, ez] = earPos;
    const er = 0.0055;
    for (let lat = 0; lat <= 6; lat++) {
      const th = (lat / 6) * Math.PI;
      for (let lon = 0; lon <= 8; lon++) {
        const ph = (lon / 8) * Math.PI * 2;
        const dx = Math.sin(th) * Math.cos(ph), dy = Math.cos(th), dz = Math.sin(th) * Math.sin(ph);
        sp.push(ex + dx * er, ey + dy * er, ez + dz * er);
        sn.push(dx, dy, dz); su.push(lon / 8, lat / 6);
        sj.push(jIdx.Head, 0, 0, 0); sw.push(1, 0, 0, 0);
      }
    }
    for (let lat = 0; lat < 6; lat++) {
      for (let lon = 0; lon < 8; lon++) {
        const a = lat * 9 + lon, b = a + 1, d = a + 9, e = d + 1;
        si.push(a, d, e, a, e, b);
      }
    }
    const studMat = doc.createMaterial('ear_stud')
      .setBaseColorFactor([0.92, 0.92, 0.96, 1])
      .setRoughnessFactor(0.18)
      .setMetallicFactor(0.88);
    mesh.addPrimitive(
      doc.createPrimitive()
        .setAttribute('POSITION', acc('VEC3', new Float32Array(sp)))
        .setAttribute('NORMAL', acc('VEC3', new Float32Array(sn)))
        .setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(su)))
        .setAttribute('JOINTS_0', acc('VEC4', new Uint16Array(sj)))
        .setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(sw)))
        .setIndices(acc('SCALAR', new Uint16Array(si)))
        .setMaterial(studMat)
    );
  }

  doc.createExtension(EXTTextureWebP).setRequired(true);
  doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({
    method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER,
    encodeSpeed: 5,
    decodeSpeed: 5,
    quantizePosition: 14,
    quantizeNormal: 10,
    quantizeTexcoord: 12,
    quantizeGeneric: 12,
  });

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await io.write(outPath, doc);
  console.log('wrote', path.relative(ROOT, outPath), (fs.statSync(outPath).size / 1024).toFixed(1), 'KB');
}

await buildVariant(path.join(ROOT, 'reference/site-mirror/models/nitin.glb'), path.join(ROOT, 'staff/out/sumo_sonii.glb'), 1024);
await buildVariant(path.join(ROOT, 'reference/site-mirror/models/mobile/nitin.glb'), path.join(ROOT, 'staff/out/sumo_sonii.mobile.glb'), 512);
