import {
    G as e,
    N as t,
    W as n,
    _t as r,
    b as i,
    dt as a,
    m as o,
    w as s
} from "./three-JO4bes34.js";
import {
    r as c
} from "./types-BcWGTVRW.js";
import {
    c as l,
    p as u,
    u as d
} from "./main-CCWTWGpF.js";
import {
    a as f,
    i as p,
    n as m,
    s as h
} from "./kit-B7mGv6-u.js";
var g = {
        ALARM: .3,
        LASER: .9,
        VAULT: 1.7,
        THROW: 2.75,
        HIT: 3.2,
        END: 8.4
    },
    _ = {
        IN: .4,
        SHUT: .62,
        C1: 1.3,
        C2: 1.8,
        C3: 2.3,
        POP: 2.95,
        OFF: 3.7
    },
    v = [_.C1, _.C2, _.C3],
    y = [1, .78, .56, .36],
    b = -1.55,
    x = .82,
    S = 1.25,
    C = 14,
    w = {
        skyTop: 524804,
        skyMid: 3802636,
        skyBottom: 10097696,
        fog: 2754058,
        sunColor: 16734810,
        hemiSky: 9054770,
        hemiGround: 1311750,
        sun: .6,
        hemi: .8,
        exposure: .96
    },
    T = class extends m {
        constructor(l) {
            super(l, {
                hitAt: g.HIT,
                end: g.END,
                look: w,
                finishFor: _.OFF,
                slowFor: .12,
                slows: [
                    [g.HIT + _.C3, g.HIT + _.C3 + .14, .22],
                    [g.HIT + _.POP, g.HIT + _.POP + .12, .25]
                ]
            }), c(this, `vault`, new t), c(this, `door`, new t), c(this, `wheel`, new t), c(this, `clocks`, []), c(this, `lasers`, []), c(this, `coins`, []), c(this, `inWord`, void 0), c(this, `outWord`, void 0), c(this, `locked`, !1);
            let u = h(5857643, .14, .35);
            u.metalness = .6;
            let d = h(9279395, .18, .3);
            d.metalness = .6;
            let p = h(14723618, .4, .3),
                m = this.vault,
                v = new n(new o(2.5, 2.5, 1.6), u);
            v.position.y = 1.25;
            let y = new n(new r(.98, .09, 10, 36), d);
            y.position.set(0, S, .7999999999999999);
            let b = new n(new i(.95, 36), new e({
                color: 328966
            }));
            b.position.set(0, S, .8049999999999999), m.add(v, y, b);
            for (let [e, t] of [
                    [-1.1, .15],
                    [1.1, .15],
                    [-1.1, 2.35],
                    [1.1, 2.35]
                ]) {
                let r = new n(new a(.08, 8, 6), d);
                r.position.set(e, t, .7999999999999999), m.add(r)
            } [`00:03`, `00:02`, `00:01`, `00:00`].forEach(e => {
                let t = this.card(256, 96, .24, t => {
                    t.fillStyle = `#120204`, t.fillRect(0, 0, 256, 96), t.fillStyle = `#ff2a3a`, f(t, e, 128, 52, 230, 76, `"Courier New", monospace`)
                });
                m.add(t), t.position.set(0, 2.36, x), this.clocks.push(t)
            }), this.add(m);
            let T = this.door,
                E = new n(new s(.93, .93, .18, 36), d);
            E.rotation.x = Math.PI / 2;
            let D = new n(new r(.7, .05, 8, 32), u);
            D.position.z = .1;
            let O = this.wheel;
            O.add(new n(new r(.36, .05, 8, 24), p));
            for (let e = 0; e < 3; e++) {
                let t = new n(new o(.72, .06, .05), p);
                t.rotation.z = e / 3 * Math.PI, O.add(t)
            }
            O.position.z = .14, T.add(E, D, O), this.add(T);
            for (let t = 0; t < 6; t++) this.lasers.push(this.add(new n(new o(.035, 7, .035), new e({
                color: 16720948,
                transparent: !0,
                opacity: .9,
                blending: 2,
                depthWrite: !1,
                toneMapped: !1
            }))));
            let k = new s(.16, .16, .04, 14);
            for (let e = 0; e < C; e++) this.coins.push(this.add(new n(k, p)));
            this.inWord = this.word(`DEPOSITED.`, `#ffd21f`, .7, `#2a1400`), this.outWord = this.word(`ACCOUNT CLOSED`, `#ff3a4a`, .72, `#1a0206`)
        }
        crushed(e) {
            let t = y[0];
            return v.forEach((n, r) => {
                e >= n && (t = y[r] + (y[r + 1] - y[r]) * p((e - n) / .14))
            }), t
        }
        rest() {
            return this.fromX + this.f * .2
        }
        onLand() {
            this.d.fx.dust(this.v1.set(this.d.target.x, .05, .1), 1)
        }
        show(e, t) {
            let n = this.d,
                r = n.caster,
                i = n.target,
                a = this.f,
                o = e - g.HIT,
                s = this.landed,
                c = this.struck ? this.fromX : i.x,
                u = (r.x + c) / 2;
            this.cue(g.ALARM) && n.audio.sfx(`klaxon`, .9), this.cue(.5) && n.speech(`caster`, `Nobody leaves my vault.`), this.cue(g.LASER) && n.audio.sfx(`eye_zing`, .9), this.cue(g.LASER + .45) && n.speech(`target`, `I only wanted a look!`), this.cue(g.VAULT) && (n.audio.sfx(`rumble`, .9), n.audio.sfx(`metal_creak`, .9)), this.cue(g.THROW - .35) && n.audio.hush(.35, .25), this.cue(g.THROW) && n.audio.sfx(`whoosh`, 1, .7), e < g.HIT && Math.sin(e * 9) > .92 && n.flash(`rgba(255,30,40,0.12)`, 90);
            let f = d(this.span(g.LASER, g.VAULT + .5));
            this.lasers.forEach((t, n) => {
                let r = n < 3 ? -1 : 1,
                    i = n % 3;
                t.visible = e >= g.LASER + i * .08 && !this.struck, t.visible && (t.position.set(c + r * (2.6 - (2.05 - i * .14) * f + i * .1), 3, .3 - i * .3), t.rotation.z = r * (.5 - .42 * f) * (i === 1 ? -.6 : 1), t.material.opacity = .65 + Math.sin(e * 60 + n) * .25)
            }), !this.struck && e >= g.LASER && (this.targetPose = this.flinchPose(e, f), Math.random() < .3 && this.burst(this.v1.set(c + (Math.random() - .5) * 1.2, .05, .2), 16728144, 4, 1.5, .08, .3, 2));
            let m = this.vault,
                h = d(this.span(g.VAULT, g.VAULT + .75)),
                x = s && o >= _.POP;
            m.visible = e >= g.VAULT && !x && !(this.struck && !s && o > .9);
            let C = s ? this.crushed(o) : 1;
            if (m.visible) {
                let t = s && o > _.SHUT ? Math.sin(e * 47) * .012 * (1.3 - C) * 4 : 0,
                    r = this.struck && !s ? l(o / .9) ** 2 * 2.8 : 0;
                m.position.set(c + t, -2.6 * (1 - h) - r, b), m.rotation.z = t * 2, m.scale.set(C, C, 1), e < g.VAULT + .75 && n.fx.dust(this.v1.set(c + (Math.random() - .5) * 2.6, .05, -.65), .8)
            }
            this.clocks.forEach((e, t) => {
                e.visible = s && o >= _.SHUT && (t === 0 ? o < _.C1 : o >= v[t - 1] && (t === 3 || o < v[t]))
            });
            let w = this.door,
                T = this.span(g.VAULT + .35, g.VAULT + .7),
                E = this.span(g.THROW, g.HIT);
            if (!this.locked) {
                if (w.visible = T > 0 && !(this.struck && !s && o > .5), !this.struck) {
                    let e = r.x + a * .2 + (c - a * .3 - r.x - a * .2) * E;
                    w.position.set(e, 2.55 - 3 * (1 - p(T)) + -1.2999999999999998 * E + Math.sin(E * Math.PI) * .4, .15), w.rotation.set(E > 0 ? 0 : -1.2, E * Math.PI * 6 * a, 0)
                } else if (s) {
                    let e = d(l(o / _.IN));
                    w.position.set(c, S, .15 + -.8200000000000002 * e), w.rotation.set(0, 0, 0)
                } else w.position.set(c - a * o * 9, S + o * 6, .15 + o * 3), w.rotation.set(o * 9, o * 14, 0);
                s && o >= _.SHUT && (this.locked = !0, m.add(w), w.position.set(0, S, .8799999999999999))
            }
            if (s && o >= _.SHUT && o < _.SHUT + .5 && (this.wheel.rotation.z -= t * 13), this.casterPose = e < g.THROW ? this.armsUpPose(e, d(T), .25) : this.pointPose(e, d(E) * (s && o > _.POP + 1.2 ? 1 - this.span(g.END - .5, g.END) : 1)), s && this.cue(g.HIT + _.SHUT) && (n.audio.sfx(`button_clunk`, 1), n.audio.sfx(`chain_clank`, .9), n.cam.shake(.3, .2), this.burst(this.v1.set(c, S, -.6300000000000001), 16769162, 20, 4, .1, .4, 3)), s && this.cue(g.HIT + _.SHUT + .3) && n.speech(`target`, `Hello? HELLO?!`), v.forEach((e, t) => {
                    if (s && this.cue(g.HIT + e - .22) && n.audio.sfx(`tick`, 1, 1 + t * .1), !s || !this.cue(g.HIT + e)) return;
                    let r = this.v1.set(c, 1.25 * y[t], -.7300000000000001);
                    n.audio.sfx(`metal_crunch`, 1, 1 - t * .1), n.audio.thud(), n.fx.shockwave(r, 16756832, .4, 1.8 + t * .5, !0);
                    for (let e of [-1, 1]) this.burst(this.v2.set(c + e * 1.25 * y[t], 1.2 * y[t], -.7300000000000001), 16765562, 26, 6, .1, .45, 5);
                    n.cam.shake(.45 + t * .2, .3), n.cam.punch(.06 + t * .03, 0), t === 2 && n.audio.hush(.5, .2)
                }), s && this.cue(g.HIT + _.POP)) {
                let e = this.v1.set(c, .6, -1.15);
                n.audio.sfx(`big_blast`, .85), n.audio.sfx(`coins`, 1), n.audio.sfx(`kaching`, .9), n.audio.boom(), n.fx.shockwave(e, 16765471, .5, 3, !0), this.burst(e, 16765471, 130, 10, .14, 1.2, 9), this.burst(e, 16773808, 60, 6, .1, .9, 6), this.burst(e, 6976124, 30, 7, .22, .8, 8), n.flash(`rgba(255,225,130,0.85)`, 200), n.cam.shake(.9, .6), n.arena.cheer(2)
            }
            this.coins.forEach((e, t) => {
                let n = o - _.POP;
                if (e.visible = s && n >= 0 && n < 1.5, !e.visible) return;
                let r = t * 2.399963,
                    i = 2.5 + t * .618034 % 1 * 3.5,
                    a = .6 + (6 + t * .381966 % 1 * 5) * n - 7 * n * n;
                e.position.set(c + Math.cos(r) * i * n, Math.max(.03, a), -.9500000000000001 + (Math.sin(r) * .5 + .6) * i * .5 * n), a > .03 ? e.rotation.set(n * 14 + t, n * 9, t) : e.rotation.set(0, t, 0)
            }), this.slamWord(this.inWord, s ? g.HIT + _.SHUT + .12 : 99, g.HIT + _.C1 - .1, c, 3.7, .4, .04 * a), this.slamWord(this.outWord, s ? g.HIT + _.POP + .3 : 99, g.END - .1, c, 3.6, .8, -.04 * a), e < g.LASER ? this.shot(r.x + a * 1.5, 1.2, 3.9, r.x + a * .1, 1.6, 0, 42, e < .2 ? 12 : 3) : e < g.VAULT ? this.shot(c - a * .9, 1.5, 5.4, c, 1.35, 0, 44, 4, g.LASER) : e < g.THROW - .3 ? this.shot(c - a * 1.6, 1, 6.6, c - a * .3, 1.6, -.6, 48, 3) : this.struck ? s ? o < _.POP ? this.shot(c + a * .25, 1.35, 5.9 - 1.3 * this.span(g.HIT + _.SHUT, g.HIT + _.C3), c, 1.25 - .45 * this.span(g.HIT + _.C1, g.HIT + _.C3 + .2), b, 46, 5, g.HIT) : this.shot(c - a * .8, 1.6, 7.4, c - a * .3, 1.2, 0, 50, 4) : this.shot(u, 1.8, 7.6, u, 1.7, 0, 46, 4) : this.shot(u, 1.6, 7.6, u, 1.6, 0, 50, 5, g.THROW - .3)
        }
        finish(e, t, n) {
            let r = this.fromX;
            if (e < _.SHUT) {
                let t = d(l(e / _.IN));
                this.place(r, .35 * t, -.1 + -.93 * t, this.frontYaw, 0), this.size(1 - .25 * t), this.targetPose = this.flatPose(n);
                return
            }
            if (e < _.POP) {
                this.place(r, .2, b, 0, 0), this.size(.001), this.targetPose = this.ballPose(n);
                return
            }
            let i = l((e - _.POP) / (_.OFF - _.POP)),
                a = l((e - _.POP - .25) / .4),
                o = y[3] + (1 - y[3]) * p(a);
            this.place(r + (this.rest() - r) * i, Math.sin(Math.min(1, i * 1.6) * Math.PI) * 1.1, -1.05 + 1.1 * d(i), 0, 0), this.size(o, y[3] + (1 - y[3]) * p(l(a * 1.4)), o), this.targetPose = u(this.ballPose(n), this.lyingPose(n, 1 - i), d(l(i * 1.5)))
        }
        onHit(e) {
            let t = this.d,
                n = this.v1.set(this.fromX, S, .2);
            t.audio.sfx(`frame_slam`, 1), t.audio.sfx(`crown_clang`, .8, .7), t.audio.boom(), t.fx.hitSpark(n, 1.5, !e, this.f), t.fx.shockwave(n, 16765562, .45, 2.2, !0), this.burst(n, 16769162, 70, 9, .12, .5, 4), t.flash(`rgba(255,235,200,0.8)`, 160), t.cam.shake(.7, .5), e && t.cam.punch(.12, 0)
        }
    };
export {
    T as GuardianSafeSuper
};