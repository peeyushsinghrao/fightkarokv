// rig-sumo.mjs — convert the static Z-up Sumo prototype GLB into desktop & mobile engine-ready
// Mixamo-rigged, UV-textured, Draco-compressed GLBs using nitin.glb as the skeleton & clip donor.
// Usage: node tools/rig-sumo.mjs [--in=path] [--desktop=path] [--mobile=path]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as THREE from 'three';

const req = createRequire(import.meta.url);
const { mergeVertices } = await import('three/examples/jsm/utils/BufferGeometryUtils.js');
const { SimplifyModifier } = await import('three/examples/jsm/modifiers/SimplifyModifier.js');
const { Document, NodeIO } = req('@gltf-transform/core');
const { KHRDracoMeshCompression, EXTTextureWebP, KHRTextureTransform } = req('@gltf-transform/extensions');
const { weld } = req('@gltf-transform/functions');
const draco3d = req('draco3dgltf');
const sharp = req('sharp');

const ROOT = path.resolve(import.meta.dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const IN_GLB = args.in || 'C:/Users/brazi/.gemini/antigravity/brain/c275fc42-ae6e-4f31-9d54-b0eeeb039b78/scratch/sumo-inspect/sumo_character_prototype.glb';
const DONOR_GLB = path.join(ROOT, 'reference/site-mirror/models/nitin.glb');
const OUT_DESKTOP = path.resolve(ROOT, args.desktop || 'staff/out/sumo_sonii.glb');
const OUT_MOBILE = path.resolve(ROOT, args.mobile || 'staff/out/sumo_sonii.mobile.glb');

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lin2srgb = v => Math.round(clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055, 0, 1) * 255);

function rotAroundAxis(p, pivot, axis, angle) {
  const v = new THREE.Vector3(p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]);
  v.applyAxisAngle(axis, angle);
  return [v.x + pivot[0], v.y + pivot[1], v.z + pivot[2]];
}

// Semantic categorization for each mesh node in sumo_character_prototype.glb
function classifyPart(name) {
  if (/^MAWASHI_/.test(name)) return { mat: 'outfit_bottom', group: 'mawashi' };
  if (/^L_(shoulder|upper_arm|elbow|forearm|fist|knuckle|thumb)/.test(name)) return { mat: 'sumo_body', group: 'arm_L' };
  if (/^R_(shoulder|upper_arm|elbow|forearm|fist|knuckle|thumb)/.test(name)) return { mat: 'sumo_body', group: 'arm_R' };
  if (/^L_(thigh|knee|calf|ankle|foot|toe)/.test(name)) return { mat: 'sumo_body', group: 'leg_L' };
  if (/^R_(thigh|knee|calf|ankle|foot|toe)/.test(name)) return { mat: 'sumo_body', group: 'leg_R' };
  if (name === 'neck') return { mat: 'sumo_body', group: 'neck' };
  if (/^(pelvis|abdomen_|chest|L_pectoral|R_pectoral|navel_)/.test(name)) return { mat: 'sumo_body', group: 'torso' };
  return { mat: 'sumo_body', group: 'head' };
}

function decimateTarget(name, triCount, isMobile) {
  if (name.startsWith('hair_curl_')) return isMobile ? 36 : 64;
  if (triCount <= 360) return triCount; // eyes, nostrils, lips, toes, knuckles: keep razor sharp
  if (triCount <= 1400) return Math.round(triCount * (isMobile ? 0.18 : 0.34));
  if (triCount <= 6000) {
    if (/head|cheek|chin|nose/.test(name)) return Math.round(triCount * (isMobile ? 0.16 : 0.30));
    return Math.round(triCount * (isMobile ? 0.10 : 0.22));
  }
  return Math.round(triCount * (isMobile ? 0.065 : 0.14)); // 20480-tri abdomen_lower, head_base, hair_cap
}

const io = new NodeIO()
  .registerExtensions([KHRDracoMeshCompression, EXTTextureWebP, KHRTextureTransform])
  .registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
  });

const srcDoc = await io.read(IN_GLB);
const donorDoc = await io.read(DONOR_GLB);

// 1) Collect all prototype parts in Y-up, +Z-forward coordinates (-px, pz, py)
const rawParts = [];
let minY = Infinity, maxY = -Infinity;
for (const node of srcDoc.getRoot().listNodes()) {
  const mesh = node.getMesh();
  if (!mesh) continue;
  const wm = node.getWorldMatrix();
  const name = node.getName();
  const prims = mesh.listPrimitives();
  const posList = [];
  let rgb = [200, 160, 130];
  let idxArr = [];
  let vBase = 0;

  for (const prim of prims) {
    const posAcc = prim.getAttribute('POSITION');
    const colAcc = prim.getAttribute('COLOR_0');
    const indAcc = prim.getIndices();
    const nV = posAcc.getCount();
    if (colAcc && vBase === 0) {
      const c = colAcc.getElement(0, [0.8, 0.6, 0.5, 1]);
      rgb = [lin2srgb(c[0]), lin2srgb(c[1]), lin2srgb(c[2])];
    }
    for (let i = 0; i < nV; i++) {
      const v = posAcc.getElement(i, [0, 0, 0]);
      const wx = wm[0] * v[0] + wm[4] * v[1] + wm[8] * v[2] + wm[12];
      const wy = wm[1] * v[0] + wm[5] * v[1] + wm[9] * v[2] + wm[13];
      const wz = wm[2] * v[0] + wm[6] * v[1] + wm[10] * v[2] + wm[14];
      // Z-up +Y-forward -> Y-up +Z-forward (det = +1)
      const x = -wx, y = wz, z = wy;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      posList.push(x, y, z);
    }
    if (indAcc) {
      for (let i = 0; i < indAcc.getCount(); i++) idxArr.push(vBase + indAcc.getScalar(i));
    } else {
      for (let i = 0; i < nV; i++) idxArr.push(vBase + i);
    }
    vBase += nV;
  }
  rawParts.push({ name, ...classifyPart(name), rgb, pos: new Float32Array(posList), idx: new Uint32Array(idxArr) });
}

// 2) Uniform height normalization to engine 1.75m (feet touching y=0)
const normScale = 1.75 / (maxY - minY);
const centerOf = names => {
  const s = new Set(Array.isArray(names) ? names : [names]);
  let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const p of rawParts) {
    if (!s.has(p.name)) continue;
    for (let i = 0; i < p.pos.length; i += 3) {
      for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], p.pos[i + a]); max[a] = Math.max(max[a], p.pos[i + a]); }
    }
  }
  return [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
};

for (const p of rawParts) {
  for (let i = 0; i < p.pos.length; i += 3) {
    p.pos[i] *= normScale;
    p.pos[i + 1] = (p.pos[i + 1] - minY) * normScale;
    p.pos[i + 2] *= normScale;
  }
}

// Measure key landmarks AFTER normalization
const lm = {
  pelvis: centerOf('pelvis'),
  abLow: centerOf('abdomen_lower'),
  abUp: centerOf('abdomen_upper'),
  chest: centerOf('chest'),
  neck: centerOf('neck'),
  head: centerOf('head_base'),
  shL: centerOf('L_shoulder'),
  elL: centerOf('L_elbow'),
  faL: centerOf('L_forearm'),
  handL: centerOf('L_fist'),
  shR: centerOf('R_shoulder'),
  elR: centerOf('R_elbow'),
  faR: centerOf('R_forearm'),
  handR: centerOf('R_fist'),
  thighL: centerOf('L_thigh'),
  kneeL: centerOf('L_knee'),
  ankleL: centerOf('L_ankle'),
  footL: centerOf('L_foot'),
  toeL: centerOf(['L_toe_0', 'L_toe_1', 'L_toe_2', 'L_toe_3']),
  thighR: centerOf('R_thigh'),
  kneeR: centerOf('R_knee'),
  ankleR: centerOf('R_ankle'),
  footR: centerOf('R_foot'),
  toeR: centerOf(['R_toe_0', 'R_toe_1', 'R_toe_2', 'R_toe_3']),
};

// 3) Pose A-pose arms cleanly into Mixamo T-pose along +-X at shoulder Y/Z
const AX_Z = new THREE.Vector3(0, 0, 1);
const AX_Y = new THREE.Vector3(0, 1, 0);

function poseArm(side) {
  const isL = side === 'L';
  const sign = isL ? 1 : -1;
  const sh = isL ? lm.shL : lm.shR;
  const el = isL ? lm.elL : lm.elR;
  const ha = isL ? lm.handL : lm.handR;
  // Armpit/shoulder hinge sits slightly inboard of shoulder center
  const shPivot = [sh[0] * 0.78, sh[1], 0];
  const vx = el[0] - shPivot[0], vy = el[1] - shPivot[1];
  // Angle to lift upper arm from downward A-pose up to horizontal +-X
  const angZ = sign * Math.atan2(-vy, Math.abs(vx));
  const elRot1 = rotAroundAxis(el, shPivot, AX_Z, angZ);
  const haRot1 = rotAroundAxis(ha, shPivot, AX_Z, angZ);
  // Now straighten forearm around elRot1 so wrist reaches horizontal Y=shPivot[1], Z=0
  const fx = haRot1[0] - elRot1[0], fy = haRot1[1] - elRot1[1];
  const angZ_fa = sign * Math.atan2(-fy, Math.abs(fx));
  const haRot2 = rotAroundAxis(haRot1, elRot1, AX_Z, angZ_fa);
  // Gentle Y-yaw on upper arm so wrist lands at Z=0
  const angY = sign * Math.atan2(haRot2[2] - shPivot[2], Math.abs(haRot2[0] - shPivot[0]));

  const re = new RegExp(`^${side}_(shoulder|upper_arm|elbow|forearm|fist|knuckle|thumb)`);
  for (const p of rawParts) {
    if (!re.test(p.name)) continue;
    const isShoulder = p.name === `${side}_shoulder`;
    const isLower = new RegExp(`^${side}_(forearm|fist|knuckle|thumb)`).test(p.name);
    const isElbow = p.name === `${side}_elbow`;
    for (let i = 0; i < p.pos.length; i += 3) {
      let pt = [p.pos[i], p.pos[i + 1], p.pos[i + 2]];
      // Shoulder smoothness: inner side attached to chest stays anchored; outer half lifts cleanly
      const shW = isShoulder ? smoothstep(Math.abs(sh[0]) * 0.62, Math.abs(sh[0]) * 1.05, Math.abs(pt[0])) : 1;
      if (shW > 0.001) {
        pt = rotAroundAxis(pt, shPivot, AX_Z, angZ * shW);
        if (isLower || isElbow) {
          const elW = isElbow ? smoothstep(0.0, 0.07, - (pt[0] - elRot1[0]) * 0 + Math.max(0, (pt[0] * sign - elRot1[0] * sign) + 0.04)) : 1;
          pt = rotAroundAxis(pt, elRot1, AX_Z, angZ_fa * elW);
        }
        pt = rotAroundAxis(pt, shPivot, AX_Y, angY * shW);
      }
      p.pos[i] = pt[0]; p.pos[i + 1] = pt[1]; p.pos[i + 2] = pt[2];
    }
  }
  return {
    shPivot,
    elPivot: rotAroundAxis(elRot1, shPivot, AX_Y, angY),
    haPivot: rotAroundAxis(haRot2, shPivot, AX_Y, angY),
  };
}
const armL = poseArm('L');
const armR = poseArm('R');

// 4) Build packed RGB swatch texture (each unique color -> 16x16 cell in 256x256 grid)
const palette = [];
const colorKey = rgb => `${rgb[0]},${rgb[1]},${rgb[2]}`;
const colorMap = new Map();
for (const p of rawParts) {
  const k = colorKey(p.rgb);
  if (!colorMap.has(k)) { colorMap.set(k, palette.length); palette.push(p.rgb); }
}
const GRID = 16, CELL = 16, TEX_SIZE = GRID * CELL;
const texBuf = Buffer.alloc(TEX_SIZE * TEX_SIZE * 4);
for (let id = 0; id < palette.length; id++) {
  const gx = id % GRID, gy = Math.floor(id / GRID);
  const [r, g, b] = palette[id];
  for (let py = 0; py < CELL; py++) {
    for (let px = 0; px < CELL; px++) {
      const o = ((gy * CELL + py) * TEX_SIZE + (gx * CELL + px)) * 4;
      texBuf[o] = r; texBuf[o + 1] = g; texBuf[o + 2] = b; texBuf[o + 3] = 255;
    }
  }
}
const webpTex = await sharp(texBuf, { raw: { width: TEX_SIZE, height: TEX_SIZE, channels: 4 } }).webp({ quality: 95, lossless: true }).toBuffer();

// 5) Reconstruct nitin's 22-bone Mixamo skeleton fitted to Sumo's T-pose landmarks
const dRoot = donorDoc.getRoot();
const dRig = dRoot.listNodes().find(n => n.getName() === 'Rig');
const dSkin = dRoot.listNodes().find(n => n.getName() === 'Nitin').getSkin();
const dJoints = dSkin.listJoints(); // 22 joints

// Compute each donor joint's world quaternion in bind pose (preserved verbatim so clips/applyPose axes align 1:1)
const donorWPos = new Map(), donorWRot = new Map();
for (const j of dJoints) {
  const wp = j.getWorldTranslation();
  const wm = j.getWorldMatrix();
  const m4 = new THREE.Matrix4().fromArray(wm);
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();
  m4.decompose(pos, quat, scl);
  donorWPos.set(j.getName(), [wp[0], wp[1], wp[2]]);
  donorWRot.set(j.getName(), quat);
}

// Target world coordinates for Sumo's 22 Mixamo joints
const hipY = (lm.thighL[1] + lm.pelvis[1]) * 0.5 + 0.04; // ~0.68m
const footY = 0.055;
const sumoWPos = {
  Hips:          [0, hipY, 0],
  LeftUpLeg:     [lm.thighL[0] * 0.88, hipY - 0.04, 0],
  LeftLeg:       [lm.kneeL[0], lm.kneeL[1], 0],
  LeftFoot:      [lm.footL[0], footY, 0],
  LeftToeBase:   [lm.footL[0], 0.02, lm.toeL[2]],
  RightUpLeg:    [lm.thighR[0] * 0.88, hipY - 0.04, 0],
  RightLeg:      [lm.kneeR[0], lm.kneeR[1], 0],
  RightFoot:     [lm.footR[0], footY, 0],
  RightToeBase:  [lm.footR[0], 0.02, lm.toeR[2]],
  Spine:         [0, lm.abLow[1] - 0.04, 0],
  Spine1:        [0, lm.abUp[1] - 0.02, 0],
  Spine2:        [0, lm.chest[1] - 0.02, 0],
  Neck:          [0, lm.neck[1] - 0.04, 0],
  Head:          [0, lm.head[1] - 0.07, 0.015],
  LeftShoulder:  [armL.shPivot[0] * 0.45, armL.shPivot[1], 0],
  LeftArm:       [armL.shPivot[0], armL.shPivot[1], 0],
  LeftForeArm:   [armL.elPivot[0], armL.elPivot[1], 0],
  LeftHand:      [armL.haPivot[0], armL.haPivot[1], 0],
  RightShoulder: [armR.shPivot[0] * 0.45, armR.shPivot[1], 0],
  RightArm:      [armR.shPivot[0], armR.shPivot[1], 0],
  RightForeArm:  [armR.elPivot[0], armR.elPivot[1], 0],
  RightHand:     [armR.haPivot[0], armR.haPivot[1], 0],
};

// Joint index lookup in dJoints order
const jIdx = Object.fromEntries(dJoints.map((j, i) => [j.getName(), i]));

// Segment proximity weight calculator per semantic body group
function ptSegDist(p, a, b) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
  const len2 = abx * abx + aby * aby + abz * abz || 1e-8;
  const t = clamp(((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / len2, 0, 1);
  const dx = p[0] - (a[0] + t * abx), dy = p[1] - (a[1] + t * aby), dz = p[2] - (a[2] + t * abz);
  return { d: Math.hypot(dx, dy, dz), t };
}

function skinVertex(p, group, partName) {
  const addW = (acc, name, w) => { if (w > 1e-4) acc[name] = (acc[name] || 0) + w; };
  const acc = {};
  if (group === 'head') {
    const blendNeck = partName === 'head_base' || partName === 'chin' ? (1 - smoothstep(sumoWPos.Neck[1], sumoWPos.Head[1], p[1])) * 0.18 : 0;
    addW(acc, 'Head', 1 - blendNeck);
    addW(acc, 'Neck', blendNeck);
  } else if (group === 'neck') {
    const u = smoothstep(sumoWPos.Spine2[1], sumoWPos.Head[1], p[1]);
    addW(acc, 'Spine2', Math.max(0, 1 - u * 2) * 0.4);
    addW(acc, 'Neck', 1 - Math.abs(u - 0.5));
    addW(acc, 'Head', Math.max(0, u * 2 - 1) * 0.55);
  } else if (group === 'torso' || group === 'mawashi') {
    if (/pectoral/.test(partName)) {
      addW(acc, 'Spine1', 0.52);
      addW(acc, 'Spine2', 0.48);
    } else {
      const spineChain = ['Hips', 'Spine', 'Spine1', 'Spine2'];
      const ys = spineChain.map(k => sumoWPos[k][1]);
      for (let k = 0; k < spineChain.length; k++) {
        const distY = Math.abs(p[1] - ys[k]);
        addW(acc, spineChain[k], Math.exp(-Math.pow(distY / 0.16, 2)));
      }
      // High lateral chest blends slightly with LeftShoulder/RightShoulder
      if (p[1] > sumoWPos.Spine1[1] && Math.abs(p[0]) > 0.16) {
        const shW = smoothstep(0.16, 0.34, Math.abs(p[0])) * smoothstep(sumoWPos.Spine1[1], sumoWPos.Spine2[1] + 0.08, p[1]) * 0.35;
        addW(acc, p[0] > 0 ? 'LeftShoulder' : 'RightShoulder', shW);
      }
    }
    // Lower pelvis / hanging mawashi panel follows slight hip split cleanly
    if (group === 'mawashi' && p[1] < hipY - 0.05 && Math.abs(p[0]) > 0.12) {
      const legW = smoothstep(hipY - 0.05, hipY - 0.25, p[1]) * smoothstep(0.12, 0.28, Math.abs(p[0])) * 0.35;
      addW(acc, p[0] > 0 ? 'LeftUpLeg' : 'RightUpLeg', legW);
    }
  } else if (group === 'arm_L' || group === 'arm_R') {
    const s = group === 'arm_L' ? 'Left' : 'Right';
    const xAbs = Math.abs(p[0]);
    if (partName.endsWith('shoulder')) {
      const u = smoothstep(Math.abs(sumoWPos[s + 'Shoulder'][0]) * 0.65, Math.abs(sumoWPos[s + 'Arm'][0]) + 0.08, xAbs);
      addW(acc, 'Spine2', Math.max(0.05, (1 - u) * 0.65));
      addW(acc, s + 'Shoulder', 0.45 + 0.4 * (1 - Math.abs(u - 0.5) * 2));
      addW(acc, s + 'Arm', u * 0.75);
    } else if (/upper_arm/.test(partName)) {
      const { t } = ptSegDist(p, sumoWPos[s + 'Arm'], sumoWPos[s + 'ForeArm']);
      addW(acc, s + 'Shoulder', (1 - smoothstep(0, 0.25, t)) * 0.25);
      addW(acc, s + 'Arm', 1 - smoothstep(0.75, 1.0, t) * 0.35);
      addW(acc, s + 'ForeArm', smoothstep(0.75, 1.0, t) * 0.35);
    } else if (/elbow/.test(partName)) {
      const { t } = ptSegDist(p, sumoWPos[s + 'Arm'], sumoWPos[s + 'ForeArm']);
      const e = smoothstep(0.65, 1.0, t);
      addW(acc, s + 'Arm', 0.55 - 0.2 * e);
      addW(acc, s + 'ForeArm', 0.45 + 0.2 * e);
    } else if (/forearm/.test(partName)) {
      const { t } = ptSegDist(p, sumoWPos[s + 'ForeArm'], sumoWPos[s + 'Hand']);
      addW(acc, s + 'Arm', (1 - smoothstep(0, 0.22, t)) * 0.25);
      addW(acc, s + 'ForeArm', 1 - smoothstep(0.78, 1.0, t) * 0.35);
      addW(acc, s + 'Hand', smoothstep(0.78, 1.0, t) * 0.35);
    } else {
      addW(acc, s + 'Hand', 1);
    }
  } else if (group === 'leg_L' || group === 'leg_R') {
    const s = group === 'leg_L' ? 'Left' : 'Right';
    if (/thigh/.test(partName)) {
      const topW = smoothstep(hipY - 0.14, hipY + 0.06, p[1]) * 0.35;
      const botW = (1 - smoothstep(sumoWPos[s + 'Leg'][1], sumoWPos[s + 'Leg'][1] + 0.14, p[1])) * 0.35;
      addW(acc, 'Hips', topW);
      addW(acc, s + 'UpLeg', Math.max(0.25, 1 - topW - botW));
      addW(acc, s + 'Leg', botW);
    } else if (/knee/.test(partName)) {
      const u = smoothstep(sumoWPos[s + 'Leg'][1] - 0.06, sumoWPos[s + 'Leg'][1] + 0.06, p[1]);
      addW(acc, s + 'UpLeg', 0.35 + u * 0.35);
      addW(acc, s + 'Leg', 0.65 - u * 0.35);
    } else if (/calf/.test(partName)) {
      const topW = smoothstep(sumoWPos[s + 'Leg'][1] - 0.12, sumoWPos[s + 'Leg'][1] + 0.03, p[1]) * 0.25;
      const botW = (1 - smoothstep(sumoWPos[s + 'Foot'][1], sumoWPos[s + 'Foot'][1] + 0.10, p[1])) * 0.3;
      addW(acc, s + 'UpLeg', topW);
      addW(acc, s + 'Leg', Math.max(0.3, 1 - topW - botW));
      addW(acc, s + 'Foot', botW);
    } else if (/ankle/.test(partName)) {
      addW(acc, s + 'Leg', 0.35);
      addW(acc, s + 'Foot', 0.65);
    } else if (/toe/.test(partName)) {
      addW(acc, s + 'Foot', 0.25);
      addW(acc, s + 'ToeBase', 0.75);
    } else {
      const toeW = smoothstep(0.06, sumoWPos[s + 'ToeBase'][2], p[2]) * 0.45;
      addW(acc, s + 'Foot', 1 - toeW);
      addW(acc, s + 'ToeBase', toeW);
    }
  }

  const pairs = Object.entries(acc).sort((a, b) => b[1] - a[1]).slice(0, 4);
  let sum = pairs.reduce((s, x) => s + x[1], 0) || 1;
  const j4 = [0, 0, 0, 0], w4 = [0, 0, 0, 0];
  for (let i = 0; i < pairs.length; i++) { j4[i] = jIdx[pairs[i][0]]; w4[i] = pairs[i][1] / sum; }
  return [j4, w4];
}

// 6) Decimate + merge + rig + write GLB for desktop and mobile
async function buildVariant(outPath, isMobile) {
  const modifier = new SimplifyModifier();
  const buckets = {
    sumo_body: { pos: [], norm: [], uv: [], joints: [], weights: [], idx: [] },
    outfit_bottom: { pos: [], norm: [], uv: [], joints: [], weights: [], idx: [] },
  };

  for (const part of rawParts) {
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(part.pos.slice(), 3));
    g.setIndex(new THREE.BufferAttribute(part.idx.slice(), 1));
    // Weld duplicate vertices per sub-part before Simplification so topology stays watertight
    g = mergeVertices(g, 1e-4);
    const curTris = g.index.count / 3;
    const tgtTris = decimateTarget(part.name, curTris, isMobile);
    if (tgtTris < curTris - 8) {
      const removeVerts = Math.floor((g.attributes.position.count) * (1 - tgtTris / curTris));
      if (removeVerts > 0 && g.attributes.position.count - removeVerts >= 12) {
        const gSimp = await modifier.modify(g, removeVerts);
        if (gSimp?.attributes?.position?.count >= 12) {
          g.dispose();
          g = gSimp;
        } else {
          gSimp.dispose();
        }
      }
    }
    // Convert back to indexed if SimplifyModifier returned non-indexed
    if (!g.index) g = mergeVertices(g, 1e-4);
    g.computeVertexNormals();

    const bk = buckets[part.mat];
    const baseV = bk.pos.length / 3;
    const pAttr = g.attributes.position;
    const nAttr = g.attributes.normal;
    const colId = colorMap.get(colorKey(part.rgb));
    const u = ((colId % GRID) + 0.5) / GRID;
    const v = (Math.floor(colId / GRID) + 0.5) / GRID; // glTF TEXCOORD_0 (0,0) = top-left of WebP image

    for (let i = 0; i < pAttr.count; i++) {
      const px = pAttr.getX(i), py = pAttr.getY(i), pz = pAttr.getZ(i);
      bk.pos.push(px, py, pz);
      bk.norm.push(nAttr.getX(i), nAttr.getY(i), nAttr.getZ(i));
      bk.uv.push(u, v);
      const [j4, w4] = skinVertex([px, py, pz], part.group, part.name);
      bk.joints.push(...j4);
      bk.weights.push(...w4);
    }
    const ind = g.index;
    for (let i = 0; i < ind.count; i++) bk.idx.push(baseV + ind.getX(i));
    g.dispose();
  }

  // Create glTF-Transform document
  const doc = new Document();
  const buf = doc.createBuffer();
  const tex = doc.createTexture('sumo_palette').setMimeType('image/webp').setImage(webpTex);
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);

  const mesh = doc.createMesh('SumoSonii');
  for (const matName of ['sumo_body', 'outfit_bottom']) {
    const bk = buckets[matName];
    const mat = doc.createMaterial(matName)
      .setBaseColorTexture(tex)
      .setBaseColorFactor([1, 1, 1, 1])
      .setRoughnessFactor(matName === 'outfit_bottom' ? 0.88 : 0.72)
      .setMetallicFactor(0.02)
      .setDoubleSided(matName === 'outfit_bottom');
    const prim = doc.createPrimitive()
      .setAttribute('POSITION', acc('VEC3', new Float32Array(bk.pos)))
      .setAttribute('NORMAL', acc('VEC3', new Float32Array(bk.norm)))
      .setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(bk.uv)))
      .setAttribute('JOINTS_0', acc('VEC4', new Uint16Array(bk.joints)))
      .setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(bk.weights)))
      .setIndices(acc('SCALAR', new Uint32Array(bk.idx)))
      .setMaterial(mat);
    mesh.addPrimitive(prim);
  }

  // Build fitted Mixamo skeleton mirroring donor parent/child & exact local R quaternions
  const rigNode = doc.createNode('Rig');
  const meshNode = doc.createNode('SumoSonii').setMesh(mesh);
  rigNode.addChild(meshNode);

  const newNodes = new Map();
  for (const j of dJoints) {
    const jn = doc.createNode(j.getName()).setRotation(j.getRotation()).setScale(j.getScale());
    newNodes.set(j.getName(), jn);
  }
  for (const j of dJoints) {
    const name = j.getName();
    const par = j.getParentNode();
    const curW = sumoWPos[name];
    if (par && newNodes.has(par.getName())) {
      newNodes.get(par.getName()).addChild(newNodes.get(name));
      const parW = sumoWPos[par.getName()];
      const deltaW = new THREE.Vector3(curW[0] - parW[0], curW[1] - parW[1], curW[2] - parW[2]);
      deltaW.applyQuaternion(donorWRot.get(par.getName()).clone().invert());
      newNodes.get(name).setTranslation([deltaW.x, deltaW.y, deltaW.z]);
    } else {
      rigNode.addChild(newNodes.get(name));
      newNodes.get(name).setTranslation(curW);
    }
  }

  // Compute inverseBindMatrices directly from constructed world matrices
  const ibm = new Float32Array(dJoints.length * 16);
  const rootScene = doc.createScene('Scene').addChild(rigNode);
  for (let i = 0; i < dJoints.length; i++) {
    const jn = newNodes.get(dJoints[i].getName());
    const wm = new THREE.Matrix4().fromArray(jn.getWorldMatrix()).invert();
    ibm.set(wm.elements, i * 16);
  }
  const skin = doc.createSkin('SumoSkin').setInverseBindMatrices(acc('MAT4', ibm));
  for (const j of dJoints) skin.addJoint(newNodes.get(j.getName()));
  meshNode.setSkin(skin);

  // Copy all 22 donor combat animations cleanly
  const yRatio = sumoWPos.Hips[1] / donorWPos.get('Hips')[1];
  for (const srcAnim of donorDoc.getRoot().listAnimations()) {
    const anim = doc.createAnimation(srcAnim.getName());
    const sampMap = new Map();
    for (const ch of srcAnim.listChannels()) {
      const targetName = ch.getTargetNode()?.getName();
      if (!targetName || !newNodes.has(targetName)) continue;
      const pathName = ch.getTargetPath();
      if (targetName !== 'Hips' && pathName === 'translation') continue; // only Hips translates in Mixamo clips
      const srcSamp = ch.getSampler();
      let dstSamp = sampMap.get(srcSamp);
      if (!dstSamp) {
        const srcOut = srcSamp.getOutput();
        const inArr = srcSamp.getInput().getArray().slice();
        let outArr = srcOut.getArray().slice();
        if (targetName === 'Hips' && pathName === 'translation') {
          for (let k = 0; k < outArr.length; k += 3) {
            outArr[k] *= yRatio;
            outArr[k + 1] *= yRatio;
            outArr[k + 2] *= yRatio;
          }
        }
        const outAcc = acc(srcOut.getType(), outArr).setNormalized(srcOut.getNormalized());
        dstSamp = doc.createAnimationSampler()
          .setInterpolation(srcSamp.getInterpolation())
          .setInput(acc('SCALAR', inArr))
          .setOutput(outAcc);
        sampMap.set(srcSamp, dstSamp);
        anim.addSampler(dstSamp);
      }
      anim.addChannel(doc.createAnimationChannel().setTargetNode(newNodes.get(targetName)).setTargetPath(pathName).setSampler(dstSamp));
    }
  }

  // Note: Do NOT call weld() on skinned primitive with normalized indices/uvs unless keeping vertices identical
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
  const trisTotal = (buckets.sumo_body.idx.length + buckets.outfit_bottom.idx.length) / 3;
  console.log(`wrote ${path.relative(ROOT, outPath)}: ${trisTotal} tris, ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB, joints=${dJoints.length}, anims=${donorDoc.getRoot().listAnimations().length}`);
}

await buildVariant(OUT_DESKTOP, false);
await buildVariant(OUT_MOBILE, true);
