import {
    D as e,
    G as t,
    N as n,
    W as r,
    dt as i,
    xt as a
} from "./three-JO4bes34.js";
import {
    r as o
} from "./types-BcWGTVRW.js";
import {
    _ as s,
    c,
    h as l,
    p as u,
    t as d,
    u as f
} from "./main-CCWTWGpF.js";
import {
    a as p,
    i as m,
    n as h,
    o as g,
    s as _
} from "./kit-B7mGv6-u.js";
var v = {
        CLAP: 1.2,
        WIND: 1.6,
        THROW: 3.1,
        HIT: 3.4,
        CUT: 7.55,
        END: 8.2
    },
    y = {
        GONE: .55,
        BACK: 2.9,
        DOWN: 3.6,
        OFF: 3.9
    },
    b = 60,
    x = .25,
    S = {
        skyTop: 131336,
        skyMid: 854048,
        skyBottom: 2757176,
        fog: 656918,
        sunColor: 16767392,
        hemiSky: 4864634,
        hemiGround: 591375,
        sun: .35,
        hemi: .62,
        exposure: .95
    },
    C = class extends h {
        constructor(s) {
            super(s, {
                hitAt: v.HIT,
                end: v.END,
                look: S,
                finishFor: y.OFF,
                slowFor: .15,
                slows: [
                    [v.HIT + 1.04, v.HIT + 1.34, .3],
                    [v.HIT + 3.25, v.HIT + 3.37, .3]
                ]
            }), o(this, `spots`, []), o(this, `slate`, void 0), o(this, `stick`, void 0), o(this, `star`, void 0), o(this, `cut`, void 0), o(this, `lap`, void 0), o(this, `twinkle`, void 0), o(this, `space`, void 0), o(this, `earth`, new n), o(this, `sat`, void 0), o(this, `ufo`, void 0), o(this, `walker`, void 0), o(this, `moon`, void 0), o(this, `hand`, new a), o(this, `chest`, new a), o(this, `at`, new a);
            for (let e of [16773577, 16765168]) {
                let t = this.add(d(e, .95, 9));
                t.material.opacity = 0, this.spots.push(t)
            }
            this.slate = this.card(640, 420, 1.5, e => {
                e.fillStyle = `#16161a`, g(e, 0, 0, 640, 420, 20), e.fill(), e.strokeStyle = `#f2f2f2`, e.lineWidth = 5;
                for (let t of [130, 250]) e.beginPath(), e.moveTo(20, t), e.lineTo(620, t), e.stroke();
                e.fillStyle = `#f2f2f2`, p(e, `SCENE 1   ·   TAKE 420`, 320, 70, 580, 50), p(e, `HERO: ${this.me}`, 320, 192, 580, 50), p(e, `PITNE WALA: ${this.foe}`, 320, 334, 580, 50)
            }), this.stick = this.card(640, 90, .32, e => {
                e.fillStyle = `#16161a`, e.fillRect(0, 0, 640, 90), e.fillStyle = `#f2f2f2`;
                for (let t = -40; t < 680; t += 110) e.beginPath(), e.moveTo(t, 90), e.lineTo(t + 50, 90), e.lineTo(t + 100, 0), e.lineTo(t + 50, 0), e.closePath(), e.fill()
            }), this.stick.geometry.translate(960 / 420 / 2, .16, 0), this.star = this.card(768, 512, 2.4, e => {
                e.translate(384, 256);
                for (let [t, n, r] of [
                        [250, 160, `#b3141a`],
                        [228, 146, `#ffd21f`]
                    ]) {
                    e.beginPath();
                    for (let r = 0; r < 32; r++) {
                        let i = r / 32 * Math.PI * 2,
                            a = (r % 2 ? n : t) * (1 + r * 7 % 5 * .03);
                        e.lineTo(Math.cos(i) * a * 1.45, Math.sin(i) * a)
                    }
                    e.closePath(), e.fillStyle = r, e.fill()
                }
                e.rotate(-.1), e.lineJoin = `round`, e.strokeStyle = `#ffffff`, e.lineWidth = 18, e.font = `bold 112px "Arial Black", Impact, sans-serif`, e.textAlign = `center`, e.textBaseline = `middle`, e.strokeText(`DHISHOOM!`, 0, 6), e.fillStyle = `#b3141a`, e.fillText(`DHISHOOM!`, 0, 6)
            }), this.star.renderOrder = 8, this.cut = this.word(`CUT!`, `#ffffff`, 1.1, `#b3141a`), this.lap = this.word(`DUNIYA KA CHAKKAR: 1`, `#9fe0ff`, .55, `#0b1030`), this.twinkle = this.emoji(`✨`, .9);
            let c = this.space = this.pocket(b, 66058, 854570, 16);
            c.add(this.dots(280, 13, 16777215, .09));
            let l = this.earth;
            l.add(new r(new i(2, 40, 28), _(2060246, .5, .55)));
            let u = _(4173402, .4, .9),
                f = _(16777215, .6, 1);
            for (let t = 0; t < 16; t++) {
                let n = t * .618034 % 1 * 1.6 - .8,
                    i = t * 2.399963,
                    a = Math.sqrt(1 - n * n),
                    o = t % 3 == 2,
                    s = new r(new e(.42 + t % 4 * .13, 1), o ? f : u);
                s.position.set(Math.cos(i) * a, n, Math.sin(i) * a).multiplyScalar(o ? 2.04 : 1.93), s.lookAt(0, 0, 0), s.scale.set(1 + t % 2 * .5, 1, o ? .12 : .25), l.add(s)
            }
            l.add(new r(new i(2.3, 32, 20), new t({
                color: 8373503,
                transparent: !0,
                opacity: .22,
                side: 1,
                depthWrite: !1,
                toneMapped: !1
            }))), l.rotation.z = .35, c.add(l);
            let m = (e, t) => {
                let n = this.emoji(e, t);
                return c.add(n), n.visible = !0, n
            };
            this.moon = m(`🌕`, 1.7), this.ufo = m(`🛸`, .9), this.walker = m(`🧑‍🚀`, .8), this.sat = m(`🛰️`, 1)
        }
        punchPose(e, t, n) {
            let r = l(e, this.d.caster.char.id),
                i = s(r, {
                    rootY: -.12,
                    spineT: -.75,
                    spineF: -.1,
                    chestT: -.3,
                    headT: .5,
                    rShF: -.7,
                    rShO: .45,
                    rEl: 2.2,
                    rHand: 0,
                    lShF: 1.45,
                    lShO: .1,
                    lEl: .1,
                    lHand: 1
                }),
                a = s(r, {
                    rootY: -.06,
                    spineT: .6,
                    spineF: .3,
                    chestT: .3,
                    headT: -.3,
                    rShF: 1.55,
                    rShO: 0,
                    rEl: .02,
                    rHand: 0,
                    lShF: -.5,
                    lShO: .3,
                    lEl: 1.8,
                    lHand: 0
                });
            return u(u(r, i, t), a, n)
        }
        orbit(e, t) {
            let n = e * Math.PI * 2,
                r = 1 + 1.6 * (1 - c(e / .1)) ** 2;
            return t.set(-this.f * 3.9 * Math.cos(n) * r, -.4 + .8 * Math.sin(n + .6), 2.5 * Math.sin(n))
        }
        rest() {
            return Math.max(-5.6, Math.min(5.6, this.acrossX(2.3)))
        }
        onLand() {
            let e = this.d,
                t = this.v1.set(e.target.x, .05, .1);
            e.audio.thud(), e.fx.dust(t, 1.5);
            for (let e = 0; e < 2; e++) this.burst(t, e ? 3815994 : 16742938, 14, 2.5, .22, .8, -1.5)
        }
        show(e) {
            let t = this.d,
                n = t.caster,
                r = t.target,
                i = this.f,
                a = e - v.HIT,
                o = this.landed,
                s = this.struck ? this.fromX : r.x,
                l = o && a >= y.GONE && a < y.BACK,
                d = o && a >= y.BACK;
            this.cue(.3) && t.audio.sfx(`button_clunk`, .9), this.cue(.5) && t.speech(`caster`, `Lights… camera…`), this.cue(v.CLAP) && (t.audio.sfx(`clapper`, 1), t.cam.shake(.1, .15)), this.cue(v.WIND + .4) && t.speech(`target`, `Ruko! Stunt double ko bulao!`), this.cue(v.THROW - .6) && t.audio.hush(.85, .15), this.cue(v.THROW) && (t.speech(`caster`, `DHISHOOM!`), t.audio.whoosh()), this.cue(v.CUT) && (t.audio.sfx(`clapper`, .9, .9), t.arena.cheer(1.2));
            let p = this.span(.3, .5) * (1 - this.span(v.END - .4, v.END));
            this.spots.forEach((t, i) => {
                let s = i && o ? a < .3 ? 1 : +(a > y.DOWN) : 1;
                t.visible = p * s > 0, t.position.set(i ? r.x : n.x, 0, 0), t.material.opacity = .09 * p * (.92 + Math.sin(e * 31 + i) * .08)
            });
            let h = this.slate,
                g = m(this.span(.6, .9)) * (1 - this.span(v.WIND, v.WIND + .2));
            if (h.visible = this.stick.visible = e > .6 && e < v.WIND + .2, h.visible) {
                let t = (n.x + r.x) / 2;
                h.position.set(t, 1.9, 1.6), this.face(h, -.05), h.scale.setScalar(Math.max(.001, g));
                let i = this.stick;
                i.quaternion.copy(h.quaternion), i.position.copy(h.position).add(this.v1.set(-1.1428571428571428 * g, .75 * g, 0).applyQuaternion(h.quaternion)), i.rotateZ(.6 * (1 - c((e - (v.CLAP - .12)) / .12))), i.scale.setScalar(Math.max(.001, g))
            }
            let _ = f(this.span(v.WIND, v.THROW - .2)),
                S = this.span(v.THROW - .05, v.THROW + .08);
            this.casterPose = e < v.HIT + .9 ? this.punchPose(e, _, S) : e < v.CUT ? u(this.punchPose(e, 1, 1), this.holdUpPose(e, 1), f(this.span(v.HIT + .9, v.HIT + 1.3))) : this.armsUpPose(e, 1 - this.span(v.END - .4, v.END), .7), !this.struck && e > v.WIND && (this.targetPose = this.coverPose(e, f(this.span(v.WIND + .3, v.WIND + .8)))), t.casterRig.handWorld(`r`, this.hand), this.struck || t.targetRig.chestWorld(this.chest);
            let C = this.star;
            if (C.visible = e >= v.THROW && e < v.HIT + (o ? y.GONE : .7), C.visible) {
                let t = this.span(v.THROW, v.HIT);
                C.position.lerpVectors(this.hand, this.chest, t), C.position.z = .8, this.struck && C.position.set(s, 1.7, .9), this.face(C, Math.sin(e * 40) * .05), C.scale.setScalar(this.struck ? 1 + .25 * f(this.span(v.HIT, v.HIT + .3)) : .15 + .6 * t), this.fade(C, (v.HIT + (o ? y.GONE : .7) - e) / .2), this.struck || this.burst(C.position, 16765471, 4, 2, .12, .25, 0)
            }
            let w = this.twinkle;
            w.visible = o && a > .36 && a < y.GONE, o && this.cue(v.HIT + .36) && t.audio.sfx(`chai_ting`, 1, 1.5), w.visible && (w.position.set(s + i * 5.2, 6.3, -1), this.face(w, e * 6), w.scale.setScalar(Math.sin(c((a - .36) / (y.GONE - .36)) * Math.PI) * 1.6 + .05));
            let T = this.space;
            if (T.visible = l, l) {
                let n = (a - y.GONE) / (y.BACK - y.GONE);
                T.position.x = s, this.earth.rotation.y = e * .5, this.moon.position.set(-i * 5.2, 3, -4), this.face(this.moon), this.ufo.position.set(i * 4.6 + Math.sin(e * 1.3) * .4, 2.7 + Math.sin(e * 3) * .15, -1.5), this.face(this.ufo, Math.sin(e * 2) * .2), this.walker.position.set(-i * 3.3, -2.4 + Math.sin(e * 1.1) * .2, 1.6), this.face(this.walker, e * .8);
                let r = this.sat,
                    o = c((n - x) / .3);
                if (r.position.set(i * (.35 + o * 5), 1.25 + o * 2.5 + Math.sin(e * 2) * .05, 2.6), this.face(r, .4 + o * 14 * i), this.cue(v.HIT + y.GONE) && (t.audio.hush(1.6, .12), t.audio.sfx(`drone`, .8, .7), t.audio.sfx(`shimmer`, .7)), this.cue(v.HIT + y.GONE + x * (y.BACK - y.GONE))) {
                    let e = this.v1.set(s + i * .3, 61.1, 2.7);
                    t.audio.sfx(`bonk`, 1, .9), t.audio.sfx(`metal_crunch`, .7, 1.2), t.audio.sfx(`error_beep`, .6, 1.3), t.fx.hitSpark(e, 1.2, !1, i), this.burst(e, 16777215, 26, 4, .12, .6, 0), this.burst(e, 10477823, 14, 3, .1, .7, 0), t.popup(`OUT OF COVERAGE AREA`, e, `#9fe0ff`), t.cam.shake(.35, .25), t.flash(`rgba(255,255,255,0.35)`, 90)
                }
                this.cue(v.HIT + y.BACK - .45) && t.audio.sfx(`rocket_launch`, .9, 1.3), n > .82 && (this.orbit(n, this.at), this.burst(this.v1.set(s + this.at.x, b + this.at.y + .4, this.at.z), 16742938, 2, 1.5, .2, .3, 0))
            }
            if (d && a < y.OFF) {
                let e = this.v1.set(r.x, r.y + .5, .1);
                for (let n = 0; n < 3; n++) t.fx.particles.emit(e, {
                    count: 1,
                    speed: 1.6,
                    color: [16742938, 16765471, 4868682][n],
                    life: .5,
                    size: .34 - n * .05,
                    gravity: -2,
                    drag: 1
                });
                a > y.DOWN && t.fx.dust(this.v1.set(r.x, .05, .1), .5)
            }
            if (o && this.cue(v.HIT + y.BACK) && (t.audio.sfx(`whoosh`, 1, .6), t.audio.sfx(`rocket_launch`, .8, 1.6)), o && this.cue(v.HIT + y.DOWN)) {
                let e = this.v1.set(this.rest() - i * 1.3, .1, .1);
                t.audio.sfx(`crate_crash`, 1), t.audio.boom(), t.fx.shockwave(e, 16756832, .5, 1.8), this.burst(e, 16742938, 50, 8, .2, .7, 6), t.fx.dust(e, 2.5), t.cam.shake(.6, .4), t.flash(`rgba(255,200,120,0.5)`, 140), t.arena.cheer(1.6)
            }
            this.slamWord(this.lap, o ? v.HIT + y.DOWN + .1 : 99, v.CUT, this.rest() - i * .4, 2.5, .9, .05 * i), this.slamWord(this.cut, v.CUT, v.END, n.x - i * .6, 3.1, .9, -.06 * i);
            let E = (n.x + r.x) / 2;
            if (e < v.WIND) this.shot(E, 1.7, 6.6, E, 1.6, 0, 44, e < .2 ? 12 : 3);
            else if (e < v.THROW) this.shot(n.x + i * 1.6 - i * .5 * _, 1.35, 3.3 - .5 * _, n.x + i * .1, 1.5, 0, 40, 4, v.WIND);
            else if (!o || a < y.GONE) {
                let e = o ? c(a / y.GONE) : 0;
                this.shot(s - i * 1.6, 1.3, 6.6 + e * 1.5, s + i * (.2 + 2.4 * e), 1.9 + 2.6 * e, 0, 50 + 8 * e, 6, v.THROW)
            } else if (l) {
                let t = (a - y.GONE) / (y.BACK - y.GONE),
                    n = Math.sin(c((t - x + .12) / .3) * Math.PI);
                this.shot(s + i * .3 * n + Math.sin(e * .5) * .4, 60.5 + .4 * n, 9.6 - 3.6 * n, s + i * .2 * n, 60.1 + .6 * n, 0, 50, 5, v.HIT + y.GONE)
            } else this.shot(n.x - i * 1.2, 1.7, 7.6, n.x - i * 1.2, 1.5, 0, 48, 5, v.HIT + y.BACK);
            e > v.WIND && e < v.THROW ? t.cam.tilt(-i * .12 * _) : t.cam.tilt(0)
        }
        finish(e, t, n) {
            let r = this.f;
            if (e < y.GONE) {
                let t = e / y.GONE;
                this.place(this.fromX + r * 7.5 * t, .4 + 8 * f(t), -1.2 * t, 0, -r * e * 16), this.size(1 - .75 * t), this.targetPose = this.tumblePose(n);
                return
            }
            if (e < y.BACK) {
                let t = (e - y.GONE) / (y.BACK - y.GONE);
                this.orbit(t, this.at);
                let i = c((t - .84) / .16);
                this.at.multiplyScalar(1 - .35 * i), this.place(this.fromX + this.at.x, b + this.at.y, this.at.z, t * 5, r * (t * 7 + Math.max(0, t - x) * 9)), this.size(.5 * (1 - .6 * i)), this.targetPose = t < x ? this.tumblePose(n * .4) : this.flatPose(n);
                return
            }
            this.size(1);
            let i = this.rest();
            if (e < y.DOWN) {
                let t = (e - y.BACK) / (y.DOWN - y.BACK);
                this.place(i - r * (1.3 + 9 * (1 - t)), .15 + 5.5 * (1 - t) ** 2, .05, 0, r * (1 - t) * 12), this.targetPose = this.ballPose(n);
                return
            }
            let a = c((e - y.DOWN) / (y.OFF - y.DOWN));
            this.place(i - r * 1.3 * (1 - f(a)), 0, .05, 0, 0), this.targetPose = u(this.ballPose(n), this.lyingPose(n, 1 - a), f(a))
        }
        onHit() {
            let e = this.d,
                t = this.v1.copy(this.chest);
            e.audio.sfx(`dhishoom`, 1), e.audio.boom(), e.audio.slap();
            for (let n = 0; n < 3; n++) e.fx.shockwave(t, n === 1 ? 16777215 : 16765471, .4 + n * .15, .9 + n * .5, !0);
            e.fx.hitSpark(t, 1.6, !1, this.f), this.burst(t, 16765471, 60, 10, .16, .6, 3), this.burst(t, 16734780, 30, 7, .14, .5, 3), e.flash(`rgba(255,235,150,0.8)`, 200), e.cam.shake(.6, .6), e.cam.punch(.12, -this.f * .05), e.arena.cheer(1.5)
        }
    };
export {
    C as RaviDhishoomSuper
};