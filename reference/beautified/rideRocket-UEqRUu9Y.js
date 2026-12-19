import {
    G as e,
    N as t,
    S as n,
    W as r,
    m as i,
    w as a,
    xt as o
} from "./three-JO4bes34.js";
import {
    r as s
} from "./types-BcWGTVRW.js";
import {
    _ as c,
    c as l,
    g as u,
    p as d,
    u as f
} from "./main-CCWTWGpF.js";
import {
    n as p,
    s as m
} from "./kit-B7mGv6-u.js";
var h = {
        PRESS: .8,
        RISE: 1.1,
        COUNT: 1.9,
        HIT: 3,
        END: 8.3
    },
    g = {
        UP: .8,
        WILD: 3,
        BOOM: 3.25,
        DOWN: 4.2,
        OFF: 4.6
    },
    _ = 7.6,
    v = -.75,
    y = new o(0, 1, 0),
    b = {
        skyTop: 1049093,
        skyMid: 4852240,
        skyBottom: 16738874,
        fog: 3803660,
        sunColor: 16747114,
        hemiSky: 10107450,
        hemiGround: 1311750,
        sun: .7,
        hemi: .8,
        exposure: .98
    },
    x = class extends p {
        constructor(c) {
            super(c, {
                hitAt: h.HIT,
                end: h.END,
                look: b,
                finishFor: g.OFF,
                slowFor: .12,
                slows: [
                    [h.HIT + 1.2, h.HIT + 1.5, .3],
                    [h.HIT + g.BOOM, h.HIT + g.BOOM + .12, .25]
                ]
            }), s(this, `rocket`, new t), s(this, `flame`, void 0), s(this, `counts`, void 0), s(this, `ok`, void 0), s(this, `remote`, void 0), s(this, `pos`, new o), s(this, `next`, new o), s(this, `dir`, new o(0, 1, 0)), s(this, `hand`, new o), s(this, `mid`, void 0), this.mid = (c.caster.x + c.target.x) / 2;
            let l = this.rocket,
                u = m(15921902, .25, .45),
                d = m(14034984, .45, .5),
                f = new r(new a(.34, .34, 2.2, 20), u);
            f.position.y = 1.1;
            let p = new r(new n(.34, .85, 20), d);
            p.position.y = 2.62, l.add(f, p);
            for (let e of [.35, 1.9]) {
                let t = new r(new a(.35, .35, .16, 20), d);
                t.position.y = e, l.add(t)
            }
            for (let e = 0; e < 4; e++) {
                let t = new r(new i(.05, .7, .5), d),
                    n = e / 4 * Math.PI * 2 + Math.PI / 4;
                t.position.set(Math.cos(n) * .5, .3, Math.sin(n) * .5), t.rotation.y = -n + Math.PI / 2, l.add(t)
            }
            let _ = this.flame = new r(new n(.3, 1.5, 14), new e({
                color: 16756784,
                transparent: !0,
                opacity: .9,
                depthWrite: !1,
                toneMapped: !1
            }));
            _.rotation.x = Math.PI, _.position.y = -.75, l.add(_), this.add(l), this.counts = [`3`, `2`, `1`].map(e => this.word(e, `#ffffff`, 1.2, `#d62828`)), this.ok = this.word(`TEST: SUCCESSFUL`, `#45ff6a`, .7, `#04200a`), this.remote = this.emoji(`🕹️`, .42)
        }
        path(e, t) {
            let n = this.fromX,
                r = this.mid;
            if (e < g.UP) {
                let r = e / g.UP;
                return t.set(n, _ * r * r, v)
            }
            if (e < g.WILD) {
                let i = (e - g.UP) / (g.WILD - g.UP),
                    a = i * Math.PI * 2;
                t.set(r + 4.8 * Math.sin(a * 1.5), 5.2 + 2.4 * Math.cos(a * 2), -1.5 + 3.2 * Math.sin(a));
                let o = (1 - l(i / .12)) ** 2;
                return t.x += (n - r) * o, t.z += .75 * o, t
            }
            let i = l((e - g.WILD) / (g.BOOM - g.WILD));
            return t.set(r, _ + 1.6 * i, -1.5)
        }
        clingPose(e) {
            let t = Math.sin(e * 30) * .06;
            return c(u(e, this.d.target.char.id), {
                rootY: 0,
                spineF: .25 + t,
                headF: -.7,
                headT: t * 3,
                lShF: 1.5,
                lShO: -.25,
                lShT: 0,
                lEl: 1.3,
                lHand: 0,
                rShF: 1.5,
                rShO: -.25,
                rShT: 0,
                rEl: 1.3,
                rHand: 0,
                lThF: .9 + t,
                lKn: 1.5,
                rThF: .7 - t,
                rKn: 1.4
            })
        }
        rest() {
            return this.fromX - this.f * .2
        }
        onLand() {
            let e = this.d,
                t = this.v1.set(e.target.x, .05, .1);
            e.audio.thud(), e.fx.dust(t, 1.5);
            for (let e = 0; e < 2; e++) this.burst(t, e ? 2763306 : 16742938, 12, 2.2, .22, .9, -1.5)
        }
        show(e) {
            let t = this.d,
                n = t.caster,
                r = t.target,
                i = this.f,
                a = e - h.HIT,
                o = this.landed,
                s = this.struck ? this.fromX : r.x,
                c = this.mid;
            this.cue(.25) && t.audio.sfx(`klaxon`, .8), this.cue(.45) && t.speech(`caster`, `One more test.`), this.cue(h.PRESS) && (t.audio.sfx(`button_clunk`, 1), t.cam.shake(.12, .15)), this.cue(h.RISE) && (t.audio.sfx(`rumble`, 1), t.audio.sfx(`metal_creak`, .7)), this.cue(h.RISE + .5) && t.speech(`target`, `A test of WHAT?!`), this.cue(h.HIT - .45) && t.audio.hush(.4, .2), t.casterRig.handWorld(`r`, this.hand);
            let u = this.remote;
            u.visible = e > .3 && e < h.HIT + .6, u.visible && (u.position.copy(this.hand), u.position.y += .18, u.position.z += .2, this.face(u, Math.sin(e * 3) * .1)), this.casterPose = e < h.HIT + .6 ? this.holdUpPose(e, f(this.span(.2, .5))) : e > h.HIT + g.BOOM ? this.armsUpPose(e, f(this.span(h.HIT + g.BOOM, h.HIT + g.BOOM + .3)) * (1 - this.span(h.END - .4, h.END)), .6) : this.pointPose(e, 1);
            let d = this.rocket,
                p = o && a >= g.BOOM;
            d.visible = e >= h.RISE && !p && !(this.struck && !o && a > .9);
            let m = this.span(h.HIT - .55, h.HIT);
            if (d.visible) {
                if (o) this.path(a, this.pos), this.path(a + .03, this.next), this.dir.subVectors(this.next, this.pos), this.dir.lengthSq() < 1e-8 && this.dir.set(0, 1, 0), this.dir.normalize(), d.position.copy(this.pos), d.quaternion.setFromUnitVectors(y, this.dir);
                else {
                    let e = this.struck ? (a / .9) ** 2 * 14 : 0;
                    d.position.set(s, -3.5 * (1 - f(this.span(h.RISE, h.RISE + .7))) + e, v), d.quaternion.identity(), this.pos.copy(d.position), this.dir.set(0, 1, 0)
                }
                let n = this.struck ? 1 : m;
                if (this.flame.visible = n > 0, this.flame.scale.set(.7 + n * .5 + Math.sin(e * 70) * .12, n * (.8 + Math.sin(e * 53) * .2), .7 + n * .5), n > 0) {
                    let e = this.v1.copy(this.pos).addScaledVector(this.dir, -.9);
                    t.fx.particles.emit(e, {
                        count: 2,
                        speed: 1.4,
                        color: 16756784,
                        life: .3,
                        size: .3,
                        gravity: 0,
                        drag: 1
                    }), t.fx.particles.emit(e, {
                        count: 1,
                        speed: .8,
                        color: this.struck ? 14211288 : 9079434,
                        life: 1.1,
                        size: .42,
                        gravity: -.6,
                        drag: 1.4
                    }), this.struck || t.fx.dust(this.v1.set(s + (Math.random() - .5) * 1.6, .05, -.35), .6)
                }
                e < h.RISE + .7 && t.fx.dust(this.v1.set(s + (Math.random() - .5), .05, v), .8)
            }
            if (!this.struck && e > h.RISE && (this.targetPose = this.coverPose(e, f(this.span(h.RISE, h.RISE + .4))), m > 0 && t.cam.shake(.1 * m, .1)), this.counts.forEach((e, n) => {
                    let r = h.COUNT + n * .36;
                    this.cue(r) && t.audio.sfx(`beep`, .9, 1 + n * .12), this.slamWord(e, r, r + .34, s, 3.6, .6)
                }), o && this.cue(h.HIT + g.UP + .25) && (t.audio.sfx(`error_beep`, .9), t.popup(`GUIDANCE: ERROR`, this.v1.copy(this.pos), `#ff5a5a`), t.speech(`caster`, `It is meant to do that.`)), o && this.cue(h.HIT + 1.2) && t.audio.sfx(`whoosh`, 1, .6), o && this.cue(h.HIT + 2.1) && t.audio.sfx(`whoosh`, 1, .8), o && this.cue(h.HIT + g.WILD) && t.audio.hush(.25, .15), o && this.cue(h.HIT + g.BOOM)) {
                let e = this.v1.set(c, 9.5, -1.5);
                t.audio.sfx(`big_blast`, 1), t.audio.boom(), t.audio.sfx(`thunder`, .7, 1.2), t.flash(`rgba(255,245,220,0.95)`, 260), t.cam.shake(.9, .7), t.cam.punch(.14, 0);
                for (let n = 0; n < 4; n++) t.fx.shockwave(e, [16777215, 16734780, 4587370, 16765471][n], .5 + n * .15, 2.2 + n * 1.3, !0);
                for (let [t, n] of [
                        [16777215, 16],
                        [16727082, 12],
                        [4587370, 10],
                        [16765471, 13],
                        [7330047, 9]
                    ]) this.burst(e, t, 70, n, .18, 1.1, 3);
                this.burst(e, 3815994, 40, 4, .5, 1.8, -.8), t.arena.cheer(2)
            }
            if (o && a > g.BOOM && a < g.BOOM + 1.2 && Math.random() < .5) {
                let e = this.v1.set(c + (Math.random() - .5) * 7, 8.1 + Math.random() * 3, -1.5 - Math.random() * 2);
                this.burst(e, [16765471, 16727082, 4587370][Math.floor(Math.random() * 3)], 14, 5, .12, .6, 2)
            }
            if (o && a > g.BOOM && a < g.OFF) {
                let e = this.v1.set(r.x, r.y + .4, .1);
                t.fx.particles.emit(e, {
                    count: 1,
                    speed: .8,
                    color: 2763306,
                    life: .7,
                    size: .36,
                    gravity: -1.6,
                    drag: 1
                })
            }
            if (this.slamWord(this.ok, o ? h.HIT + g.BOOM + .35 : 99, h.END - .1, c, 4.6, .8, -.04 * i), e < h.RISE) this.shot(n.x + i * 1.5, 1.45, 3.6, n.x + i * .1, 1.5, 0, 40, e < .2 ? 12 : 3);
            else if (!this.struck) {
                let e = this.span(h.RISE, h.HIT);
                this.shot(s - i * (1.9 - .5 * e), .75, 5.2 - .8 * e, s, 1.7 + .5 * e, v, 46, 4, h.RISE)
            } else if (!o) this.shot(c, 1.8, 7.4, c, 1.9, 0, 46, 4);
            else if (a < g.BOOM) {
                let e = Math.sin(l((a - 1) / .7) * Math.PI);
                this.shot(c, 2.6 + e * 1.2, 12.5 - e * 3.5, c + (this.pos.x - c) * (.55 + .35 * e), 1.5 + this.pos.y * (.7 + .2 * e), 0, 58 - e * 8, 5, h.HIT)
            } else a < g.BOOM + .5 ? this.shot(c, 2, 12.5, c, 6.6, -1, 60, 6) : this.shot(c, 1.9, 8.6, c, 2.4 - .6 * this.span(h.HIT + g.DOWN, h.HIT + g.OFF), 0, 50, 3)
        }
        finish(e, t, n) {
            let r = this.f;
            if (e < g.BOOM) {
                let e = Math.atan2(-this.dir.x, this.dir.y);
                this.place(this.pos.x + this.dir.x * .35, this.pos.y + this.dir.y * .35, this.pos.z + .42, 0, e), this.targetPose = this.clingPose(n);
                return
            }
            let i = this.rest();
            if (e < g.DOWN) {
                let t = (e - g.BOOM) / (g.DOWN - g.BOOM);
                this.place(this.mid + (i - this.mid) * t, .1 + 9.2 * (1 - t * t), -1.5 * (1 - t), 0, r * e * 11), this.targetPose = this.tumblePose(n);
                return
            }
            let a = l((e - g.DOWN) / (g.OFF - g.DOWN));
            if (this.place(i, 0, .05, 0, 0), this.targetPose = d(this.ballPose(n), this.lyingPose(n, 1 - a), f(a)), this.cue(h.HIT + g.DOWN)) {
                let e = this.v1.set(i, .05, .1);
                this.d.audio.sfx(`crate_crash`, .9), this.d.fx.shockwave(e, 16756832, .45, 1.6), this.d.fx.dust(e, 2.5), this.d.cam.shake(.5, .35)
            }
        }
        onHit(e) {
            let t = this.d,
                n = this.v1.set(this.fromX, .3, v);
            t.audio.sfx(`rocket_launch`, 1), t.audio.boom(), t.fx.shockwave(n, 16756832, .5, 2.4), this.burst(n, 16756784, 60, 9, .22, .6, 2), this.burst(n, 14211288, 40, 5, .4, 1.2, -.5), t.fx.dust(n, 3), t.flash(`rgba(255,210,150,0.75)`, 180), t.cam.shake(.7, .6), e && t.cam.punch(.1, 0)
        }
    };
export {
    x as KimRocketSuper
};