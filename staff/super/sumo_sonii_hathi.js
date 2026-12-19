// HATHI STAMPEDE — Sumo Sonii's unlocked Super Style (30% damage).
// Synced to staff/audio/sumo_style.mp3 (5.70s):
//   0.00 - 1.25s : Mighty Elephant Trumpet ("Moww!") + Giant Hathi Stampede Banner
//   1.25 - 4.10s : Ek Mota Hathi seismic stomps juggling opponent sky-high -> Sumo leaps up
//   4.10 - 5.95s : Mega Hathi Belly-Flop Slam squashing opponent flat into the Sansad floor!
import { xt as V3 } from "./three-JO4bes34.js";
import { c as clamp01, h as stancePose, _ as posePatch, p as blendPose, u as ease } from "./main-CCWTWGpF.js";
import { n as SuperBase, o as roundRect, r as FONT } from "./kit-B7mGv6-u.js";

const T = { TRUMPET: .10, STOMP1: 1.35, STOMP2: 2.15, STOMP3: 2.95, LEAP: 3.65, HIT: 4.55, END: 6.45 };
const FINISH = 1.55;
const LOOK = {
  skyTop: 1581344, skyMid: 8405008, skyBottom: 16758064,
  fog: 3150350, sunColor: 16768352, hemiSky: 16763200, hemiGround: 3150350,
  sun: 1.2, hemi: 1.0, exposure: 1.08
};

class SumoHathiStyleSuper extends SuperBase {
  constructor(host) {
    super(host, {
      hitAt: T.HIT,
      end: T.END,
      look: LOOK,
      finishFor: FINISH,
      slowFor: .22,
      slows: [[T.HIT + .05, T.HIT + .45, .35]]
    });
    this.origCasterX = host.caster.x;
    this.casterRoot = host.casterRig.root ?? null;
    this.casterScale = this.casterRoot ? this.casterRoot.scale.clone() : new V3(1, 1, 1);

    this.banner = this.card(1024, 240, 2.2, g => {
      g.fillStyle = "#4d1400"; roundRect(g, 8, 8, 1008, 224, 28); g.fill();
      g.fillStyle = "#ff7a2f"; roundRect(g, 20, 20, 984, 200, 20); g.fill();
      g.fillStyle = "#fffbe6"; g.font = `bold 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("🐘 EK MOTA HATHI STAMPEDE! 🐘", 512, 124);
    });
    this.banner.renderOrder = 2;

    this.mowWord = this.word("🐘 MOWWWWW!!", "#ffe27a", .98, "#4d1400");
    this.hathiWord = this.word("HATHI AAYA!!", "#ffffff", 1.08, "#ff5722");
    this.flopWord = this.word("BELLY FLOP! 💥", "#ffffff", 1.22, "#b3141a");
    this.elephants = [this.emoji("🐘", 1.15), this.emoji("🐘", 1.15), this.emoji("💨", .85)];
  }

  trumpetPose(t) {
    const wob = Math.sin(t * 20) * .12;
    return posePatch(stancePose(t, this.d.caster.char.id), {
      rootY: -.04, spineF: -.24, chestF: -.18, headF: -.45 + wob,
      rShF: 2.4 + wob, rShO: .4, rEl: .35, rHand: 0,
      lShF: 2.4 - wob, lShO: .4, lEl: .35, lHand: 0
    });
  }

  stompPose(t) {
    const w = Math.sin(t * 9.5);
    return posePatch(stancePose(t, this.d.caster.char.id), {
      rootY: -.06 + Math.abs(w) * .12,
      hipsS: w * .18, spineF: .18, chestT: w * .2,
      lShF: 1.0 + w * .6, lShO: .65, lEl: 1.1, lHand: 1,
      rShF: 1.0 - w * .6, rShO: .65, rEl: 1.1, rHand: 1,
      lThF: Math.max(0, w * .8), lKn: Math.max(0, w * 1.1),
      rThF: Math.max(0, -w * .8), rKn: Math.max(0, -w * 1.1)
    });
  }

  bellyFlopPose(t) {
    return posePatch(stancePose(t, this.d.caster.char.id), {
      rootY: .1, hipsF: 1.25, spineF: .3, headF: -.4,
      lShF: .2, lShO: 1.35, lEl: .3, lHand: 0,
      rShF: .2, rShO: 1.35, rEl: .3, rHand: 0,
      lThF: -.15, rThF: -.15
    });
  }

  show(e) {
    const d = this.d, c = d.caster, tg = d.target, f = this.f, a = e - T.HIT;
    const tx = this.struck ? this.fromX : tg.x;
    const span = (x, y) => this.span(x, y);

    // Move Sumo closer during stampede & leap above opponent before belly-flop
    if (e < T.LEAP) {
      c.x = this.origCasterX + (tx - f * 1.25 - this.origCasterX) * ease(span(T.STOMP1, T.LEAP));
      c.y = 0;
    } else if (e < T.HIT) {
      const p = span(T.LEAP, T.HIT);
      c.x = (tx - f * 1.25) + (f * 1.2) * p;
      c.y = Math.sin(Math.PI * p) * 3.5;
    } else {
      c.y = Math.max(0, c.y * (1 - clamp01((e - T.HIT) / .25)));
    }

    this.cue(T.TRUMPET) && (d.audio.sfx("cutin_slash", .8), d.speech("caster", "🐘 MOWWW! Hathi aa raha hai — bhaago!"));
    this.cue(T.STOMP1) && d.speech("target", "Arre dharti hil rahi hai!! 🌋");
    for (const st of [T.STOMP1, T.STOMP2, T.STOMP3]) {
      if (this.cue(st)) {
        d.audio.thud();
        d.audio.sfx("boing", .75);
        d.cam.shake(.34, .32);
        d.fx.dust(this.v1.set(c.x, .05, 0), 2.4);
        d.fx.shockwave(this.v1.set(c.x, .06, 0), 16742959, .85, 2.8);
        d.fx.shockwave(this.v1.set(tx, .06, 0), 16775398, .55, 1.8);
      }
    }
    this.cue(T.LEAP) && (d.audio.whoosh(), d.speech("caster", "UDTA HATHI BELLY-FLOP!!"));

    // Banner backdrop
    this.banner.visible = e > .6 && e < T.END - .2;
    this.banner.position.set(0, 3.4 + Math.sin(e * 4) * .08, -2.1);
    this.fade(this.banner, Math.min(span(.6, 1.0), 1 - span(T.END - .6, T.END - .2)));

    this.elephants.forEach((el, k) => {
      el.visible = e > T.STOMP1 && e < T.END - .3;
      if (!el.visible) return;
      el.position.set((k - 1) * 2.2 + Math.sin(e * 2.5 + k) * .4, 2.15 + Math.abs(Math.sin(e * 5 + k)) * .35, -1.2);
      this.face(el, Math.sin(e * 6 + k) * .12);
      this.fade(el, Math.min(span(T.STOMP1, T.STOMP1 + .3), 1 - span(T.END - .6, T.END - .3)));
    });

    // Bounce target up on each stomp before belly flop!
    if (!this.struck && e >= T.STOMP1 && e < T.HIT) {
      const b = Math.abs(Math.sin((e - T.STOMP1) * 4.1));
      this.place(tx, b * 1.4, 0, Math.sin(e * 6) * .4, Math.sin(e * 5) * .35);
      this.targetPose = this.tumblePose(e);
    } else if (!this.struck) {
      this.targetPose = this.coverPose(e, ease(span(.2, .6)));
    }

    // Caster pose
    if (e < T.STOMP1) this.casterPose = this.trumpetPose(e);
    else if (e < T.LEAP) this.casterPose = blendPose(this.trumpetPose(e), this.stompPose(e), ease(span(T.STOMP1, T.STOMP1 + .2)));
    else if (e < T.HIT + .15) this.casterPose = blendPose(this.stompPose(e), this.bellyFlopPose(e), ease(span(T.LEAP, T.LEAP + .25)));
    else this.casterPose = blendPose(this.bellyFlopPose(e), stancePose(e, c.char.id), ease(span(T.HIT + .5, T.END - .3)));

    this.slamWord(this.mowWord, T.TRUMPET, 1.5, c.x, 2.75, .9, .05 * f);
    this.slamWord(this.hathiWord, T.STOMP2, T.LEAP + .2, tx, 3.0, 1.0, -.05 * f);
    this.slamWord(this.flopWord, this.landed ? T.HIT + .05 : 99, T.END - .2, tx, 2.7, 1.15, -.04 * f);

    const mid = (c.x + tg.x) * .5;
    e < T.STOMP1 ? this.shot(c.x + f * 1.5, 1.45, 4.1, c.x, 1.4, 0, 42, 4, .05) :
    e < T.LEAP ? this.shot(mid, 1.6, 5.4, mid, 1.4, 0, 46, 3.5, T.STOMP1) :
    e < T.HIT ? this.shot(tx - f * .4, 2.2, 6.2, tx, 1.8, 0, 48, 5, T.LEAP) :
    a < FINISH ? this.shot(tx, 1.7, 6.6, tx, 1.0, 0, 46, 5, T.HIT + .04) :
    this.shot(mid, 1.7, 7.2, mid, 1.25, 0, 42, 3);
  }

  onHit(landed) {
    if (!landed) return;
    const d = this.d, p = this.v1.set(d.target.x, .25, .25);
    d.audio.sfx("stamp_slam", 1);
    d.audio.boom();
    d.audio.sfx("thunder", .9);
    for (let k = 0; k < 3; k++) d.fx.shockwave(p, k === 1 ? 16775398 : 16742959, .6 + k * .25, 1.6 + k * .8, true);
    d.fx.hitSpark(p, 2.3, true, this.f);
    this.burst(p, 16742959, 70, 9, .18, .9, 4);
    d.flash("rgba(255,215,120,0.8)", 200);
    d.cam.shake(.85, .7);
    d.arena.cheer(1.6);
  }

  finish(e, t, n) {
    // Squashed pancake under the Hathi Belly Flop!
    this.place(this.fromX, 0, 0, 0, 0);
    this.size(1.32 + .08 * Math.sin(e * 22) * (1 - t), Math.max(.12, 1 - .88 * clamp01(e / .08)), 1.32);
    this.targetPose = this.flatPose(n);
  }

  dispose() {
    if (this.casterRoot) this.casterRoot.scale.copy(this.casterScale);
    super.dispose();
  }
}

export { SumoHathiStyleSuper };
export default SumoHathiStyleSuper;
