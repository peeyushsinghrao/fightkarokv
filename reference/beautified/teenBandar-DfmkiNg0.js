import {
    xt as e
} from "./three-JO4bes34.js";
import {
    r as t
} from "./types-BcWGTVRW.js";
import {
    c as n,
    l as r,
    p as i,
    u as a
} from "./main-CCWTWGpF.js";
import {
    i as o,
    n as s
} from "./kit-B7mGv6-u.js";
var c = {
        FIRST: .6,
        GAP: .6,
        GRAB: 2.55,
        HIT: 2.9,
        END: 6.8
    },
    l = {
        LEG: .5,
        LOOSE: 2.42,
        OFF: 3
    },
    u = [`🙈`, `🙉`, `🙊`],
    d = [`BURA MAT DEKHO`, `BURA MAT SUNO`, `BURA MAT BOLO`],
    f = [`EK!`, `DO!`, `TEEN!`, `CHAAR!`],
    p = [`#ffe066`, `#9fe0ff`, `#ffb3c7`],
    m = [16769126, 10477823, 16757703],
    h = .35,
    g = [2, 0, 1, 2],
    _ = {
        skyTop: 2055994,
        skyMid: 7323507,
        skyBottom: 16774084,
        fog: 11065504,
        sunColor: 16776160,
        hemiSky: 15138784,
        hemiGround: 3820064,
        sun: 1.15,
        hemi: 1,
        exposure: 1.02
    },
    v = class extends s {
        constructor(n) {
            super(n, {
                hitAt: c.HIT,
                end: c.END,
                look: _,
                finishFor: l.OFF,
                slowFor: .1,
                slows: [
                    [c.HIT + .42, c.HIT + .56, .3],
                    [c.HIT + l.LOOSE - .04, c.HIT + l.LOOSE + .1, .3]
                ]
            }), t(this, `monkeys`, []), t(this, `words`, []), t(this, `last`, void 0), t(this, `head`, new e), t(this, `from`, new e), t(this, `seat`, new e), t(this, `a`, new e), t(this, `b`, new e), t(this, `at`, new e);
            for (let e = 0; e < 3; e++) this.monkeys.push(this.emoji(u[e], .85)), this.words.push(this.word(d[e], p[e], .62, `#1f3a1a`));
            this.last = this.word(`BURA MAT LADO!`, `#ffffff`, .9, `#1f5f3a`)
        }
        seatOf(e, t) {
            return t.copy(this.head).add(this.v1.set(e === 0 ? -.42 : e === 1 ? .42 : 0, e === 2 ? .52 : .12, .35))
        }
        get cx() {
            return Math.max(-3.4, Math.min(3.4, this.fromX))
        }
        post(e, t) {
            return t.set(this.cx + (e === 0 ? -2.4 : e === 1 ? 2.4 : 0), e === 2 ? 4 : 1.3, .2)
        }
        flight(e, t) {
            let i = Math.min(3, Math.floor(e / l.LEG));
            if (e < l.LEG * 4) {
                let n = e / l.LEG - i;
                i === 0 ? this.a.set(this.fromX, .9, .2) : this.post(g[i - 1], this.a), this.post(g[i], this.b), t.lerpVectors(this.a, this.b, r(n)), t.y += Math.sin(n * Math.PI) * (i === 2 ? -.5 : .7);
                return
            }
            if (this.post(2, this.a), e < l.LOOSE) {
                let n = (e - l.LEG * 4) / (l.LOOSE - l.LEG * 4),
                    r = Math.PI / 2 - this.f * n * n * Math.PI * 4;
                t.set(this.a.x + Math.cos(r) * .9 * Math.min(1, n * 4), this.a.y - .2 + Math.sin(r) * .9 * Math.min(1, n * 4), .2);
                return
            }
            let a = n((e - l.LOOSE) / (l.OFF - .06 - l.LOOSE));
            this.a.y += .7, t.lerpVectors(this.a, this.b.set(this.rest(), .5, .05), a), t.y += Math.sin(a * Math.PI) * .9 - (this.a.y - .5) * (a * a - a)
        }
        rest() {
            return Math.max(-5.6, Math.min(5.6, this.acrossX(2.3)))
        }
        show(e) {
            let t = this.d,
                r = t.caster,
                i = t.target,
                s = this.f,
                u = e - c.HIT,
                d = this.landed,
                _ = this.struck ? this.fromX : i.x;
            this.struck || t.targetRig.headWorld(this.head), this.cue(.3) && t.speech(`caster`, `बेटा! मैं अहिंसा में विश्वास रखता हूँ… ये तीनों नहीं रखते।`), this.cue(2.1) && t.speech(`target`, `Koi inko kela de do!`), this.cue(c.GRAB) && (t.audio.sfx(`monkey`, .9), t.audio.hush(c.HIT - c.GRAB, .2));
            let v = n((e - c.FIRST) / c.GAP % 1 / .3);
            if (this.casterPose = e < c.GRAB ? this.pointPose(e, e < c.FIRST ? a(this.span(.3, .55)) : .6 + .4 * Math.sin(v * Math.PI)) : !d || u < l.LOOSE ? this.armsUpPose(e, a(this.span(c.GRAB, c.GRAB + .25)), .4 + .3 * Math.sin(Math.max(0, u) * Math.PI * 2)) : u < l.OFF ? this.coverPose(e, 1) : this.pointPose(e, .5 * (1 - this.span(c.END - .5, c.END))), this.struck || (this.targetPose = e < c.GRAB ? this.flinchPose(e * .7, this.span(c.FIRST + h, c.FIRST + h + .2)) : this.coverPose(e, a(this.span(c.GRAB, c.GRAB + .25)))), d && u < l.OFF) {
                this.flight(u, this.at);
                let e = Math.min(3, Math.floor(u / l.LEG)),
                    n = u < l.LEG * 4 ? m[g[e]] : 16777215;
                t.fx.particles.emit(this.at, {
                    count: 2,
                    speed: .6,
                    color: n,
                    life: .45,
                    size: .22,
                    gravity: 0,
                    drag: 1
                });
                for (let e = 0; e < 4; e++) this.cue(c.HIT + l.LEG * (e + 1)) && (this.post(g[e], this.seat), t.audio.sfx(`boing`, 1, 1 + e * .12), t.audio.sfx(`monkey`, .7, 1 + e * .1), t.audio.sfx(`pop`, .7, 1 + e * .15), t.fx.shockwave(this.seat, m[g[e]], .35, 1, !0), this.burst(this.seat, m[g[e]], 22, 5, .15, .5, 1), t.popup(f[e], this.v1.copy(this.seat).setY(this.seat.y + .9), p[g[e]]), t.cam.shake(.2, .15), t.arena.cheer(.8 + e * .2));
                if (this.cue(c.HIT + l.LEG * 4 + .05) && t.audio.sfx(`whoosh`, .9, 1.4), this.cue(c.HIT + l.LEG * 4 + .22) && t.audio.sfx(`whoosh`, 1, 1.8), this.cue(c.HIT + l.LOOSE)) {
                    this.post(2, this.seat), t.audio.sfx(`slap`, 1), t.audio.sfx(`monkey`, 1, 1.2), t.audio.whoosh();
                    for (let e = 0; e < 3; e++) t.fx.shockwave(this.seat, m[e], .4 + e * .12, .9 + e * .5, !0);
                    this.burst(this.seat, 16777215, 40, 8, .16, .5, 1), t.flash(`rgba(255,250,200,0.5)`, 120), t.cam.shake(.4, .3)
                }
            }
            for (let i = 0; i < 3; i++) {
                let f = this.monkeys[i],
                    p = c.FIRST + i * c.GAP;
                if (f.visible = e >= p && e < c.END - .25, this.cue(p) && (t.audio.sfx(`pop`, .8, 1 + i * .12), t.audio.sfx(`monkey`, .7, 1 + i * .1)), this.cue(p + h) && (t.audio.slap(), this.burst(this.seatOf(i, this.seat), 16777215, 10, 3, .1, .3, 1), t.cam.shake(.08, .12)), this.cue(c.END - .25) && (t.audio.sfx(`pop`, .5, 1.4 + i * .1), this.burst(f.position, 16777215, 12, 3, .16, .4, 0)), this.slamWord(this.words[i], p + h, Math.min(p + h + .8, c.GRAB + .1), _ - s * .9 + (i - 1) * .3, 3 + i * .12, .9, (i - 1) * .07), !f.visible) continue;
                this.seatOf(i, this.seat);
                let m = 0;
                if (e < p + h) {
                    let t = (e - p) / h;
                    this.from.set(r.x + s * .7, .5, .6), f.position.lerpVectors(this.from, this.seat, t), f.position.y += Math.sin(t * Math.PI) * 1.6, m = -s * t * Math.PI * 2, f.scale.setScalar(o(t * 2))
                } else if (!this.struck) {
                    let t = this.span(c.GRAB, c.HIT - .08);
                    f.position.copy(this.seat), f.position.x += (i === 0 ? -1 : +(i === 1)) * .5 * t * (1 - this.span(c.HIT - .08, c.HIT)), f.position.y += Math.abs(Math.sin((e - p) * 9)) * .07 + (i === 2 ? .5 * t * (1 - this.span(c.HIT - .08, c.HIT)) : 0), m = Math.sin(e * 7 + i * 2) * .12, f.scale.setScalar(1 + Math.max(0, .3 - (e - p - h) * 2) + .25 * t)
                } else if (!d) f.position.set(this.seat.x + (i - 1) * u * 3 - s * u * 2, this.seat.y + u * 3 - 6 * u * u, .35), m = u * 10 * (i - 1.5), f.scale.setScalar(Math.max(.01, 1 - u));
                else {
                    this.post(i, this.b);
                    let e = a(n(u / .3));
                    f.position.lerpVectors(this.seat, this.b, e), f.position.y += Math.sin(e * Math.PI) * 1.2 + Math.abs(Math.sin(u * 9 + i * 2)) * .18, f.position.z = .6;
                    let t = 0;
                    for (let e = 0; e < 4; e++) g[e] === i && (t = Math.max(t, 1 - Math.abs(u - l.LEG * (e + 1)) / .14));
                    i === 2 && u > l.LEG * 4 && u < l.LOOSE && (t = 1), m = Math.sin(u * 6 + i * 2) * .2 + (i === 2 && u > l.LEG * 4 && u < l.LOOSE ? -s * u * 14 : 0), f.scale.setScalar(1.25 + .5 * Math.max(0, t))
                }
                this.face(f, m)
            }
            this.slamWord(this.last, d ? c.HIT + l.OFF + .05 : c.HIT + .1, d ? c.END - .1 : c.HIT + 1.2, d ? this.cx : _ - s * .2, 3.1, .9, .05 * s);
            let y = (r.x + i.x) / 2;
            e < c.FIRST ? this.shot(r.x + s * 1.5, 1.5, 3.8, r.x + s * .2, 1.5, 0, 42, e < .2 ? 12 : 4) : e < c.GRAB ? this.shot(_ - s * 1.5, 1.7, 4.6, _ - s * .3, 1.9, 0, 46, 4, c.FIRST) : d ? u < l.LOOSE ? this.shot(this.cx, 2, 8.6 - .8 * this.span(c.HIT + l.LEG * 4, c.HIT + l.LOOSE), this.cx, 2.7, 0, 54, 5, c.GRAB) : u < l.OFF + .2 ? this.shot((this.cx + this.rest()) / 2, 1.8, 9, (this.cx + this.rest()) / 2, 2.2, 0, 54, 5) : this.shot(y, 1.8, 7.6, y, 1.4, 0, 46, 2.4) : this.shot(_ - s * .8, 1.4, 6, _, 1.9, 0, 50, 5, c.GRAB)
        }
        finish(e, t, r) {
            let a = this.f;
            this.flight(e, this.at);
            let o = n((e - (l.OFF - .2)) / .2),
                s = e > l.LOOSE;
            this.size(1), this.place(this.at.x, this.at.y - .5 * (1 - o), this.at.z, 0, s ? -a * (l.OFF - e) * 12 * (1 - o) : a * e * 13), this.targetPose = i(s ? this.tumblePose(r) : this.ballPose(r), this.lyingPose(r), o)
        }
        onHit(e) {
            let t = this.d,
                n = this.v1.copy(this.head);
            t.audio.sfx(`bonk`, 1), t.audio.slap(), t.audio.sfx(`monkey`, .9, 1.15), e && t.audio.sfx(`boing`, 1, .8), t.audio.boom();
            for (let e = 0; e < 3; e++) t.fx.shockwave(n, m[e], .4 + e * .15, .8 + e * .5, !0);
            this.burst(n, 16769126, 50, 8, .15, .6, 5), this.burst(n, 16777215, 40, 6, .2, .7, 2), t.flash(`rgba(255,250,200,0.7)`, 180), t.cam.shake(.6, .5), t.arena.cheer(1.4)
        }
    };
export {
    v as MbapuBandarSuper
};