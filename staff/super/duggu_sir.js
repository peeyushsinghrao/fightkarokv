// PAHADA STORM - Duggu Sir's super (Staff Room). Same contract as the original lazy supers
// (see reference/beautified/visaRejected-*.js): extends the kit base class, implements show/finish/onHit/onLand.
// Imports use the pinned build's mangled export names (verified against visaRejected / kit sources).
// BPT-MEGA
import { N as Group, W as Mesh, m as BoxGeo, xt as V3, Q as PlaneGeo, G as BasicMat } from "./three-JO4bes34.js";
import { c as clamp01, p as blendPose, u as ease } from "./main-CCWTWGpF.js";
import { a as fitText, i as backOut, n as SuperBase, o as roundRect, r as FONT, s as stdMat } from "./kit-B7mGv6-u.js";

const T = { BELL: .15, BOARD: .7, WRITE: 1.5, RAIN: 3.9, WIND: 4.4, HIT: 4.9, END: 8.2 };
const FINISH = 1.7;
const LOOK = { skyTop: 727573, skyMid: 2051382, skyBottom: 14215376, fog: 2113582, sunColor: 16774856, hemiSky: 13625560, hemiGround: 2111018, sun: 1.0, hemi: .95, exposure: 1 };
const BOARD_Y = 2.3, BOARD_Z = -2.3, LINE_W = 0.56 * 640 / 110; // width of a chalk-line card

const chalk = (g, seed) => { // chalk speckle: knock holes into whatever was just drawn
  g.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 160; k++) g.fillRect((k * 97 + seed * 31) % 640, (k * 53 + seed * 17) % 120, 1 + k % 3, 1 + k % 2);
  g.globalCompositeOperation = "source-over";
};

class DugguPahadaSuper extends SuperBase {
  constructor(host) {
    super(host, { hitAt: T.HIT, end: T.END, look: LOOK, finishFor: FINISH, slowFor: .2, slows: [[T.HIT + 1.1, T.HIT + 1.35, .3]] });
    this.hand = new V3(); this.zero = null;

    // blackboard with wooden frame
    this.board = this.card(1100, 640, 4.7, g => {
      g.fillStyle = "#6b4423"; roundRect(g, 4, 4, 1092, 632, 26); g.fill();
      g.fillStyle = "#1f5a3f"; roundRect(g, 34, 34, 1032, 572, 14); g.fill();
      g.fillStyle = "rgba(255,255,255,.06)"; for (let k = 0; k < 14; k++) g.fillRect(40 + k * 73 % 1000, 40 + k * 131 % 540, 220, 14);
      g.fillStyle = "#fffbe6"; g.font = `bold 46px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("CLASS 10  •  BPT PROOF KARO!", 550, 78);
      g.fillStyle = "#a5742f"; g.fillRect(180, 596, 740, 14);
    });
    this.board.renderOrder = 1;

    // triangle ABC, DE parallel to BC (drawn line by line)
    const bx = 0, by = BOARD_Y - .1, A = [bx, by + 1.0], Bp = [bx - 1.5, by - .9], Cp = [bx + 1.5, by - .9];
    const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], Dp = mid(A, Bp, .45), Ep = mid(A, Cp, .45);
    this.tri = [[A, Bp, 1.5], [A, Cp, 1.95], [Bp, Cp, 2.4], [Dp, Ep, 3.0]].map(([p, q, t0], k) => {
      const m = new Mesh(new PlaneGeo(1, k === 3 ? .09 : .07), new BasicMat({ color: 16775398, transparent: true, depthWrite: false, side: 2 }));
      m.visible = false; m.renderOrder = 4; this.root.add(m); return { m, p, q, t0, len: Math.hypot(q[0] - p[0], q[1] - p[1]), ang: Math.atan2(q[1] - p[1], q[0] - p[0]) };
    });
    this.rows = [[A, "A", 1.5, [0, .3]], [Bp, "B", 1.9, [-.3, -.2]], [Cp, "C", 2.35, [.3, -.2]], [Dp, "D", 3.05, [-.32, .05]], [Ep, "E", 3.1, [.32, .05]]].map(([pt, ch, t0, off]) => {
      const c = this.card(128, 128, .42, g => { g.font = `bold 100px ${FONT}`; g.fillStyle = "#ffe27a"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 64, 70); });
      c.renderOrder = 5; c.userData = { pt, off, t0 }; return c;
    });
    this.note = this.card(900, 130, .62, g => { g.font = `bold 60px ${FONT}`; g.fillStyle = "#fffbe6"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DE \u2225 BC  \u21d2  AD/AB = AE/AC", 450, 66); });
    this.note.renderOrder = 5;
    // x rain
    this.xs = Array.from({ length: 14 }, (_, i) => {
      const c = this.card(256, 256, 1.0, g => {
        g.fillStyle = "#fffdf3"; g.fillRect(40, 20, 176, 216); g.strokeStyle = "#9bb7d4"; g.lineWidth = 3; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(54, 58 + k * 24); g.lineTo(202, 58 + k * 24); g.stroke(); }
        g.fillStyle = "#c81e1e"; g.font = `bold 58px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.save(); g.translate(128, 132); g.rotate(-.35); g.fillText(i % 2 ? "0/100" : "FAIL", 0, 0); g.restore();
      });
      c.renderOrder = 6; return c;
    });

    // the book (small one in his hand, giant one for the finale)
    const makeBook = (w, h, th) => {
      const g = new Group();
      const body = new Mesh(new BoxGeo(w, h, th), stdMat(11544365, .08, .7)); g.add(body);
      const page = new Mesh(new BoxGeo(w * .94, h * .96, th * 1.02), stdMat(16511458, 0, .9)); page.position.x = w * .02; g.add(page);
      const cover = this.card(512, 680, h * .94, ctx => {
        ctx.fillStyle = "#c0272d"; roundRect(ctx, 6, 6, 500, 668, 22); ctx.fill();
        ctx.fillStyle = "#f6d04d"; ctx.fillRect(34, 140, 444, 8); ctx.fillRect(34, 520, 444, 8);
        ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        fitText(ctx, "R.D. SHARMA", 256, 90, 430, 78); fitText(ctx, "MATHEMATICS", 256, 250, 430, 62);
        ctx.fillStyle = "#f6d04d"; fitText(ctx, "CLASS XII", 256, 340, 430, 54);
        ctx.fillStyle = "#ffffff"; fitText(ctx, "10,000 QUESTIONS", 256, 450, 430, 36); fitText(ctx, "SOLVE KAR LE!", 256, 590, 430, 44);
      });
      cover.visible = true; cover.renderOrder = 4; cover.position.set(0, 0, th / 2 + .01); g.add(cover);
      g.visible = false; this.root.add(g); return g;
    };
    this.bookSmall = makeBook(.5, .68, .13);
    this.bookBig = makeBook(2.1, 2.75, .6);
    this.zero = this.word("PROOF? ZERO!", "#ffffff", .95, "#b3141a");
    this.pahada = this.word("PAHADA!", "#fffbe6", .8, "#1f5a3f");
  }

  show(e) {
    const d = this.d, c = d.caster, tg = d.target, f = this.f, a = e - T.HIT, tx = this.struck ? this.fromX : tg.x;
    const span = (x, y) => this.span(x, y);

    // ---- audio / speech cues ----
    this.cue(T.BELL) && d.audio.sfx("cutin_slash", .7); // the school-bell clip itself is the engine super clip (Yn)
    this.cue(.45) && d.speech("caster", "Chup! Sab chup! BPT ka proof likho... abhi!");
    this.cue(T.BOARD) && (d.audio.sfx("shimmer", .8), d.audio.whoosh());
    this.cue(1.2) && d.speech("target", "Sir... BPT kya hota hai?!");
    this.tri.forEach(ln => this.cue(ln.t0) && d.audio.sfx("pen_scribble", .5, .9 + (ln.t0 % 2) * .3));
    this.cue(3.1) && d.speech("caster", "DE parallel BC... ab proof karo!");
    this.cue(3.7) && (d.audio.sfx("drumroll", .8), d.speech("target", "..."), d.speech("caster", "Nahi aata? Toh khade ho jao!"));
    this.cue(T.WIND) && d.audio.whoosh();
    this.landed && this.cue(T.HIT + .35) && d.speech("caster", "Proof? ZERO! Kal copy leke aana!");
    this.landed && this.cue(T.HIT + 1.4) && (d.audio.sfx("kaching", .5, .8), d.speech("caster", "BPT yaad rakhna, warna phir milenge!"));

    // ---- board slides in ----
    const bIn = backOut(span(T.BOARD, T.BOARD + .8)), bOut = this.struck ? clamp01((a - 1.6) / .5) : 0;
    this.board.visible = e > T.BOARD && e < T.END - .05;
    this.board.position.set(0, BOARD_Y + 6 * (1 - bIn) - 3 * bOut, BOARD_Z);
    this.fade(this.board, (T.END - e) / .4);

    // ---- triangle drawing ----
    this.tri.forEach(ln => {
      const p = clamp01((e - ln.t0) / .5); ln.m.visible = p > 0 && bOut < 1; if (!ln.m.visible) return;
      const len = ln.len * p, mx = ln.p[0] + Math.cos(ln.ang) * len / 2, my = ln.p[1] + Math.sin(ln.ang) * len / 2 - 3 * bOut;
      ln.m.position.set(mx, my, BOARD_Z + .06); ln.m.rotation.z = ln.ang; ln.m.scale.x = Math.max(.001, len); ln.m.material.opacity = 1 - bOut;
      if (p > 0 && p < 1 && Math.random() < .5) d.fx.particles.emit(this.v1.set(ln.p[0] + Math.cos(ln.ang) * len, ln.p[1] + Math.sin(ln.ang) * len, BOARD_Z + .2), { count: 1, speed: .4, color: 16775398, life: .5, size: .07, gravity: 1.5, drag: 2 });
    });
    this.rows.forEach(r => { const u = r.userData; r.visible = e > u.t0 && e < T.END - .05 && bOut < 1; if (r.visible) { r.position.set(u.pt[0] + u.off[0], u.pt[1] + u.off[1] - 3 * bOut, BOARD_Z + .08); r.material.opacity = clamp01((e - u.t0) / .25) * (1 - bOut); } });
    this.note.visible = e > 3.6 && e < T.END - .05 && bOut < 1; if (this.note.visible) { this.note.position.set(0, BOARD_Y - 1.55 - 3 * bOut, BOARD_Z + .06); this.note.material.opacity = clamp01((e - 3.6) / .4) * (1 - bOut); }

    // ---- x rain ----
    this.xs.forEach((x, i) => {
      const s0 = T.RAIN + i * .04, p = span(s0, s0 + .55);
      x.visible = e > s0 && e < T.HIT + .5;
      if (!x.visible) return;
      const px = tx + (((i * 37) % 11) - 5) * .46, pz = (((i * 13) % 7) - 3) * .22 + .45;
      x.position.set(px, 9 - 8.7 * p * p, pz); this.face(x, ((i % 5) - 2) * .15 + p * 2);
      x.scale.setScalar(.8 + (i % 3) * .2); this.fade(x, e < T.HIT ? 1 : 1 - span(T.HIT, T.HIT + .45));
      if (this.cue(s0 + .55)) this.burst(this.v1.set(px, .2, pz), 16775398, 5, 3, .1, .4, 2);
    });

    // ---- the small book in hand, then the giant one ----
    d.casterRig.handWorld("r", this.hand);
    const bs = this.bookSmall; bs.visible = e < T.WIND && e > .1;
    if (bs.visible) { bs.position.set(this.hand.x, this.hand.y + .3, this.hand.z + .08); this.face(bs, -f * .2); }
    const bb = this.bookBig, fall = span(T.WIND, T.HIT);
    bb.visible = e > T.WIND && (!this.landed || a < FINISH);
    if (bb.visible) {
      const landY = 1.45, rise = this.landed ? clamp01((a - FINISH + .35) / .35) : 0;
      let y = 12 - (12 - landY) * fall * fall + (this.struck ? Math.max(0, .35 * Math.sin(a * 22) * Math.exp(-a * 7)) : 0) + rise * 9;
      bb.position.set(tx, y, .8);
      this.face(bb, f * (1 - fall) * .5);
    }
    this.slamWord(this.zero, this.landed ? T.HIT + .05 : 99, T.END - .3, tx, 4.1, 1.9, -.07 * f); // z in front of the giant book so it is never hidden
    this.slamWord(this.pahada, e > T.WRITE + 2.0 && e < T.RAIN + .2 ? T.WRITE + 2.0 : 99, T.RAIN + .25, c.x - f * 1.0, 3.2, 1.0, .06 * f);

    // ---- poses ----
    this.casterPose = e < 1.05 ? this.holdUpPose(e, ease(span(.15, .6))) : e < T.WIND - .25 ? this.pointPose(e, ease(span(1.05, 1.35))) : e < T.HIT ? this.armsUpPose(e, ease(span(T.WIND - .25, T.WIND + .1)), .2) : this.pointPose(e, Math.min(span(T.HIT, T.HIT + .3), 1 - span(T.END - .5, T.END)));
    if (!this.struck && e > 3.2) this.targetPose = this.coverPose(e, ease(span(3.2, 3.5)));

    // ---- camera ----
    const mid = (c.x + tg.x) / 2;
    e < 1.15 ? this.shot(c.x + f * 1.3, 1.5, 3.6, c.x + f * .1, 1.55, 0, 40, e < .2 ? 12 : 4) :
    e < T.RAIN ? this.shot(mid, 2.5, 8.6, mid, 2.3, -1, 48, 3, 1.15) :
    e < T.HIT ? this.shot(tx - f * .3, 2.1, 6.2 - 1.2 * span(T.WIND, T.HIT), tx, 1.5, 0, 44, 5, T.RAIN) :
    a < FINISH ? this.shot(tx, 1.9, 7.4, tx, 1.5, 0, 46, 4, T.HIT + .05) :
    this.shot(mid, 1.8, 7.8, mid, 1.3, 0, 44, 2.4);
  }

  finish(e, t, n) { // target is squashed under the book
    this.place(this.fromX, 0, 0, 0, 0);
    this.size(1.1 + .06 * Math.sin(e * 24) * (1 - t), Math.max(.13, 1 - .87 * clamp01(e / .09)), 1.1);
    this.targetPose = this.flatPose(n);
  }

  onLand() {
    const d = this.d, p = this.v1.set(d.target.x, .2, .2);
    d.audio.thud(); d.fx.dust(p, 2); d.fx.shockwave(p, 16775398, .4, 1.3); d.cam.shake(.3, .3); d.arena.cheer(1.4);
  }

  onHit() {
    const d = this.d, p = this.v1.set(d.target.x, 1.2, .6);
    d.audio.sfx("stamp_slam", 1); d.audio.boom(); d.audio.sfx("crate_crash", .8); d.audio.sfx("wrapper_crinkle", .7, 1.2);
    for (let k = 0; k < 3; k++) d.fx.shockwave(p, k === 1 ? 16777215 : 16775398, .4 + k * .15, .8 + k * .5, true);
    d.fx.hitSpark(p, 1.8, false, this.f);
    this.burst(p, 16777215, 60, 8, .16, .8, 4); this.burst(p, 16775398, 30, 6, .12, .7, 3);
    d.flash("rgba(255,255,255,0.65)", 170); d.cam.shake(.7, .6); d.arena.cheer(1.5);
  }
}

export { DugguPahadaSuper };
export default DugguPahadaSuper;
