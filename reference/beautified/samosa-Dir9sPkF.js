import {
    D as e,
    G as t,
    N as n,
    S as r,
    W as i,
    _t as a,
    b as o,
    dt as s,
    mt as c,
    q as l,
    w as u,
    x as d,
    xt as f
} from "./three-JO4bes34.js";
import {
    r as p
} from "./types-BcWGTVRW.js";
import {
    c as m,
    p as h,
    u as g
} from "./main-CCWTWGpF.js";
import {
    i as _,
    n as v,
    s as y
} from "./kit-B7mGv6-u.js";
var b = {
        DOUGH: 1.3,
        HIT: 2.3,
        END: 5.8
    },
    x = {
        OIL: .55,
        POP: 1.75,
        OFF: 2.7
    },
    S = new d(15983549),
    C = new d(14258223),
    w = {
        skyTop: 8006144,
        skyMid: 14711066,
        skyBottom: 16769162,
        fog: 15769664,
        sunColor: 16773312,
        hemiSky: 16769184,
        hemiGround: 4860424,
        sun: 1.2,
        hemi: 1,
        exposure: 1.02
    },
    T = class extends v {
        constructor(d) {
            super(d, {
                hitAt: b.HIT,
                end: b.END,
                look: w,
                finishFor: x.OFF,
                slowFor: .12,
                slows: [
                    [b.HIT + 1, b.HIT + 1.25, .3],
                    [b.HIT + 2.1, b.HIT + 2.25, .3]
                ]
            }), p(this, `samosa`, new n), p(this, `crust`, void 0), p(this, `kadhai`, new n), p(this, `dough`, void 0), p(this, `chunks`, []), p(this, `vel`, []), p(this, `splat`, void 0), p(this, `shout`, void 0), p(this, `hand`, new f), p(this, `at`, new f);
            let m = this.crust = new l({
                    color: S,
                    emissive: 8011008,
                    emissiveIntensity: .12,
                    roughness: .85,
                    flatShading: !0
                }),
                h = new i(new r(1.25, 1.7, 3, 3), m),
                g = h.geometry.attributes.position;
            for (let e = 0; e < g.count; e++) {
                let t = g.getY(e),
                    n = 1 + .16 * Math.sin((t + .85) / 1.7 * Math.PI);
                g.setX(e, g.getX(e) * n), g.setZ(e, g.getZ(e) * n * .8)
            }
            h.geometry.computeVertexNormals(), this.samosa.add(h);
            for (let e = 0; e < 9; e++) {
                let t = new i(new s(.15, 8, 6), m);
                t.position.set(-1 + e * .25, -.86, .5), this.samosa.add(t)
            }
            this.add(this.samosa);
            let _ = y(1841688, .08, .5);
            _.side = 2;
            let v = new i(new s(1.7, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), _);
            v.scale.y = .62;
            let C = new i(new a(1.7, .08, 8, 36), _);
            C.rotation.x = Math.PI / 2;
            let T = new i(new o(1.6, 32), new t({
                color: 12154894
            }));
            T.rotation.x = -Math.PI / 2, T.position.y = -.2, T.name = `oil`;
            let E = new n;
            E.position.y = 1.35, E.add(v, C, T);
            for (let e of [-1, 1]) {
                let t = new i(new a(.3, .06, 6, 16, Math.PI), _);
                t.position.set(e * 1.78, 0, 0), t.rotation.z = -e * Math.PI / 2, E.add(t)
            }
            let D = new i(new u(.75, .95, .3, 20), y(3815994, .1, .6));
            D.position.y = .15, this.kadhai.add(E, D), this.add(this.kadhai), this.dough = this.add(new i(new o(1.2, 3), new l({
                color: S,
                emissive: 8018464,
                emissiveIntensity: .35,
                roughness: .9,
                side: 2
            })));
            let O = y(15910987, .35, .8),
                k = y(6075697, .35, .7),
                A = y(14258223, .3, .8);
            for (let t = 0; t < 28; t++) {
                let n = t % 4,
                    r = n === 3 ? new i(new s(.09, 8, 6), k) : n === 2 ? new i(new c(.34), A) : new i(new e(.16 + t % 3 * .04), O);
                this.chunks.push(this.add(r));
                let a = t / 28 * Math.PI * 2 + t % 3;
                this.vel.push(new f(Math.cos(a) * (1.6 + t % 5 * .8), 5 + t % 4 * 1.5, Math.sin(a) * 1.2 + .6))
            }
            this.splat = this.add(new i(new o(1, 28), new t({
                color: 4168491,
                transparent: !0,
                opacity: .9,
                depthWrite: !1
            }))), this.splat.rotation.x = -Math.PI / 2, this.splat.renderOrder = 1, this.shout = this.word(`AALOO!!`, `#ffe066`, 1, `#7a2a00`)
        }
        get kx() {
            return Math.max(-5.2, Math.min(5.2, this.fromX + this.f * 2.6))
        }
        rest() {
            return Math.max(-5.6, Math.min(5.6, this.fromX - this.f * .5))
        }
        onLand() {
            let e = this.d,
                t = this.v1.set(e.target.x, .1, .15);
            e.audio.thud(), e.audio.sfx(`choco_splat`, 1), e.fx.dust(t, 1.5), this.burst(t, 4168491, 40, 5, .18, .7, 7), e.fx.shockwave(t, 9426538, .45, 1.4), e.cam.shake(.25, .25)
        }
        show(e) {
            let t = this.d,
                n = t.caster,
                r = t.target,
                i = this.f,
                a = e - b.HIT,
                o = this.landed,
                s = this.struck ? this.fromX : r.x,
                c = this.struck ? this.kx : Math.max(-5.2, Math.min(5.2, r.x + i * 2.6));
            this.cue(.25) && (t.audio.sfx(`sizzle`, .7), t.audio.sfx(`metal_creak`, .7, 1.2)), this.cue(.8) && t.speech(`caster`, `Jab tak rahega samose mein aaloo…`), this.cue(b.DOUGH) && t.audio.whoosh(), this.cue(b.DOUGH + .35) && t.speech(`target`, `Kam se kam chutney toh de do!`), this.cue(b.HIT - .3) && t.audio.hush(.4, .2);
            let l = this.span(b.DOUGH - .25, b.DOUGH + .1);
            this.casterPose = e < b.DOUGH - .25 ? this.armsUpPose(e, g(this.span(.2, .6)), .55) : e < b.HIT ? h(this.armsUpPose(e, 1, .55), this.pointPose(e, 1), l) : o && a < x.POP ? h(this.pointPose(e, 1), this.armsUpPose(e, 1, .3), Math.sin(m(a / x.OIL) * Math.PI)) : o ? this.armsUpPose(e, 1 - this.span(b.END - .5, b.END), .7) : this.pointPose(e, 1 - this.span(b.END - .5, b.END)), this.struck || (this.targetPose = e < b.DOUGH ? this.flinchPose(e * .6, this.span(.4, .8)) : this.coverPose(e, g(this.span(b.DOUGH, b.DOUGH + .3))));
            let u = this.kadhai;
            u.visible = e > .2, u.position.set(c, -3 * (1 - _(this.span(.2, .7))) - 3 * this.span(b.END - .35, b.END), -.1);
            let d = o && a >= x.OIL && a < x.POP;
            u.visible && e < b.END - .35 && Math.random() < (d ? 1 : .5) && (t.fx.particles.emit(this.v1.set(c + (Math.random() - .5) * 2.4, 1.2, (Math.random() - .5) * 1.2), {
                count: d ? 2 : 1,
                speed: d ? 1.4 : .7,
                color: 16766064,
                life: .3,
                size: .1,
                gravity: 3,
                drag: 1
            }), (!d || Math.random() < .25) && t.fx.particles.emit(this.v1.set(c + (Math.random() - .5) * 2.6, 1.75, -.6), {
                count: 1,
                speed: .5,
                color: 16774880,
                life: .8,
                size: d ? .2 : .32,
                gravity: -2.2,
                drag: 1.2
            }), t.fx.particles.emit(this.v1.set(c + (Math.random() - .5) * 1.4, .35, .3), {
                count: 1,
                speed: .8,
                color: Math.random() < .5 ? 16742938 : 5220607,
                life: .3,
                size: .2,
                gravity: -3,
                drag: 1
            }));
            let f = this.dough;
            if (f.visible = e >= b.DOUGH && !this.struck, f.visible) {
                let n = this.span(b.DOUGH, b.HIT);
                t.casterRig.handWorld(`r`, this.hand), f.position.set(this.hand.x + (s - this.hand.x) * n, this.hand.y + (1.2 - this.hand.y) * n + Math.sin(n * Math.PI) * 1.6, .3), f.rotation.set(-.35 + Math.sin(e * 9) * .25, 0, e * 11), f.scale.setScalar(.7 + .9 * n), Math.random() < .6 && t.fx.particles.emit(f.position, {
                    count: 1,
                    speed: .6,
                    color: 16777215,
                    life: .5,
                    size: .12,
                    gravity: 1,
                    drag: 1
                })
            }
            let p = this.samosa;
            if (p.visible = o && a < x.POP, p.visible) {
                if (a < x.OIL) {
                    let e = a / x.OIL,
                        t = m(a / .15),
                        n = m((a - .15) / (x.OIL - .15));
                    p.position.set(s + (c - s) * n, .95 + .55 * n + Math.sin(n * Math.PI) * 2.4, 0), p.rotation.set(0, e * 5, -i * n * Math.PI * 2), p.scale.setScalar(.85 * _(t)), this.crust.color.copy(S)
                } else {
                    let t = (a - x.OIL) / (x.POP - x.OIL);
                    p.position.set(c + Math.sin(e * 3) * .12, 1.5 + Math.sin(e * 7) * .06, 0), p.rotation.set(Math.sin(e * 5) * .08, e * 1.6, Math.sin(e * 4) * .1);
                    let n = .85 + .3 * t * t + (t > .75 ? Math.sin(e * 60) * .04 : 0);
                    p.scale.setScalar(n), this.crust.color.copy(S).lerp(C, m(t * 1.3))
                }
            }
            if (o && this.cue(b.HIT + x.OIL)) {
                let e = this.v1.set(c, 1.15, .2);
                t.audio.sfx(`plop`, 1, .8), t.audio.sfx(`sizzle`, 1, 1.15), this.burst(e, 15905308, 40, 6, .18, .6, 9), t.fx.shockwave(e, 16771496, .35, 1), t.cam.shake(.2, .2)
            }
            if (o && this.cue(b.HIT + 1) && t.audio.sfx(`sizzle`, .9, .8), o && this.cue(b.HIT + x.POP - .18) && t.audio.sfx(`bell_ding`, .9, 1.4), o && this.cue(b.HIT + x.POP)) {
                let e = this.v1.set(c, 1.65, .2);
                t.audio.sfx(`crunch`, 1), t.audio.sfx(`pop`, 1, .7), t.audio.boom();
                for (let n = 0; n < 3; n++) t.fx.shockwave(e, n === 1 ? 16777215 : 16761418, .4 + n * .15, .9 + n * .5, !0);
                this.burst(e, 15910987, 70, 9, .2, .9, 7), this.burst(e, 14258223, 40, 8, .18, .7, 6), this.burst(e, 15905308, 40, 7, .16, .6, 9), t.flash(`rgba(255,215,120,0.75)`, 200), t.cam.shake(.65, .5), t.arena.cheer(1.6), t.speech(`caster`, `…tab tak rahega Rail Raja!`)
            }
            let v = a - x.POP;
            for (let e = 0; e < this.chunks.length; e++) {
                let t = this.chunks[e];
                if (t.visible = o && v >= 0 && v < 1.5, !t.visible) continue;
                let n = this.vel[e],
                    r = 1.5499999999999998 + n.y * v - 7.5 * v * v;
                t.position.set(c + n.x * v, Math.max(.1, r), n.z * v * .6), t.rotation.set(v * (3 + e), v * (2 + e % 5), 0), t.scale.setScalar(1 - m((v - 1.2) / .3))
            }
            let y = this.splat;
            if (y.visible = o && a >= x.OFF, y.visible) {
                y.position.set(this.rest(), .03, .2);
                let t = g(m((a - x.OFF) / .3));
                y.scale.set(2 * t, 1.2 * t, 1), this.fade(y, .85 * Math.min(1, (b.END - e) / .4))
            }
            this.slamWord(this.shout, o ? b.HIT + x.POP + .05 : b.HIT + .1, o ? b.END - .2 : b.HIT + 1.2, o ? c - i * 1.4 : s, 3.4, .9, .06 * i);
            let w = (n.x + r.x) / 2;
            e < b.DOUGH - .2 ? this.shot(c - i * 3.2, 1.5, 6.6, c - i * 1, 1.5, 0, 48, e < .2 ? 12 : 3) : e < b.HIT || !o ? this.shot(w - i * .2, 1.6, 6.6, w + i * .6, 1.7, 0, 46, 4) : a < x.OIL ? this.shot(s - i * .6, 1.5, 6.4, (s + c) / 2, 1.9, 0, 50, 6, b.HIT) : a < x.POP ? this.shot(c - i * 1, 2.5, 4.9 - .9 * m((a - x.OIL) / 1.2), c, 1.4, 0, 46, 5, b.HIT + x.OIL) : a < x.OFF + .15 ? this.shot(c - i * 2.2, 1.1, 7.4, c - i * 1.5, 2.3, 0, 54, 6, b.HIT + x.POP) : this.shot(w, 1.8, 7.4, w, 1.3, 0, 42, 2.4)
        }
        finish(e, t, n) {
            let r = this.f,
                i = this.kx;
            if (e < x.POP) {
                this.place(e < x.OIL ? this.fromX : i, .6, 0), this.size(e < .12 ? 1 - e / .12 : .001), this.targetPose = this.ballPose(n);
                return
            }
            let a = m((e - x.POP) / (x.OFF - x.POP));
            this.size(Math.min(1, .3 + a * 4)), this.at.set(i + (this.rest() - i) * a, 1.5 * (1 - a) + Math.sin(a * Math.PI) * 3.6, .05);
            let o = m((a - .8) / .2);
            this.place(this.at.x, this.at.y, this.at.z, 0, r * (1 - a) ** 1.5 * 14), this.targetPose = h(this.tumblePose(n), this.lyingPose(n), o), this.d.fx.particles.emit(this.v1.set(this.at.x, this.at.y + .6, .1), {
                count: 1,
                speed: .6,
                color: 16774880,
                life: .6,
                size: .3,
                gravity: -1.5,
                drag: 1.2
            })
        }
        onHit(e) {
            let t = this.d,
                n = this.v1.set(t.target.x, 1.1, .3);
            t.audio.sfx(`wrapper_crinkle`, 1), t.audio.slap(), e || t.audio.sfx(`choco_splat`, .7);
            for (let e = 0; e < 2; e++) t.fx.shockwave(n, e ? 16777215 : 16771520, .35 + e * .15, .8 + e * .5, !0);
            this.burst(n, 16777215, 50, 6, .16, .7, 2), this.burst(n, 15983549, 30, 5, .2, .6, 3), t.flash(`rgba(255,245,220,0.6)`, 140), t.cam.shake(.4, .35), t.arena.cheer(1.2)
        }
    };
export {
    T as LaluSamosaSuper
};