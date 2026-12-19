// GORILLA CHOMP (Skibidi Dop Smash) — Sumo Sonii's main Super (30% damage).
// Synced to staff/audio/sumo_super.mp3 (6.35s):
//   0.00 - 1.15s : Gorilla Mode roar + chest-beat + lunge + giant Cartoon Jaws CHOMP!
//   1.15 - 4.85s : Skibidi Dop Dop main lines -> 9 alternating belly-drum & double punches w/ squash-stretch bounce!
//   4.85 - 6.75s : Mega Belly-Bump KHATAM smash launching opponent across the Sansad!
import { xt as V3 } from "./three-JO4bes34.js";
import { c as clamp01, D as ARENA_HALF, h as stancePose, _ as posePatch, p as blendPose, u as ease } from "./main-CCWTWGpF.js";
import { n as SuperBase } from "./kit-B7mGv6-u.js";

const T = { RUSH: .35, CHOMP: .95, SKIBIDI: 1.35, WINDUP: 4.50, HIT: 4.85, END: 6.85 };
const FINISH = 1.55;
const LOOK = {
  skyTop: 1577232, skyMid: 5908998, skyBottom: 16742959,
  fog: 2889488, sunColor: 16763984, hemiSky: 16758672, hemiGround: 3150350,
  sun: 1.15, hemi: .95, exposure: 1.05
};

const PUNCH_TIMES = [1.45, 1.82, 2.18, 2.55, 2.92, 3.30, 3.68, 4.06, 4.42];
const BEAT_EMOJIS = ["🦍", "🥁", "💀", "🍗", "🔥", "💃"];

class SumoSkibidiSuper extends SuperBase {
  constructor(host) {
    super(host, {
      hitAt: T.HIT,
      end: T.END,
      look: LOOK,
      finishFor: FINISH,
      slowFor: .22,
      slows: [[T.HIT + 0.02, T.HIT + 0.45, .35]]
    });
    this.hand = new V3();
    this.origCasterX = host.caster.x;
    this.casterRoot = host.casterRig.root ?? null;
    this.casterScale = this.casterRoot ? this.casterRoot.scale.clone() : new V3(1, 1, 1);

    // Giant cartoon chomping jaws + bite burst ring
    const makeJaw = flip => this.card(512, 220, .82, g => {
      g.fillStyle = "#ffe5e5";
      const pts = 7, w = 512 / pts;
      for (let i = 0; i < pts; i++) {
        g.beginPath();
        const x0 = i * w + 6, x1 = (i + 1) * w - 6, xm = (x0 + x1) * .5;
        if (flip) { g.moveTo(x0, 210); g.lineTo(xm, 20); g.lineTo(x1, 210); }
        else { g.moveTo(x0, 10); g.lineTo(xm, 200); g.lineTo(x1, 10); }
        g.closePath(); g.fill();
        g.strokeStyle = "#9b111e"; g.lineWidth = 6; g.stroke();
      }
    });
    this.topJaw = makeJaw(false);
    this.botJaw = makeJaw(true);
    this.topJaw.renderOrder = 8;
    this.botJaw.renderOrder = 8;

    // Comic hype word cards
    this.chompWord = this.word("CHOMP! 🦷", "#ffffff", .92, "#b3141a");
    this.skibWord = this.word("SKIBIDI DOP DOP!", "#ffe27a", .96, "#2c1100");
    this.yesWord = this.word("YES! YES! YES!", "#7dff9e", .88, "#0f2e16");
    this.khatamWord = this.word("KHATAM! TATA! 💥", "#ffffff", 1.15, "#c81e1e");

    // Floating meme emoji props
    this.emojis = BEAT_EMOJIS.map(ch => this.emoji(ch, .72));
  }

  gorillaCrouchPose(t) {
    const base = stancePose(t, this.d.caster.char.id);
    const chest = Math.sin(t * 22);
    return posePatch(base, {
      rootY: -.18,
      spineF: .32, chestF: .2, headF: -.22,
      lShF: 1.05 + chest * .45, lShO: .85 - chest * .35, lEl: 1.65, lHand: 1,
      rShF: 1.05 - chest * .45, rShO: .85 + chest * .35, rEl: 1.65, rHand: 1,
      lThF: .65, lKn: .95, rThF: .65, rKn: .95
    });
  }

  bitePose(t) {
    return posePatch(stancePose(t, this.d.caster.char.id), {
      rootY: -.06,
      spineF: .45, chestF: .25, headF: -.3,
      lShF: 1.45, lShO: .9, lEl: .7, lHand: 0,
      rShF: 1.45, rShO: .9, rEl: .7, rHand: 0
    });
  }

  bellyDrumPose(t) {
    const p = Math.sin(t * 17.5); // fast alternating gorilla punches
    return posePatch(stancePose(t, this.d.caster.char.id), {
      rootY: -.08 + Math.abs(p) * .08,
      hipsS: p * .12,
      spineF: .16, spineT: p * .32, chestT: p * .25,
      headF: -.1, headT: -p * .15,
      lShF: 1.55 + p * .85, lShO: .35, lEl: .95 - p * .55, lHand: 1,
      rShF: 1.55 - p * .85, rShO: .35, rEl: .95 + p * .55, rHand: 1
    });
  }

  smashWindupPose(t) {
    return posePatch(stancePose(t, this.d.caster.char.id), {
      rootY: -.06, spineF: -.22, chestF: -.15, headF: -.2,
      lShF: 2.55, lShO: .7, lEl: .5, lHand: 1,
      rShF: 2.55, rShO: .7, rEl: .5, rHand: 1
    });
  }

  smashFollowPose(t) {
    return posePatch(stancePose(t, this.d.caster.char.id), {
      rootY: -.1, spineF: .38, chestF: .25, headF: -.25,
      lShF: 1.6, lShO: .15, lEl: .15, lHand: 1,
      rShF: 1.6, rShO: .15, rEl: .15, rHand: 1
    });
  }

  show(e) {
    const d = this.d, c = d.caster, tg = d.target, f = this.f, a = e - T.HIT;
    const tx = this.struck ? this.fromX : tg.x;
    const rushX = Math.max(-(ARENA_HALF - .8), Math.min(ARENA_HALF - .8, tx - f * .98));
    const span = (x, y) => this.span(x, y);

    // ---- Move Sumo forward right up to the opponent ----
    if (e < T.CHOMP) {
      c.x = this.origCasterX + (rushX - this.origCasterX) * ease(span(T.RUSH, T.CHOMP));
    } else if (e < T.HIT + .1) {
      c.x = rushX;
    }

    // ---- Gorilla & Skibidi Dop Dop squash-stretch bounce on Sumo ----
    if (this.casterRoot) {
      if (e >= T.SKIBIDI && e < T.HIT + .15) {
        const boing = Math.sin((e - T.SKIBIDI) * 16.5);
        this.casterRoot.scale.set(
          this.casterScale.x * (1 + boing * .09),
          this.casterScale.y * (1 - boing * .07),
          this.casterScale.z * (1 + boing * .11)
        );
      } else {
        this.casterRoot.scale.copy(this.casterScale);
      }
    }

    // ---- Audio / speech / hit SFX cues ----
    this.cue(.08) && (d.audio.sfx("cutin_slash", .85), d.speech("caster", "GORILLA MODE ON! Grrrr!!"));
    this.cue(.25) && (d.audio.thud(), d.cam.shake(.16, .18));
    this.cue(.55) && (d.audio.thud(), d.cam.shake(.16, .18), d.speech("target", "Arre bhai yeh gorilla kahan se aaya?!"));

    if (this.cue(T.CHOMP)) {
      d.audio.sfx("crunch", 1);
      d.audio.sfx("monkey", .85);
      d.cam.shake(.42, .42);
      d.flash("rgba(255,140,80,0.55)", 150);
      d.fx.hitSpark(this.v1.set(tx, 1.45, .35), 1.65, true, f);
      d.fx.shockwave(this.v1.set(tx, 1.4, .35), 16732208, .65, 2.1, true);
      this.burst(this.v1.set(tx, 1.45, .3), 16732208, 36, 6, .16, .65, 3);
      d.speech("target", "AAAHHH! KACCHA KHA GAYA!! 🦷");
    }

    this.cue(T.SKIBIDI) && d.speech("caster", "SKIBIDI DOP DOP YES YES!! 🕺");

    // 9 alternating belly-drum & Skibidi punches
    for (let i = 0; i < PUNCH_TIMES.length; i++) {
      if (this.cue(PUNCH_TIMES[i])) {
        d.audio.sfx(i % 2 === 0 ? "slap" : "bonk", .85, .9 + (i % 3) * .12);
        if (i % 3 === 0) d.audio.sfx("boing", .65, 1.0 + i * .03);
        d.cam.shake(.14 + (i % 2) * .06, .14);
        const hx = tx - f * .15, hy = 1.15 + (i % 3) * .22;
        d.fx.hitSpark(this.v1.set(hx, hy, .35), 1.05, false, f);
        this.burst(this.v1.set(hx, hy, .25), i % 2 ? 16763984 : 16742959, 14, 4.2, .12, .45, 2.5);
      }
    }

    this.cue(T.WINDUP) && (d.audio.sfx("drumroll", .8), d.audio.whoosh(), d.fx.shockwave(this.v1.set(c.x, 1.2, .2), 16763984, .5, 1.6, true));

    // ---- Giant Chomping Jaws around opponent at 0.72..1.38s ----
    const biteWin = e >= .72 && e < 1.42;
    this.topJaw.visible = biteWin;
    this.botJaw.visible = biteWin;
    if (biteWin) {
      const snap = clamp01((e - .72) / (T.CHOMP - .72));
      const shut = snap < 1 ? 1 - snap : Math.abs(Math.sin((e - T.CHOMP) * 20)) * .2;
      const gap = .14 + shut * .62;
      this.topJaw.position.set(tx, 1.38 + gap, .55);
      this.botJaw.position.set(tx, 1.24 - gap, .55);
      this.face(this.topJaw, 0);
      this.face(this.botJaw, 0);
      this.fade(this.topJaw, 1 - span(1.22, 1.42));
      this.fade(this.botJaw, 1 - span(1.22, 1.42));
    }

    // ---- Floating Skibidi meme emojis orbiting during beatdown ----
    const showEmo = e >= T.SKIBIDI && e < T.END - .4;
    this.emojis.forEach((em, idx) => {
      em.visible = showEmo;
      if (!showEmo) return;
      const ang = e * 2.4 + idx * (Math.PI * 2 / this.emojis.length);
      em.position.set(tx + Math.cos(ang) * 1.45, 1.7 + Math.sin(e * 6 + idx) * .35, -.4 + Math.sin(ang) * .6);
      this.face(em, Math.sin(e * 7 + idx) * .25);
      em.scale.setScalar(.85 + Math.sin(e * 12 + idx) * .18);
      this.fade(em, Math.min(span(T.SKIBIDI, T.SKIBIDI + .3), 1 - span(T.END - .7, T.END - .4)));
    });

    // ---- Slammed comic word cards ----
    this.slamWord(this.chompWord, T.CHOMP, 1.9, tx, 2.55, .9, -.08 * f);
    this.slamWord(this.skibWord, 1.55, 3.25, c.x - f * .45, 3.0, .95, .05 * f);
    this.slamWord(this.yesWord, 3.10, T.WINDUP, tx, 2.75, .95, -.05 * f);
    this.slamWord(this.khatamWord, this.landed ? T.HIT + .04 : 99, T.END - .2, tx + f * .35, 2.85, 1.1, -.06 * f);

    // ---- Fighter poses ----
    if (e < .72) {
      this.casterPose = this.gorillaCrouchPose(e);
    } else if (e < T.SKIBIDI) {
      this.casterPose = blendPose(this.gorillaCrouchPose(e), this.bitePose(e), ease(span(.72, T.CHOMP)));
    } else if (e < T.WINDUP) {
      this.casterPose = blendPose(this.bitePose(e), this.bellyDrumPose(e), ease(span(T.SKIBIDI, T.SKIBIDI + .22)));
    } else if (e < T.HIT) {
      this.casterPose = blendPose(this.bellyDrumPose(e), this.smashWindupPose(e), ease(span(T.WINDUP, T.HIT - .05)));
    } else if (e < T.END - .5) {
      this.casterPose = blendPose(this.smashWindupPose(e), this.smashFollowPose(e), ease(span(T.HIT, T.HIT + .18)));
    } else {
      this.casterPose = blendPose(this.smashFollowPose(e), stancePose(e, c.char.id), ease(span(T.END - .5, T.END)));
    }

    if (!this.struck) {
      this.targetPose = e < T.CHOMP - .1 ? this.coverPose(e, ease(span(.2, .6))) : this.flinchPose(e, 1);
    }

    // ---- Camera angles ----
    const mid = (c.x + tg.x) * .5;
    e < T.SKIBIDI ? this.shot(tx - f * 1.4, 1.45, 3.8, tx - f * .3, 1.35, 0, 40, 5, .05) :
    e < T.WINDUP ? this.shot(mid + Math.sin(e * 4) * .45, 1.55, 4.6, mid, 1.35, 0, 44, 4, T.SKIBIDI) :
    e < T.HIT ? this.shot(c.x - f * 1.0, 1.75, 4.1, tx, 1.4, 0, 38, 6, T.WINDUP) :
    a < FINISH ? this.shot(tx + f * .4, 1.9, 6.8, tx, 1.3, 0, 46, 4, T.HIT + .04) :
    this.shot(mid, 1.7, 7.2, mid, 1.25, 0, 42, 3);
  }

  onHit(landed) {
    if (!landed) return;
    const d = this.d, p = this.v1.set(d.target.x, 1.3, .4);
    d.audio.sfx("crate_crash", .9);
    d.audio.boom();
    d.audio.sfx("thunder", .8);
    d.fx.hitSpark(p, 2.2, true, this.f);
    for (let k = 0; k < 3; k++) d.fx.shockwave(p, k === 1 ? 16777215 : 16742959, .5 + k * .2, 1.1 + k * .65, true);
    this.burst(p, 16742959, 65, 8.5, .17, .85, 4);
    this.burst(p, 16775398, 35, 6.5, .14, .75, 3);
    d.flash("rgba(255,230,170,0.75)", 190);
    d.cam.shake(.75, .65);
    d.arena.cheer(1.6);
    d.speech("caster", "Tiffin break mein milna! KHATAM!");
  }

  finish(e, t, n) {
    // Launch opponent in a humorous comedic arc and slam into the arena floor
    const launchX = this.fromX + this.f * 2.2 * ease(t);
    const arcY = Math.sin(Math.PI * Math.min(1, t * 1.05)) * 2.55;
    this.place(Math.max(-(ARENA_HALF - .7), Math.min(ARENA_HALF - .7, launchX)), arcY, .1, t * Math.PI * 3.5 * this.f, t * Math.PI * 2 * this.f);
    this.targetPose = this.tumblePose(n);
  }

  rest() {
    return Math.max(-(ARENA_HALF - .7), Math.min(ARENA_HALF - .7, this.fromX + this.f * 2.2));
  }

  onLand() {
    const d = this.d, p = this.v1.set(d.target.x, .1, .15);
    d.audio.thud();
    d.audio.sfx("boing", .75);
    d.fx.dust(p, 2.5);
    d.fx.shockwave(p, 16742959, .55, 1.9);
    d.cam.shake(.35, .35);
    d.arena.cheer(1.5);
  }

  dispose() {
    if (this.casterRoot) this.casterRoot.scale.copy(this.casterScale);
    super.dispose();
  }
}

export { SumoSkibidiSuper };
export default SumoSkibidiSuper;
