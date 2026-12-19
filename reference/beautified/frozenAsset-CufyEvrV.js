import {
    B as e,
    F as t,
    G as n,
    N as r,
    O as i,
    Q as a,
    W as o,
    m as s,
    q as c,
    z as l
} from "./three-JO4bes34.js";
import {
    r as u
} from "./types-BcWGTVRW.js";
import {
    D as d,
    _ as f,
    c as p,
    h as m,
    l as h,
    p as g,
    u as _
} from "./main-CCWTWGpF.js";
import {
    a as v,
    i as y,
    n as b,
    o as x,
    s as S
} from "./kit-B7mGv6-u.js";
var C = {
        WIND: .3,
        KICK: 1.3,
        HIT: 2.5,
        END: 7.3
    },
    w = {
        EDGE: 1.2,
        BURST: 1.35,
        GO: 1.95,
        SLIDE: 2.75,
        CHOP: 3.2,
        OFF: 3.8
    },
    T = .2,
    E = 1.05,
    D = {
        skyTop: 661030,
        skyMid: 3824250,
        skyBottom: 14216447,
        fog: 10139856,
        sunColor: 13625599,
        hemiSky: 10141928,
        hemiGround: 3820122,
        sun: .75,
        hemi: 1,
        exposure: 1
    },
    O = class extends b {
        constructor(f) {
            super(f, {
                hitAt: C.HIT,
                end: C.END,
                look: D,
                finishFor: w.OFF,
                slowFor: .1,
                slows: [
                    [C.HIT + .45, C.HIT + .8, .28],
                    [C.HIT + w.CHOP, C.HIT + w.CHOP + .12, .22]
                ]
            }), u(this, `ball`, void 0), u(this, `block`, new r), u(this, `stamp`, void 0), u(this, `ice`, void 0), u(this, `gone`, void 0), u(this, `ballX`, 0), u(this, `spin`, 0);
            let p = this.ball = this.add(new o(new t(1, 2), S(15923199, .45, .95)));
            p.material.flatShading = !0;
            let m = new s(1.2, 2.2, 1),
                h = new o(m, new c({
                    color: 11067647,
                    emissive: 3838152,
                    emissiveIntensity: .45,
                    transparent: !0,
                    opacity: .5,
                    roughness: .08,
                    metalness: .1,
                    depthWrite: !1
                }));
            h.position.y = 1.1, h.renderOrder = 4;
            let g = new e(new i(m), new l({
                color: 16777215,
                transparent: !0,
                opacity: .9,
                toneMapped: !1
            }));
            g.position.y = 1.1, this.block.add(h, g), this.add(this.block);
            let _ = this.stamp = this.card(512, 256, .62, e => {
                e.strokeStyle = `#e0243a`, e.fillStyle = `rgba(255,255,255,0.82)`, e.lineWidth = 16, x(e, 14, 14, 484, 228, 26), e.fill(), e.stroke(), e.fillStyle = `#e0243a`, v(e, `FROZEN`, 256, 92, 430, 104), v(e, `ASSET`, 256, 180, 430, 96)
            });
            this.block.add(_), _.position.set(0, 1.25, .52), _.rotation.z = -.14;
            let y = this.ice = this.add(new o(new a(d * 2 + 2, 3.6), new n({
                color: 13496063,
                transparent: !0,
                opacity: 0,
                depthWrite: !1,
                toneMapped: !1
            })));
            y.rotation.x = -Math.PI / 2, y.position.set(0, .02, .2), this.gone = this.word(`LIQUIDATED`, `#6fd8ff`, .75, `#06202e`)
        }
        get edgeX() {
            return this.f * (d - .15)
        }
        get chopX() {
            return this.d.caster.x + this.f * 1.25
        }
        blockX(e) {
            let t = this.edgeX - this.f * .95;
            return t + (this.chopX - t) * h(p((e - w.GO) / (w.SLIDE - w.GO)))
        }
        rest() {
            return this.d.caster.x + this.f * 1.7
        }
        onLand() {
            this.d.fx.dust(this.v1.set(this.d.target.x, .05, .1), 1)
        }
        show(e, t) {
            let n = this.d,
                r = n.caster,
                i = n.target,
                a = this.f,
                o = e - C.HIT,
                s = this.landed,
                c = this.struck ? this.fromX : i.x,
                l = (r.x + c) / 2;
            this.cue(C.WIND) && n.audio.sfx(`winter_wind`, 1), this.cue(.5) && n.speech(`caster`, `Winter always wins.`), this.cue(C.KICK) && (n.audio.sfx(`kick`, 1), n.audio.sfx(`snow_crunch`, .9)), this.cue(C.KICK + .3) && n.speech(`target`, `It's only a snowball.`), this.cue(C.HIT - .5) && n.audio.sfx(`rumble`, .8, 1.3);
            let u = Math.min(this.span(C.WIND, C.WIND + .8), 1 - this.span(C.END - .5, C.END));
            this.ice.visible = u > 0, this.ice.material.opacity = .3 * u, u > .2 && n.fx.particles.emit(this.v1.set((Math.random() - .5) * 16, 5.5 * Math.random() + .5, (Math.random() - .4) * 4), {
                count: 2,
                speed: 1.2,
                color: 16777215,
                life: 1.4,
                size: .07,
                gravity: 1.6,
                drag: .3
            });
            let d = m(e, r.char.id),
                h = Math.sin(this.span(C.KICK - .25, C.KICK + .3) * Math.PI),
                g = s ? this.span(C.HIT + w.SLIDE - .5, C.HIT + w.CHOP - .1) : 0,
                v = s ? this.span(C.HIT + w.CHOP - .1, C.HIT + w.CHOP) : 0;
            this.casterPose = g > 0 ? f(d, {
                spineF: -.1 + .5 * v,
                rShF: 3 * _(g) - 2 * v,
                rShO: .1,
                rShT: 0,
                rEl: .5 * (1 - v),
                rHand: 1,
                lShF: .3,
                lShO: .3,
                lEl: 1.3
            }) : f(d, {
                spineF: -.15 * h,
                rThF: 1.3 * h,
                rKn: .3 * h,
                lShF: .3 * h,
                rShF: -.4 * h
            });
            let b = this.ball,
                x = 0,
                S = this.ballX;
            if (!this.struck) {
                let t = this.span(C.KICK, C.HIT);
                x = T + .8500000000000001 * t * t, S = r.x + a * .8 + (c - a * .3 - r.x - a * .8) * (t * (.4 + .6 * t)), b.visible = e >= C.KICK, e > C.KICK + .2 && (this.targetPose = this.coverPose(e, _(this.span(C.KICK + .6, C.HIT - .2))))
            } else if (s) {
                let e = p(o / w.EDGE);
                x = E + .44999999999999996 * e;
                let t = this.edgeX - x * .8 * a;
                S = this.fromX + (t - this.fromX) * e, b.visible = o < w.BURST
            } else b.visible = !1;
            if (b.visible) {
                e > C.KICK + .05 && (this.spin -= (S - this.ballX) / Math.max(.2, x));
                let r = s && o > w.EDGE ? 1 - .25 * this.span(C.HIT + w.EDGE, C.HIT + w.BURST) : 1;
                b.position.set(S, x, .1), b.scale.set(x * r, x * (2 - r), x), b.rotation.z = this.spin, t > 0 && n.fx.particles.emit(this.v1.set(S - a * x * .6, .1, .2), {
                    count: 2,
                    speed: 1.6,
                    color: 16777215,
                    life: .5,
                    size: .12,
                    gravity: 2,
                    drag: 1.5
                }), x > .6 && n.cam.shake(.06 * x, .08)
            }
            this.ballX = S, s && this.cue(C.HIT + .45) && n.audio.sfx(`whoosh`, 1, .6), s && this.cue(C.HIT + w.EDGE) && (n.audio.thud(), n.cam.shake(.5, .3));
            let D = this.block;
            if (D.visible = s && o >= w.BURST && o < w.CHOP, D.visible) {
                let e = this.blockX(o);
                D.position.set(e, 0, .1);
                let t = o - (w.BURST + .22);
                this.stamp.visible = t >= 0, this.stamp.scale.setScalar(t < .12 ? 2.4 - 1.4 * y(t / .12) : 1), o > w.GO && o < w.SLIDE && n.fx.particles.emit(this.v1.set(e + a * .6, .08, .3), {
                    count: 3,
                    speed: 2.4,
                    color: 14677247,
                    life: .4,
                    size: .1,
                    gravity: 3,
                    drag: 1.5
                })
            }
            if (s && this.cue(C.HIT + w.BURST)) {
                let e = this.v1.set(this.blockX(o), 1.2, .1);
                n.audio.sfx(`ice_crack`, 1), n.audio.sfx(`poof`, .9), this.burst(e, 16777215, 110, 8, .2, .9, 5), n.fx.shockwave(e, 14677247, .45, 2.2, !0), n.flash(`rgba(220,240,255,0.7)`, 150), n.cam.shake(.5, .35)
            }
            if (s && this.cue(C.HIT + w.BURST + .22) && (n.audio.sfx(`stamp_slam`, 1), n.cam.punch(.06, 0)), s && this.cue(C.HIT + w.GO) && (n.audio.sfx(`whoosh`, .9, .8), n.audio.sfx(`winter_wind`, .6, 1.3)), s && this.cue(C.HIT + w.SLIDE - .45) && n.audio.hush(.4, .25), s && this.cue(C.HIT + w.CHOP)) {
                let e = this.v1.set(this.chopX, 1.3, .1);
                n.audio.sfx(`ice_shatter`, 1), n.audio.slap(), n.audio.boom(), n.fx.hitSpark(e, 1.4, !1, a), n.fx.shockwave(e, 10476799, .45, 2.4, !0), this.burst(e, 12577535, 120, 11, .16, .9, 7), this.burst(e, 16777215, 60, 6, .26, .7, 5), n.flash(`rgba(200,235,255,0.85)`, 170), n.cam.shake(.8, .5), n.cam.punch(.12, 0), n.arena.cheer(2)
            }
            s && this.cue(C.HIT + w.CHOP + .7) && n.speech(`caster`, `Cold enough?`), this.slamWord(this.gone, s ? C.HIT + w.CHOP + .12 : 99, C.END - .1, r.x + a * 1.4, 3.9, .8, -.05 * a), e < C.KICK - .2 ? this.shot(r.x + a * 1.6, 1.4, 4, r.x + a * .2, 1.4, 0, 42, e < .2 ? 12 : 3) : this.struck ? s ? o < w.BURST ? this.shot(S - a * .4, 1.5, 8.2, S + a * .6, 1.3, 0, 50, 5, C.HIT) : o < w.GO ? this.shot(this.blockX(o) - a * 1.5, 1.35, 4.7, this.blockX(o), 1.2, 0, 40, 5, C.HIT + w.BURST) : o < w.SLIDE - .2 ? this.shot(this.blockX(o) - a * .6, 1.5, 7.6, this.blockX(o) - a * .9, 1.2, 0, 50, 4) : this.shot(r.x + a * .9, 1.45, 5.6 + 1.6 * this.span(C.HIT + w.CHOP + .5, C.END), r.x + a * 1, 1.2, 0, 44, 4) : this.shot(l, 1.8, 7.6, l, 1.6, 0, 46, 4) : this.shot(S - a * 2.6, .7 + x * .4, 5.2, S + a * 1.2, .9 + x * .3, 0, 46, 4, C.KICK - .2)
        }
        finish(e, t, n) {
            if (e < w.BURST) {
                let t = E + .44999999999999996 * p(e / w.EDGE);
                this.place(this.ballX, t - .45, .05, 0, this.spin), this.size(.5), this.targetPose = this.ballPose(n);
                return
            }
            if (this.size(1), e < w.CHOP) {
                this.place(this.blockX(e), .06, .1, this.frontYaw, 0), this.targetPose = this.coverPose(C.HIT, 1);
                return
            }
            let r = p((e - w.CHOP) / (w.OFF - w.CHOP));
            this.place(this.chopX + (this.rest() - this.chopX) * _(r), 0, .05, 0, 0), this.targetPose = g(this.coverPose(C.HIT, 1), this.lyingPose(n, 1 - r), _(p(r * 1.6)))
        }
        onHit(e) {
            let t = this.d,
                n = this.v1.set(this.fromX, 1.1, .1);
            t.audio.sfx(`snow_crunch`, 1), t.audio.sfx(`poof`, 1), t.audio.boom(), this.burst(n, 16777215, e ? 60 : 120, 7, .2, .8, 5), t.fx.shockwave(n, 14677247, .4, 1.8, !0), t.flash(`rgba(225,240,255,0.7)`, 150), t.cam.shake(.6, .4), e && t.cam.punch(.1, 0)
        }
    };
export {
    O as PutinFrozenSuper
};