import {
    G as e,
    N as t,
    W as n,
    b as r,
    dt as i,
    m as a,
    w as o,
    xt as s
} from "./three-JO4bes34.js";
import {
    r as c
} from "./types-BcWGTVRW.js";
import {
    D as l,
    c as u,
    p as d,
    u as f
} from "./main-CCWTWGpF.js";
import {
    n as p,
    s as m
} from "./kit-B7mGv6-u.js";
var h = {
        SELFIE: .5,
        RUMBLE: 1.5,
        CONE: 2,
        HIT: 3.3,
        END: 8
    },
    g = {
        UP: .5,
        HANG: 1.5,
        ARC: 2.5,
        DOWN: 3.2,
        OFF: 3.8
    },
    _ = 1.3,
    v = 8,
    y = -.1,
    b = new s(0, 1, 0),
    x = 8,
    S = {
        skyTop: 328452,
        skyMid: 3804166,
        skyBottom: 16734746,
        fog: 2755592,
        sunColor: 16742970,
        hemiSky: 9058858,
        hemiGround: 1705476,
        sun: .65,
        hemi: .75,
        exposure: .96
    },
    C = class extends p {
        constructor(l) {
            super(l, {
                hitAt: h.HIT,
                end: h.END,
                look: S,
                finishFor: g.OFF,
                slowFor: .12,
                slows: [
                    [h.HIT + .6, h.HIT + 1.05, .22]
                ]
            }), c(this, `cone`, new t), c(this, `streaks`, []), c(this, `column`, void 0), c(this, `bombs`, []), c(this, `bombDone`, []), c(this, `bolt`, void 0), c(this, `phone`, void 0), c(this, `bye`, void 0), c(this, `hand`, new s);
            let u = this.cone;
            u.add(new n(new o(.75, 2.3, _, 28), m(2759704, .06, .95)));
            let d = new n(new r(.72, 24), new e({
                color: 16747034,
                toneMapped: !1
            }));
            d.rotation.x = -Math.PI / 2, d.position.y = .662, u.add(d);
            let f = new s;
            for (let t = 0; t < 6; t++) {
                let r = .25 + t / 5 * (Math.PI - .5),
                    i = new n(new a(.1 + t % 3 * .05, 2, .04), new e({
                        color: t % 2 ? 16756784 : 16734746,
                        transparent: !0,
                        opacity: 0,
                        toneMapped: !1
                    }));
                f.set(Math.cos(r) * 1.55, -1.3, Math.sin(r) * 1.55).normalize(), i.quaternion.setFromUnitVectors(b, f), i.position.set(Math.cos(r) * 1.57, 0, Math.sin(r) * 1.57), this.streaks.push(i), u.add(i)
            }
            this.add(u), this.column = this.add(new n(new o(.5, .68, 1, 18, 1, !0), new e({
                color: 16751146,
                transparent: !0,
                opacity: .9,
                depthWrite: !1,
                toneMapped: !1,
                side: 2
            })));
            for (let e = 0; e < x; e++) this.bombs.push(this.add(new n(new i(.16 + e % 3 * .07, 10, 8), m(16738842, 1.4, .8)))), this.bombDone.push(!1);
            this.bolt = this.card(160, 512, 7.5, e => {
                e.strokeStyle = `#ffffff`, e.shadowColor = `#c8a8ff`, e.shadowBlur = 22, e.lineWidth = 9, e.lineJoin = `miter`, e.beginPath(), [80, 50, 104, 62, 118, 70, 96].forEach((t, n) => n ? e.lineTo(t, 12 + n * 81) : e.moveTo(t, 12)), e.stroke()
            }), this.phone = this.emoji(`🤳`, .5), this.bye = this.word(`ARRIVEDERCI.`, `#ff6fb5`, .7, `#2a0418`)
        }
        restX() {
            return Math.max(-l + .6, Math.min(l - .6, this.fromX + this.f * 2.7))
        }
        rest() {
            return this.restX()
        }
        onLand() {
            this.d.fx.dust(this.v1.set(this.d.target.x, .05, .1), 1.2)
        }
        show(e) {
            let t = this.d,
                n = t.caster,
                r = t.target,
                i = this.f,
                a = e - h.HIT,
                o = this.landed,
                s = this.struck ? this.fromX : r.x,
                c = (n.x + s) / 2,
                l = this.v1;
            this.cue(h.SELFIE) && t.speech(`caster`, `Smile. One for the feed.`), this.cue(h.RUMBLE) && (t.audio.sfx(`rumble`, 1), t.audio.hush(.5, .4)), this.cue(h.CONE + .25) && t.speech(`target`, `Why is the floor HOT?!`), this.cue(h.HIT - .4) && t.audio.sfx(`sizzle`, .9), t.casterRig.handWorld(`r`, this.hand);
            let d = o && a > g.DOWN,
                p = this.phone;
            p.visible = e > .3 && (e < h.CONE || d), p.visible && (p.position.copy(this.hand), p.position.y += .2, p.position.z += .2, this.face(p, 0)), this.casterPose = e < h.CONE ? this.holdUpPose(e, f(this.span(.2, .5))) : d ? this.holdUpPose(e, f(this.span(h.HIT + g.DOWN, h.HIT + g.DOWN + .3))) : this.armsUpPose(e, f(this.span(h.CONE, h.CONE + .4)) * (o || !this.struck ? 1 : 0), .7), o && this.cue(h.HIT + g.DOWN + .75) && (t.audio.sfx(`snap`, 1), t.flash(`rgba(255,255,255,0.85)`, 140), t.popup(`#NoFilter`, this.v2.set(n.x, 2.5, .3), `#ff6fb5`), t.arena.cheer(1.5));
            let m = this.cone,
                b = f(this.span(h.CONE, h.HIT - .35)),
                x = this.struck ? o ? this.span(h.HIT + g.HANG + .4, h.HIT + g.ARC) : this.span(h.HIT, h.HIT + .4) : 0,
                S = _ * b * (1 - x);
            m.visible = e >= h.CONE && x < 1, m.position.set(s, S - _ / 2 - .02, y), m.visible && e < h.HIT && (t.cam.shake(.08 + .1 * b, .1), Math.random() < .6 && t.fx.dust(this.v2.set(s + (Math.random() - .5) * 4.4, .05, y + Math.random()), .8), t.fx.particles.emit(this.v2.set(s, S + .1, y), {
                count: 1,
                speed: .7,
                color: 3813424,
                life: 1,
                size: .4,
                gravity: -1.4,
                drag: 1
            }));
            let C = o ? u(a / .5) * (1 - x) : 0;
            for (let t of this.streaks) t.material.opacity = C * (.75 + Math.sin(e * 9 + t.position.x * 5) * .25);
            !this.struck && e >= h.CONE ? (this.place(s, S, y, 0, Math.sin(e * 31) * .04), this.targetPose = this.flinchPose(e, b)) : this.struck && !o && (S > .01 ? this.place(s, S, y) : this.targetTf = null), l.set(s, _, y);
            let w = this.column,
                T = o ? u(a / .12) * (1 - u((a - g.HANG) / .5)) : 0;
            if (w.visible = T > 0, w.visible) {
                let n = (a < g.UP ? _ + 6.7 * f(a / g.UP) : v) - _ + .6,
                    r = T * (1 + Math.sin(e * 46) * .12);
                w.scale.set(r, n, r), w.position.set(s, _ + n / 2, y), w.material.opacity = .85 * T, t.fx.particles.emit(l, {
                    count: 3,
                    speed: 9,
                    color: Math.random() < .5 ? 16756784 : 16730650,
                    life: .9,
                    size: .2,
                    gravity: 7,
                    drag: .6
                }), t.fx.particles.emit(this.v2.set(s, _ + n * Math.random(), y), {
                    count: 2,
                    speed: 2.5,
                    color: 16765024,
                    life: .4,
                    size: .26,
                    gravity: 0,
                    drag: 1
                }), t.cam.shake(.18 * T, .1)
            }
            this.bombs.forEach((e, n) => {
                let r = a - .08 * n;
                if (e.visible = o && r > 0 && !this.bombDone[n], !e.visible) return;
                let i = (n * .618034 % 1 - .5) * 9,
                    c = 10 + n % 3 * 2.2,
                    l = (n * .381966 % 1 - .3) * 3;
                e.position.set(s + i * r, _ + c * r - 4.5 * r * r, y + l * r), t.fx.particles.emit(e.position, {
                    count: 1,
                    speed: .4,
                    color: 16742938,
                    life: .35,
                    size: .16,
                    gravity: 0,
                    drag: 1
                }), e.position.y < .08 && (this.bombDone[n] = !0, this.burst(e.position, 16747034, 16, 4, .16, .5, 6), t.fx.dust(e.position, 1.2), n < 3 && t.audio.sfx(`sizzle`, .6, 1.2), t.cam.shake(.15, .12))
            });
            let E = this.bolt,
                D = e - (h.HIT + .72),
                O = e - (h.HIT + .98),
                k = o && (D >= 0 && D < .05 || O >= 0 && O < .045);
            E.visible = k, k && (E.position.set(s + (O >= 0 ? -i * 2.6 : i * 2.2), 6.8, -2.5), this.face(E, O >= 0 ? .2 : -.15)), o && this.cue(h.HIT + .72) && (t.audio.thunder(), t.flash(`rgba(235,225,255,0.7)`, 110)), o && this.cue(h.HIT + .98) && t.flash(`rgba(235,225,255,0.5)`, 90), o && this.cue(h.HIT + g.HANG + .4) && t.audio.sfx(`rumble`, .8, .8), o && a > .4 && t.fx.particles.emit(this.v2.set(c + (Math.random() - .5) * 15, 6.5, (Math.random() - .4) * 4), {
                count: 1,
                speed: .4,
                color: 9078404,
                life: 2.6,
                size: .08,
                gravity: 1.3,
                drag: .4
            }), this.slamWord(this.bye, o ? h.HIT + g.DOWN + .2 : 99, h.END - .1, c, 4.2, .8, -.04 * i), e < h.RUMBLE ? this.shot(n.x + i * 1.6, 1.5, 3.8, n.x + i * .3, 1.5, 0, 42, e < .2 ? 12 : 3) : this.struck ? o ? a < g.UP ? this.shot(s - i * 1.5, 1.2, 11, s, 4.6, 0, 60, 6, h.HIT) : a < g.HANG ? this.shot(s + i * 1.7, 8.2, 5.6, s, 9, 0, 44, 5, h.HIT + g.UP) : a < g.DOWN ? this.shot((s + this.restX()) / 2, 2.2, 12, (s + this.restX()) / 2, 3 - 1.6 * this.span(h.HIT + g.HANG, h.HIT + g.ARC), 0, 56, 5, h.HIT + g.HANG) : this.shot(c + i * .5, 1.7, 8.8, c + i * .5, 1.5, 0, 48, 3) : this.shot(c, 1.8, 7.6, c, 1.8, 0, 46, 4) : this.shot(s - i * 2.3, .6, 5.4, s, 1.3 + S, 0, 46, 4, h.RUMBLE)
        }
        finish(e, t, n) {
            let r = this.d,
                i = this.f,
                a = this.fromX,
                o = this.restX();
            if (e < g.HANG) {
                let t = e < g.UP ? _ + 6.7 * f(e / g.UP) : v + Math.sin((e - g.UP) * 3) * .25;
                this.place(a, t, y, 0, i * (e < g.UP ? e * 9 : g.UP * 9 + (e - g.UP) * 2.4)), this.targetPose = this.tumblePose(n * (e < g.UP ? 1 : .5)), e > .1 && r.fx.particles.emit(this.v2.set(a, t + .3, y), {
                    count: 1,
                    speed: 1,
                    color: 16742938,
                    life: .4,
                    size: .2,
                    gravity: 2,
                    drag: 1
                });
                return
            }
            let s = o - i * .9;
            if (e < g.ARC) {
                let t = (e - g.HANG) / (g.ARC - g.HANG);
                this.place(a + (s - a) * t, v * (1 - t * t) + .1, y * (1 - t), 0, e * 10 * i), this.targetPose = this.tumblePose(n), r.fx.particles.emit(this.v2.set(a + (s - a) * t, v * (1 - t * t) + .8, 0), {
                    count: 1,
                    speed: .6,
                    color: 2761764,
                    life: .7,
                    size: .34,
                    gravity: -1.2,
                    drag: 1
                });
                return
            }
            if (this.cue(h.HIT + g.ARC)) {
                let e = this.v2.set(s, .05, .1);
                r.audio.sfx(`crate_crash`, .9), r.audio.boom(), r.fx.shockwave(e, 16747066, .5, 2), r.fx.dust(e, 3), this.burst(e, 16747034, 30, 6, .16, .6, 6), r.cam.shake(.6, .4)
            }
            let c = u((e - g.ARC) / (g.DOWN - g.ARC)),
                l = s + (o - s) * f(c);
            this.place(l, 0, .05, 0, 0), this.targetPose = d(this.ballPose(n), this.lyingPose(n, 1 - c), f(u(c * 2))), c < 1 ? r.fx.dust(this.v2.set(l - i * .3, .05, .1), .7) : Math.random() < .4 && r.fx.particles.emit(this.v2.set(l, .35, .1), {
                count: 1,
                speed: .5,
                color: 3813938,
                life: .8,
                size: .3,
                gravity: -1.4,
                drag: 1
            })
        }
        onHit(e) {
            let t = this.d,
                n = this.v1.set(this.fromX, _, y);
            t.audio.sfx(`geyser`, 1), t.audio.sfx(`big_blast`, .9), t.audio.boom(), t.fx.shockwave(n, 16742938, .5, 2.6), this.burst(n, 16756784, 80, 12, .2, .9, 8), this.burst(n, 2760736, 40, 5, .5, 1.6, -.8), t.flash(`rgba(255,150,60,0.8)`, 200), t.cam.shake(.8, .7), e && t.cam.punch(.12, 0)
        }
    };
export {
    C as MelodiVesuvioSuper
};