// "HATHI AAYA RE!" entrance for Sumo Sonii.
// Injected at module scope inside main bundle by tools/build-staff.mjs (same contract as duggu_sir.entry.js).
// Timeline synced to staff/audio/sumo_entry.mp3:
//   0.00 - 1.35s : Elephant trumpet ("Moww!") at arena edge
//   1.35 - 6.30s : Heavy lumbering "Ek Mota Hathi Jhoom Ke Chala" stomp walk-in with seismic footfalls
//   6.30 - 7.60s : Hop + double-foot slam & cinema title ("HATHI AAYA RE!")
//   7.60 - 9.40s : Gorilla/Akhada chest flex -> clean stance handback
var __SUMO_ENTRY = { TRUMPET: .08, WALK0: 1.32, WALK1: 6.25, HOP: 6.30, SLAM: 6.72, FLEX: 7.55 };
var __SumoEntry = class extends DD {
  constructor(d) {
    super(d, 16742959, 4399130);
    this.length = 9.4; this.lineAt = 8.45; this.music = "__ENTRY_CLIP__";
    const o = this.dir;
    this.startX = -o * 6.0;
    this.cx = (this.homeX + this.startX) * .5;
    this.dist = 0;
    this.stompIdx = 0;
    this.origCasterX = d.fighter.x;
    try { d.audio.preloadClips([this.music]); } catch (e) {}

    // Floating festive Akhada banner ("EK MOTA HATHI · JHOOM KE CHALA!")
    const bannerTex = r_(1024, 210, g => {
      g.fillStyle = "#5c1b04"; g.fillRect(8, 8, 1008, 194);
      g.fillStyle = "#ff7a2f"; g.fillRect(20, 20, 984, 170);
      g.strokeStyle = "#ffe58f"; g.lineWidth = 10; g.strokeRect(28, 28, 968, 154);
      g.fillStyle = "#fffbe6"; g.font = "bold 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("🐘 EK MOTA HATHI JHOOM KE CHALA! 🎵", 512, 106);
    });
    this.banner = new C(new S(6.8, 1.38), new h({ map: bannerTex, transparent: true, opacity: 0, depthWrite: false, side: 2 }));
    this.banner.position.set(this.homeX * .4, 3.35, -2.0);
    this.banner.renderOrder = 3;
    this.root.add(this.banner);

    // Floating elephant / music badges spawned behind him during walk
    const makeBadge = (txt, col) => {
      const tx = r_(256, 256, g => { g.font = "bold 170px Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif"; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 140); });
      const m = new C(new S(.72, .72), new h({ map: tx, transparent: true, opacity: 0, depthWrite: false, side: 2 }));
      m.renderOrder = 4; this.root.add(m); return m;
    };
    this.badges = [makeBadge("🐘", "#ffe58f"), makeBadge("🎵", "#ffb347"), makeBadge("🦍", "#ffffff"), makeBadge("💨", "#ffe58f")];

    this.glow = j(16742959, 4.2, 0);
    this.root.add(this.glow);
    this.tf = { x: this.startX, y: 0, z: 0, yaw: this.yawToward(1, 0), roll: 0 };
    this.pose = B(0, d.fighter.char.id);
  }

  trumpetPose(t) {
    const wob = Math.sin(t * 22) * .12;
    return P(B(t, this.d.fighter.char.id), {
      rootY: -.03,
      spineF: -.22,
      chestF: -.16,
      headF: -.42 + wob,
      headS: wob * .5,
      rShF: 2.35 + wob, rShO: .45, rShT: -.2, rEl: .35, rHand: 0,
      lShF: 2.35 - wob, lShO: .45, lShT: .2, lEl: .35, lHand: 0
    });
  }

  hathiWalkPose(t, dist) {
    const sway = Math.sin(t * 5.2);
    const trunk = Math.cos(t * 5.2);
    return P(Vl(t * .9, dist * 1.15, 1, this.d.fighter.char.id), {
      rootY: -.04 + Math.abs(sway) * .05,
      hipsS: sway * .15,
      spineF: .14,
      spineS: -sway * .12,
      headF: -.06,
      headT: sway * .18,
      lShF: .85 + trunk * .55, lShO: .38, lEl: 1.05, lHand: 1,
      rShF: .85 - trunk * .55, rShO: .38, rEl: 1.05, rHand: 1
    });
  }

  flexPose(t) {
    const thump = Math.max(0, Math.sin(t * 14));
    return P(B(t, this.d.fighter.char.id), {
      rootY: -.05,
      spineF: -.1,
      chestF: -.12,
      headF: -.12,
      lShF: 1.1 + thump * .4, lShO: .78 - thump * .3, lEl: 1.85, lHand: 1,
      rShF: 1.1 + (1 - thump) * .4, rShO: .78 - (1 - thump) * .3, rEl: 1.85, rHand: 1
    });
  }

  beat(dt, t, prev) {
    const d = this.d, E = __SUMO_ENTRY, o = this.dir, cue = x => i_(t, prev, x);

    // ---- Trumpets, footfalls, banner & smash cues ----
    cue(E.TRUMPET) && (d.audio.sfx("thunder", .5), d.hud.flash("rgba(255,190,110,0.45)", 150),
      d.popup("🐘 MOWWWWWWW!!", this.v1.set(this.startX, 2.55, .4), "#ff9933"),
      d.fx.shockwave(this.v1.set(this.startX, .1, 0), 16742959, .75, 2.4),
      d.cam.shake(.25, .45));

    cue(E.WALK0) && d.popup("EK MOTA HATHI... 🐘", this.v1.set(this.startX + o * .8, 2.45, .4), "#ffe58f");

    // Heavy elephant footfall beats during Ek Mota Hathi chorus
    const steps = [1.75, 2.42, 3.12, 3.82, 4.52, 5.20, 5.85];
    for (let k = 0; k < steps.length; k++) {
      if (cue(steps[k])) {
        const px = this.tf?.x ?? this.startX;
        d.audio.thud();
        d.cam.shake(.16, .22);
        d.fx.dust(this.v1.set(px, .06, 0), 1.4);
        d.fx.shockwave(this.v1.set(px, .06, 0), 16742959, .55, 1.8);
        if (k === 2) { d.audio.sfx("boing", .7); d.popup("JHOOM KE CHALA! 🕺", this.v1.set(px, 2.5, .4), "#ffcf4a"); }
        if (k === 5) { d.audio.sfx("pop", .7); d.popup("⚠️ BHUKAMP ALERT! 9.8", this.v1.set(px, 2.5, .4), "#ff6b4a"); }
      }
    }

    if (cue(E.SLAM)) {
      d.hud.cinemaTitle("HATHI AAYA RE!", "SUMO SONII · AKHADA HEAVYWEIGHT");
      d.audio.boom();
      d.audio.sfx("stamp_slam", 1);
      d.cam.shake(.42, .55);
      d.hud.flash("rgba(255,215,140,0.7)", 190);
      d.arena.cheer(1.4);
      d.fx.shockwave(this.v1.set(this.homeX, .06, 0), 16742959, 1.0, 3.4);
      d.fx.shockwave(this.v1.set(this.homeX, .06, 0), 16775398, .65, 2.2);
      d.fx.dust(this.v1.set(this.homeX, .08, 0), 2.4);
      d.fx.particles.emit(this.v1.set(this.homeX, 1.3, .2), { count: 48, speed: 6, color: 16742959, life: .95, size: .12, gravity: 4, drag: 1.4 });
    }
    cue(E.FLEX) && (d.audio.sfx("thud", .8), d.popup("AAJA BHID LE! 💪🐘", this.v1.set(this.homeX, 2.55, .4), "#ffe27a"));

    // ---- Banner & badges animation ----
    const bOp = L(W(t, E.WALK0, E.WALK0 + .55)) * (1 - W(t, this.handback - .4, this.handback + .15));
    this.banner.material.opacity = bOp;
    this.banner.position.y = 3.3 + Math.sin(t * 5.2) * .12;
    this.banner.rotation.z = Math.sin(t * 2.6) * .04;
    for (let k = 0; k < this.badges.length; k++) {
      const m = this.badges[k];
      const u = W(t, E.WALK0 + k * .5, this.handback - .2);
      m.material.opacity = bOp * (.45 + .55 * Math.sin(t * 4 + k));
      m.position.set(this.cx + (k - 1.5) * 1.45, 2.1 + Math.sin(t * 3.4 + k * 1.7) * .35 + u * .2, -1.2);
      m.rotation.z = Math.sin(t * 4.5 + k) * .18;
    }

    // ---- Walk-in X, jump slam Y, and elephant waddle Roll ----
    const wk = W(t, E.WALK0, E.WALK1);
    const x = this.startX + (this.homeX - this.startX) * L(wk);
    this.dist = Math.abs(x - this.startX);
    const hop = t > E.HOP && t < E.SLAM ? Math.sin(Math.PI * W(t, E.HOP, E.SLAM)) * .75 : 0;
    const roll = t > E.WALK0 && t < E.WALK1 ? Math.sin(t * 5.2) * .09 * (1 - W(t, E.WALK1 - .4, E.WALK1)) : 0;
    const yawFacing = t < E.SLAM ? this.yawToward(L(W(t, E.WALK1 - .5, E.WALK1)) * .25, o * .25) : this.yawToward(.35, 0);
    this.tf = { x, y: hop, z: 0, yaw: yawFacing, roll };

    // ---- Procedural pose timeline ----
    if (t < E.WALK0) this.pose = this.trumpetPose(t);
    else if (t < E.WALK0 + .35) this.pose = F(this.trumpetPose(t), this.hathiWalkPose(t, this.dist), L(W(t, E.WALK0, E.WALK0 + .35)));
    else if (t < E.WALK1) this.pose = this.hathiWalkPose(t, this.dist);
    else if (t < E.SLAM) this.pose = F(this.hathiWalkPose(t, this.dist), this.trumpetPose(t), L(W(t, E.WALK1, E.SLAM)));
    else if (t < E.FLEX) this.pose = F(this.trumpetPose(t), this.flexPose(t), L(W(t, E.SLAM, E.FLEX)));
    else this.pose = F(this.flexPose(t), B(t, d.fighter.char.id), L(W(t, E.FLEX + .8, this.handback)));

    const gl = W(t, E.SLAM, E.SLAM + .8);
    this.glow.position.set(this.homeX, 1.4, .2);
    this.glow.scale.setScalar(2.5 + 4.5 * L(gl));
    a_(this.glow, gl > 0 && gl < 1 ? .6 * (1 - gl) : 0);

    // ---- Dramatic camera framing ----
    if (this.directing) {
      t < E.WALK0 + .3 ? d.cam.set(this.v1.set(this.startX + o * 1.6, 1.35, 3.8), this.v2.set(this.startX, 1.35, 0), t < .1 ? 10 : 3, 44) :
      t < E.HOP ? d.cam.set(this.v1.set(x + o * 1.9, 1.35, 5.1), this.v2.set(x + o * .3, 1.35, 0), 3.2, 46) :
      t < E.FLEX ? d.cam.set(this.v1.set(this.homeX + o * 1.1, 1.45, 4.4), this.v2.set(this.homeX, 1.35, 0), 5, 42) :
      d.cam.set(this.v1.set(this.homeX + o * 1.3, 1.55, 3.2), this.v2.set(this.homeX, 1.45, 0), 4, 36);
    }
  }
};
