// "BPT PROOF KARO!" entrance for Duggu Sir.
// NOT a module: tools/build-staff.mjs injects this text into the game's main bundle at module scope (just before the exports),
// because the entry helpers are not exported. Names used below are the pinned build's top-level bindings, verified against the
// Melodi / Vijay entry classes: DD (entry base), P (pose patch), B (stance pose), Vl (walk cycle: time, distance, dir, id),
// F (pose blend), L (ease), W (span), i_ (time cue), a_ (opacity), j (glow sprite), C (Mesh), S (PlaneGeometry), h (MeshBasicMaterial),
// D (Vector3), r_ (canvas texture), Ep (emoji texture).
// The Duggu entry timeline (seconds) matches the 8.4s voice clip: "Chup! Sab chup! | copy nikalo aur BPT ka proof likho |
// abhi, isi waqt! | jo nahi kar paya na, woh bahar khada hoga!"
var __DUGGU_ENTRY = { BELL: .1, WALK0: .4, WALK1: 2.4, BOARD: 1.9, DRAW: 2.7, TITLE: 4.55, POINT: 5.7, THREAT: 6.9 };
var __DugguEntry = class extends DD {
  constructor(d) {
    super(d, 726549, 2776120);
    this.length = 9.7; this.lineAt = 8.7; this.music = "__DUGGU_ENTRY_CLIP__";
    const E = __DUGGU_ENTRY, o = this.dir, other = d.other.x;
    this.startX = -o * (6.5 - .6); this.cx = (this.homeX + other) / 2; this.dist = 0;
    try { d.audio.preloadClips([this.music]); } catch (e) {}
    // blackboard
    const tex = r_(1024, 600, g => {
      g.fillStyle = "#6b4423"; g.fillRect(0, 0, 1024, 600); g.fillStyle = "#1f5a3f"; g.fillRect(28, 28, 968, 530);
      g.fillStyle = "rgba(255,255,255,.05)"; for (let k = 0; k < 12; k++) g.fillRect(40 + k * 83 % 900, 40 + k * 121 % 500, 200, 12);
      g.fillStyle = "#a5742f"; g.fillRect(150, 566, 724, 14);
      g.fillStyle = "#fffbe6"; g.font = "bold 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CLASS 10 • BPT", 512, 62);
    });
    this.board = new C(new S(6.4, 3.75), new h({ map: tex, transparent: true, opacity: 0, depthWrite: false, side: 2 }));
    this.board.position.set(this.cx, 2.55, -2.3); this.board.renderOrder = 2; this.root.add(this.board);
    // triangle ABC with DE parallel to BC (board-local, drawn progressively with thin planes)
    const bx = this.cx, by = 2.45, bz = -2.22;
    const A = [bx, by + 1.05], Bp = [bx - 1.55, by - .95], Cp = [bx + 1.55, by - .95];
    const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const Dp = lerp2(A, Bp, .45), Ep2 = lerp2(A, Cp, .45);
    const lineMat = () => new h({ color: 16775398, transparent: true, opacity: 1, depthWrite: false, side: 2 });
    this.lines = [[A, Bp, E.DRAW], [A, Cp, E.DRAW + .45], [Bp, Cp, E.DRAW + .9], [Dp, Ep2, E.DRAW + 1.5]].map(([p, q, t0], k) => {
      const m = new C(new S(1, k === 3 ? .09 : .07), lineMat()); m.visible = false; m.renderOrder = 4; this.root.add(m);
      return { m, p, q, t0, len: Math.hypot(q[0] - p[0], q[1] - p[1]), ang: Math.atan2(q[1] - p[1], q[0] - p[0]), dep: k === 3 };
    });
    this.dots = [[A, "A", E.DRAW], [Bp, "B", E.DRAW + .3], [Cp, "C", E.DRAW + .75], [Dp, "D", E.DRAW + 1.55], [Ep2, "E", E.DRAW + 1.6]].map(([pt, ch, t0]) => {
      const tx = r_(128, 128, g => { g.font = "bold 100px Arial Black, Arial"; g.fillStyle = "#ffe27a"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 64, 70); });
      const m = new C(new S(.45, .45), new h({ map: tx, transparent: true, opacity: 0, depthWrite: false, side: 2 }));
      const off = ch === "A" ? [0, .34] : ch === "B" ? [-.32, -.2] : ch === "C" ? [.32, -.2] : ch === "D" ? [-.34, .05] : [.34, .05];
      m.position.set(pt[0] + off[0], pt[1] + off[1], bz + .05); m.renderOrder = 5; this.root.add(m); return { m, t0 };
    });
    // the proof note that appears under the triangle
    const note = r_(900, 140, g => { g.font = "bold 62px Arial Black, Arial"; g.fillStyle = "#fffbe6"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DE ∥ BC  ⇒  AD/AB = AE/AC", 450, 70); });
    this.note = new C(new S(4.6, .72), new h({ map: note, transparent: true, opacity: 0, depthWrite: false, side: 2 }));
    this.note.position.set(bx, by - 1.35, bz + .04); this.note.renderOrder = 5; this.root.add(this.note);
    // RD Sharma under his arm
    const cover = r_(256, 340, g => { g.fillStyle = "#c0272d"; g.fillRect(4, 4, 248, 332); g.fillStyle = "#f6d04d"; g.fillRect(16, 72, 224, 5); g.fillRect(16, 262, 224, 5); g.fillStyle = "#fff"; g.font = "bold 40px Arial Black, Arial"; g.textAlign = "center"; g.fillText("R.D.", 128, 48); g.fillText("SHARMA", 128, 118); g.font = "bold 24px Arial"; g.fillText("MATHEMATICS", 128, 160); g.fillStyle = "#f6d04d"; g.fillText("CLASS X", 128, 200); });
    this.book = new C(new S(.34, .45), new h({ map: cover, transparent: true, depthWrite: false, side: 2 })); this.book.renderOrder = 6; this.root.add(this.book);
    this.glow = j(16774856, 3.2, 0); this.root.add(this.glow);
    this.tf = { x: this.startX, y: 0, z: 0, yaw: this.yawToward(1, 0), roll: 0 };
    this.pose = B(0, d.fighter.char.id);
  }
  // pose helpers -----------------------------------------------------------
  carry(t, dist) { return P(Vl(t, dist, 1, this.d.fighter.char.id), { lShF: .95, lShO: .28, lShT: 0, lEl: 1.7, lHand: 1, headF: -.06, spineF: .02 }); }
  sternPose(t) { return P(B(t, this.d.fighter.char.id), { headF: -.12, spineF: -.06, chestF: -.05, lShF: .9, lShO: .3, lEl: 1.7, lHand: 1, rShF: .25, rShO: .35, rEl: 1.3, rHand: 1 }); }
  chalkPose(t) { const w = Math.sin(t * 15) * .1; return P(B(t, this.d.fighter.char.id), { headF: -.05, spineF: -.04, rShF: 1.75 + w, rShO: .45, rShT: 0, rEl: .55 + w * 1.4, rHand: 0, lShF: .2, lShO: .3, lEl: 1.4, lHand: 1 }); }
  pointPose(t) { return P(B(t, this.d.fighter.char.id), { headF: -.18, spineF: -.1, chestF: -.08, rShF: 1.55, rShO: .55, rShT: .2, rEl: .05, rHand: 0, lShF: .15, lShO: .3, lEl: 1.4, lHand: 1 }); }
  hipsPose(t) { const b = Math.sin(t * 3) * .02; return P(B(t, this.d.fighter.char.id), { headF: -.2 + b, headT: .18, spineF: -.08, lShF: .1, lShO: .75, lEl: 1.9, lHand: 1, rShF: .1, rShO: .75, rEl: 1.9, rHand: 1 }); }
  glassesPose(t) { return P(B(t, this.d.fighter.char.id), { headF: -.1, rShF: 1.95, rShO: .15, rShT: 0, rEl: 2.35, rHand: 1, lShF: .1, lShO: .75, lEl: 1.9, lHand: 1 }); }

  beat(dt, t, prev) {
    const d = this.d, E = __DUGGU_ENTRY, o = this.dir, cue = x => i_(t, prev, x), id = d.fighter.char.id;
    // ---- cues (audio / popups / title) ----
    cue(E.BELL) && (d.audio.sfx("bell", .9), d.hud.flash("rgba(255,240,200,0.5)", 160));
    cue(E.WALK0 + .1) && d.audio.whoosh();
    cue(E.BOARD) && (d.audio.sfx("shimmer", .7), d.audio.whoosh());
    for (const ln of this.lines) cue(ln.t0) && d.audio.sfx("pen_scribble", .55, ln.dep ? 1.25 : .95);
    cue(E.DRAW + 1.5) && d.popup("DE ∥ BC 📐", this.v1.set(this.cx, 3.7, 0), "#ffe27a");
    if (cue(E.TITLE)) { d.hud.cinemaTitle("BPT PROOF KARO!", "DUGGU DON · MATHS KA MAHA-GURU"); d.audio.boom(); d.audio.sfx("stamp_slam", .9); d.cam.shake(.18, .4); d.hud.flash("rgba(255,255,255,0.6)", 140); d.arena.cheer(1.1);
      d.fx.shockwave(this.v1.set(this.homeX, .05, 0), 16775398, .6, 2.2); d.fx.particles.emit(this.v1.set(this.homeX, 1.6, .2), { count: 36, speed: 5, color: 16775398, life: .9, size: .11, gravity: 3, drag: 1.5 }); }
    cue(E.POINT) && d.popup("😡 COPY NIKALO!", this.v1.set(this.homeX - o * .9, 2.3, .4), "#ff6b4a");
    cue(E.THREAT) && (d.audio.sfx("drumroll", .6), d.popup("BAHAR KHADA HOGA 🚪", this.v1.set(this.homeX + o * 1.1, 2.2, .4), "#ff4a4a"), d.arena.cheer(.9));
    cue(8.55) && d.popup("*glasses adjust* 🤓", this.v1.set(this.homeX - o * .5, 2.1, .4), "#ffffff");
    // ---- board / drawing ----
    const bIn = L(W(t, E.BOARD, E.BOARD + .7)), bOut = W(t, this.handback - .5, this.handback + .2);
    this.board.material.opacity = bIn * (1 - bOut); this.board.position.y = 2.55 + (1 - bIn) * 3.2;
    for (const ln of this.lines) {
      const p = L(W(t, ln.t0, ln.t0 + .55)); ln.m.visible = p > 0 && bOut < 1; if (!ln.m.visible) continue;
      const len = ln.len * p, mx = ln.p[0] + Math.cos(ln.ang) * len / 2, my = ln.p[1] + Math.sin(ln.ang) * len / 2;
      ln.m.position.set(mx, my, -2.2); ln.m.rotation.z = ln.ang; ln.m.scale.x = Math.max(.001, len);
      ln.m.material.opacity = 1 - bOut;
      if (p > 0 && p < 1 && Math.random() < .6) d.fx.particles.emit(this.v1.set(ln.p[0] + Math.cos(ln.ang) * len, ln.p[1] + Math.sin(ln.ang) * len, -2.1), { count: 1, speed: .4, color: 16775398, life: .5, size: .06, gravity: 1.5, drag: 2 });
    }
    for (const dt2 of this.dots) dt2.m.material.opacity = L(W(t, dt2.t0, dt2.t0 + .25)) * (1 - bOut);
    this.note.material.opacity = L(W(t, E.DRAW + 2.4, E.DRAW + 2.9)) * (1 - bOut);
    // ---- walk-in ----
    const wk = W(t, E.WALK0, E.WALK1), x = this.startX + (this.homeX - this.startX) * (wk < 1 ? wk * (1.12 - .12 * wk) : 1);
    this.dist = Math.abs(x - this.startX);
    this.tf = { x, y: 0, z: 0, yaw: this.yawToward(L(W(t, E.WALK1 - .3, E.WALK1 + .4)) * .0 + (t > E.WALK1 ? .55 : 0), t > E.POINT ? o * .5 : 0), roll: 0 };
    // ---- poses ----
    let pose;
    if (t < E.WALK1) pose = t < E.WALK0 ? this.sternPose(t) : this.carry(t, this.dist);
    else if (t < E.DRAW) pose = F(this.carry(t, this.dist), this.sternPose(t), L(W(t, E.WALK1, E.WALK1 + .35)));
    else if (t < E.DRAW + 2.0) pose = F(this.sternPose(t), this.chalkPose(t), L(W(t, E.DRAW, E.DRAW + .3)));
    else if (t < E.POINT) pose = F(this.chalkPose(t), this.sternPose(t), L(W(t, E.DRAW + 2.0, E.DRAW + 2.4)));
    else if (t < E.THREAT) pose = F(this.sternPose(t), this.pointPose(t), L(W(t, E.POINT, E.POINT + .3)));
    else if (t < 8.5) pose = F(this.pointPose(t), this.hipsPose(t), L(W(t, E.THREAT, E.THREAT + .35)));
    else pose = F(this.hipsPose(t), this.glassesPose(t), L(W(t, 8.5, 8.8)));
    this.pose = pose;
    // book rides under the arm, then sits on the board tray
    this.book.visible = t > E.WALK0 - .2 && t < E.POINT;
    this.book.position.set(x - o * .05 + Math.sin(this.dist * 5.7) * .01, 1.2 + Math.abs(Math.sin(this.dist * 5.7)) * .02, .22); this.book.quaternion.copy(d.cam.camera.quaternion);
    // title glow
    const gl = W(t, E.TITLE, E.TITLE + .7); this.glow.position.set(this.homeX, 1.5, .3); this.glow.scale.setScalar(2 + 4 * L(gl)); a_(this.glow, gl > 0 && gl < 1 ? .5 * (1 - gl) : 0);
    // ---- camera ----
    if (this.directing) {
      const mid = (x + this.homeX) / 2;
      t < E.WALK0 + .6 ? d.cam.set(this.v1.set(this.startX + o * 1.4, 1.4, 3.6), this.v2.set(this.startX, 1.25, 0), t < .1 ? 10 : 3, 42) :
      t < E.BOARD ? d.cam.set(this.v1.set(mid + o * 1.6, 1.35, 4.2), this.v2.set(x, 1.3, 0), 3, 42) :
      t < E.TITLE - .35 ? d.cam.set(this.v1.set(this.cx, 2.3, 7.6), this.v2.set(this.cx, 2.1, -1), 2.2, 46) :
      t < E.POINT ? d.cam.set(this.v1.set(this.homeX + o * 1.0, 1.65, 2.7), this.v2.set(this.homeX, 1.62, 0), 6, 34) :
      t < E.THREAT ? d.cam.set(this.v1.set(this.homeX - o * 1.5, 1.7, 4.4), this.v2.set(this.homeX + o * .5, 1.5, 0), 3, 40) :
      t < 8.4 ? d.cam.set(this.v1.set(this.homeX + o * 2.2, 1.5, 3.2), this.v2.set(this.homeX, 1.55, 0), 3.5, 38) :
      d.cam.set(this.v1.set(this.homeX + o * .9, 1.7, 2.1), this.v2.set(this.homeX, 1.65, 0), 5, 30);
    }
  }
};
