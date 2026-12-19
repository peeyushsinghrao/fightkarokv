// Turn staff/super/duggu_sir.js (PAHADA STORM) into the BPT MEGA-COMBO.
import fs from 'node:fs';
const f = new URL('../staff/super/duggu_sir.js', import.meta.url);
let s = fs.readFileSync(f, 'utf8');
if (s.includes('// BPT-MEGA')) { console.log('already patched'); process.exit(0); }
const cut = (a, b, text) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('markers: ' + a.slice(0, 40)); s = s.slice(0, i) + text + s.slice(j); };
const rep = (a, b) => { if (!s.includes(a)) throw new Error('anchor: ' + a.slice(0, 60)); s = s.replace(a, b); };

rep('import { N as Group, W as Mesh, m as BoxGeo, xt as V3 } from "./three-JO4bes34.js";', '// BPT-MEGA\nimport { N as Group, W as Mesh, m as BoxGeo, xt as V3, Q as PlaneGeo, G as BasicMat } from "./three-JO4bes34.js";');
const T0 = 'const T = { BELL: .15, BOARD: .7, WRITE: 1.5, RAIN: 3.5, WIND: 4.0, HIT: 4.5, END: 7.8 };';
rep(T0, 'const T = { BELL: .15, BOARD: .7, WRITE: 1.5, RAIN: 3.9, WIND: 4.4, HIT: 4.9, END: 8.2 };');

// ---- constructor: replace the ten chalk lines with a triangle (4 thin planes + 5 letters + note) ----
cut('    // ten chalk lines, revealed left-to-right', '    // x rain', `    // triangle ABC, DE parallel to BC (drawn line by line)
    const bx = 0, by = BOARD_Y - .1, A = [bx, by + 1.0], Bp = [bx - 1.5, by - .9], Cp = [bx + 1.5, by - .9];
    const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], Dp = mid(A, Bp, .45), Ep = mid(A, Cp, .45);
    this.tri = [[A, Bp, 1.5], [A, Cp, 1.95], [Bp, Cp, 2.4], [Dp, Ep, 3.0]].map(([p, q, t0], k) => {
      const m = new Mesh(new PlaneGeo(1, k === 3 ? .09 : .07), new BasicMat({ color: 16775398, transparent: true, depthWrite: false, side: 2 }));
      m.visible = false; m.renderOrder = 4; this.root.add(m); return { m, p, q, t0, len: Math.hypot(q[0] - p[0], q[1] - p[1]), ang: Math.atan2(q[1] - p[1], q[0] - p[0]) };
    });
    this.rows = [[A, "A", 1.5, [0, .3]], [Bp, "B", 1.9, [-.3, -.2]], [Cp, "C", 2.35, [.3, -.2]], [Dp, "D", 3.05, [-.32, .05]], [Ep, "E", 3.1, [.32, .05]]].map(([pt, ch, t0, off]) => {
      const c = this.card(128, 128, .42, g => { g.font = \`bold 100px \${FONT}\`; g.fillStyle = "#ffe27a"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 64, 70); });
      c.renderOrder = 5; c.userData = { pt, off, t0 }; return c;
    });
    this.note = this.card(900, 130, .62, g => { g.font = \`bold 60px \${FONT}\`; g.fillStyle = "#fffbe6"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DE \\u2225 BC  \\u21d2  AD/AB = AE/AC", 450, 66); });
    this.note.renderOrder = 5;
`);

// ---- show(): replace the chalk-line block ----
cut('    // ---- chalk lines ----', '    // ---- x rain ----', `    // ---- triangle drawing ----
    this.tri.forEach(ln => {
      const p = clamp01((e - ln.t0) / .5); ln.m.visible = p > 0 && bOut < 1; if (!ln.m.visible) return;
      const len = ln.len * p, mx = ln.p[0] + Math.cos(ln.ang) * len / 2, my = ln.p[1] + Math.sin(ln.ang) * len / 2 - 3 * bOut;
      ln.m.position.set(mx, my, BOARD_Z + .06); ln.m.rotation.z = ln.ang; ln.m.scale.x = Math.max(.001, len); ln.m.material.opacity = 1 - bOut;
      if (p > 0 && p < 1 && Math.random() < .5) d.fx.particles.emit(this.v1.set(ln.p[0] + Math.cos(ln.ang) * len, ln.p[1] + Math.sin(ln.ang) * len, BOARD_Z + .2), { count: 1, speed: .4, color: 16775398, life: .5, size: .07, gravity: 1.5, drag: 2 });
    });
    this.rows.forEach(r => { const u = r.userData; r.visible = e > u.t0 && e < T.END - .05 && bOut < 1; if (r.visible) { r.position.set(u.pt[0] + u.off[0], u.pt[1] + u.off[1] - 3 * bOut, BOARD_Z + .08); r.material.opacity = clamp01((e - u.t0) / .25) * (1 - bOut); } });
    this.note.visible = e > 3.6 && e < T.END - .05 && bOut < 1; if (this.note.visible) { this.note.position.set(0, BOARD_Y - 1.55 - 3 * bOut, BOARD_Z + .06); this.note.material.opacity = clamp01((e - 3.6) / .4) * (1 - bOut); }

`);

// ---- speech / words ----
rep('d.speech("caster", "Sab copy nikalo! Aaj surprise test hai!")', 'd.speech("caster", "Chup! Sab chup! BPT ka proof likho... abhi!")');
rep('d.speech("target", "Sir... kal kar loonga!")', 'd.speech("target", "Sir... BPT kya hota hai?!")');
rep('ROWS.forEach((_, i) => this.cue(T.WRITE + i * .22) && d.audio.sfx("pen_scribble", .5, .9 + (i % 3) * .1));', 'this.tri.forEach(ln => this.cue(ln.t0) && d.audio.sfx("pen_scribble", .5, .9 + (ln.t0 % 2) * .3));');
rep('this.cue(2.2) && d.speech("caster", "Do ekam do, do dooni chaar...");', 'this.cue(3.1) && d.speech("caster", "DE parallel BC... ab proof karo!");');
rep('this.cue(3.2) && (d.audio.sfx("drumroll", .8), d.speech("caster", "Aur ab... homework!"));', 'this.cue(3.7) && (d.audio.sfx("drumroll", .8), d.speech("target", "..."), d.speech("caster", "Nahi aata? Toh khade ho jao!"));');
rep('d.speech("caster", "RD Sharma ka answer? ZERO!")', 'd.speech("caster", "Proof? ZERO! Kal copy leke aana!")');
rep('"ANSWER: ZERO!"', '"PROOF? ZERO!"');
rep('d.speech("caster", "Pahada yaad rakhna!")', 'd.speech("caster", "BPT yaad rakhna, warna phir milenge!")');
// unused leftovers from the old table
s = s.replace(/const ROWS = .*?\n/, '');
fs.writeFileSync(f, s);
console.log('super patched to BPT mega-combo');
