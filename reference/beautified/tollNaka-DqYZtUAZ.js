import {
    D as e,
    G as t,
    N as n,
    Q as r,
    W as i,
    dt as a,
    m as o,
    w as s,
    xt as c
} from "./three-JO4bes34.js";
import {
    r as l
} from "./types-BcWGTVRW.js";
import {
    c as u,
    p as d,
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
        SCAN: 1,
        ERR: 2.7,
        CRACK: 3.45,
        HIT: 3.9,
        END: 9
    },
    y = {
        DROP: .5,
        PIPE: 2.6,
        UP: 3.3,
        OFF: 4.2
    },
    b = 3.2,
    x = -60,
    S = 9,
    C = S * (y.PIPE - y.DROP - .15),
    w = {
        skyTop: 1055278,
        skyMid: 3494010,
        skyBottom: 16761963,
        fog: 7110560,
        sunColor: 16769448,
        hemiSky: 13359344,
        hemiGround: 2763306,
        sun: 1.05,
        hemi: .95,
        exposure: 1
    };

function T(e, t, n, r, i) {
    e.fillStyle = `#10141c`, g(e, 0, 0, 512, 300, 26), e.fill(), e.fillStyle = t, g(e, 14, 14, 484, 272, 16), e.fill(), e.fillStyle = i, p(e, n, 256, 84, 440, 52), p(e, r, 256, 190, 450, 110)
}

function E(e) {
    let t = e - y.DROP,
        n = y.PIPE - y.DROP;
    return t < n ? S * (t - Math.max(0, t - (n - .3)) ** 2 / .6) : C - 60 * Math.max(0, e - y.PIPE - .25) ** 2
}
var D = class extends h {
    constructor(u) {
        super(u, {
            hitAt: v.HIT,
            end: v.END,
            look: w,
            finishFor: y.OFF,
            slowFor: .15,
            slows: [
                [v.HIT + 1.1, v.HIT + 1.45, .3],
                [v.HIT + 3.68, v.HIT + 3.86, .3]
            ]
        }), l(this, `booth`, new n), l(this, `pivot`, new n), l(this, `scan`, void 0), l(this, `error`, void 0), l(this, `beam`, void 0), l(this, `receipt`, void 0), l(this, `shout`, void 0), l(this, `hole`, void 0), l(this, `under`, void 0), l(this, `passing`, []), l(this, `grit`, void 0), l(this, `main`, void 0), l(this, `jetBelow`, void 0), l(this, `jet`, void 0), l(this, `at`, new c);
        let d = new i(new o(.4, 1.5, .4), _(15906565, .25));
        d.position.y = .75;
        let f = new i(new a(.14, 12, 8), _(16726832, 1.2));
        f.position.y = 1.66, f.name = `lamp`, this.booth.add(d, f);
        let m = _(15017258, .35),
            h = _(16119285, .35),
            S = new o(b / 8, .2, .14);
        for (let e = 0; e < 8; e++) {
            let t = new i(S, e % 2 ? h : m);
            t.position.x = (e + .5) * (b / 8), this.pivot.add(t)
        }
        this.pivot.position.y = 1.35, this.booth.add(this.pivot), this.add(this.booth), this.scan = this.card(512, 300, .95, e => T(e, `#0d3b2a`, `TOLL TAG`, `SCANNING…`, `#6dffb0`)), this.error = this.card(512, 300, 1.15, e => T(e, `#4a0c0c`, `LOW BALANCE`, `₹0`, `#ff6b6b`)), this.beam = this.add(new i(new r(1.5, .05), new t({
            color: 7208880,
            transparent: !0,
            opacity: .9,
            blending: 2,
            depthWrite: !1,
            side: 2
        }))), this.receipt = this.card(360, 900, 3, e => {
            e.fillStyle = `#fffdf4`, e.fillRect(0, 0, 360, 900), e.fillStyle = `#222222`, p(e, `TOLL RECEIPT`, 180, 56, 320, 40), e.fillRect(24, 92, 312, 3), [
                [`Sadak`, `₹500`],
                [`Flyover`, `₹800`],
                [`Gaddha: entry`, `₹350`],
                [`Gaddha: darshan`, `₹600`],
                [`Paani ki pipe`, `₹1,200`],
                [`Wapsi (fawwara)`, `₹250`],
                [`Seva shulk`, `₹99`]
            ].forEach(([t, n], r) => {
                let i = 150 + r * 78;
                e.font = `bold 30px "Courier New", monospace`, e.textAlign = `left`, e.fillText(t, 26, i), e.textAlign = `right`, e.fillText(n, 334, i)
            }), e.fillRect(24, 690, 312, 3), p(e, `TOTAL`, 180, 740, 300, 40), p(e, `SAB KUCH`, 180, 808, 310, 62), e.textBaseline = `alphabetic`
        }), this.shout = this.word(`TOLL TOH LAGEGA!`, `#ffd21f`, .8, `#1a1a1a`), this.hole = this.card(512, 512, 3.2, e => {
            e.translate(256, 256), e.strokeStyle = `#120d08`, e.lineCap = `round`;
            for (let t = 0; t < 9; t++) {
                let n = t * .7 + t % 3 * .2;
                e.lineWidth = 9 - t % 3 * 2, e.beginPath(), e.moveTo(Math.cos(n) * 100, Math.sin(n) * 100), e.lineTo(Math.cos(n + .12) * 180, Math.sin(n + .12) * 180), e.lineTo(Math.cos(n - .05) * (215 + t % 2 * 30), Math.sin(n - .05) * (215 + t % 2 * 30)), e.stroke()
            }
            e.fillStyle = `#4a3a2a`, e.beginPath();
            for (let t = 0; t <= 24; t++) {
                let n = t / 24 * Math.PI * 2,
                    r = 150 + t * 37 % 5 * 9;
                e.lineTo(Math.cos(n) * r, Math.sin(n) * r)
            }
            e.fill(), e.fillStyle = `#050302`, e.beginPath();
            for (let t = 0; t <= 24; t++) {
                let n = t / 24 * Math.PI * 2,
                    r = 128 + t * 53 % 5 * 8;
                e.lineTo(Math.cos(n) * r, Math.sin(n) * r)
            }
            e.fill()
        }), this.hole.rotation.x = -Math.PI / 2, this.hole.renderOrder = 1;
        let C = this.under = this.pocket(x, 4861722, 591107, 15),
            E = _(9062954, .2, .8),
            D = _(3108822, .3, .4),
            O = _(1842204, .1, .7),
            k = _(5916212, .12, 1),
            A = (e, t, n, r, i = 0, a = !1) => {
                C.add(e), this.passing.push({
                    o: e,
                    x: t,
                    z: n,
                    base: r,
                    spin: i,
                    flat: a
                })
            },
            j = (e, t, n, r) => {
                let a = new i(new s(t, t, n, 12), e);
                return a.rotation.z = Math.PI / 2 + r, a
            };
        A(j(E, .28, 16, .08), 0, -2.2, 3), A(j(D, .2, 16, -.12), 0, -1.6, -4), A(j(O, .07, 16, .3), 0, -1, 0), A(j(O, .07, 16, -.25), 0, 1.2, -7), A(j(E, .34, 16, -.05), 0, -3, -8);
        for (let t = 0; t < 8; t++) A(new i(new e(.3 + t % 3 * .18, 0), k), t * 2.7 % 9 - 4.5, -1.5 + t * 1.3 % 3, t * 2.2 - 9, 1 + t % 3);
        for (let [e, t, n, r] of [
                [`🦴`, -2.1, .6, 5],
                [`🩴`, 2.2, .8, 1],
                [`🪱`, -1.5, 1, -3],
                [`🪙`, 1.6, .4, -6],
                [`🔧`, -2.6, .2, -8.5],
                [`🧦`, 2.7, .9, 7.5]
            ]) A(this.emoji(e, .6), t, n, r, 2, !0);
        A(this.card(512, 256, .9, e => {
            e.fillStyle = `#f2b705`, g(e, 6, 6, 500, 244, 20), e.fill(), e.strokeStyle = `#1a1a1a`, e.lineWidth = 12, e.stroke(), e.fillStyle = `#1a1a1a`, p(e, `KAAM CHALU HAI`, 256, 96, 450, 64), p(e, `asuvidha ke liye khed hai`, 256, 182, 440, 34, `Arial, sans-serif`)
        }), -2.3, .3, -1, 0, !0);
        for (let e of this.passing) e.o.visible = !0;
        this.grit = this.dots(160, 6, 13081190, .07), C.add(this.grit), this.main = j(D, .45, 16, 0), C.add(this.main);
        let M = () => new i(new s(.42, .62, 1, 16, 1, !0), new t({
            color: 12576511,
            transparent: !0,
            opacity: .75,
            depthWrite: !1,
            toneMapped: !1,
            side: 2
        }));
        this.jetBelow = M(), C.add(this.jetBelow), this.jet = this.add(M()), this.jet.renderOrder = 4
    }
    show(e) {
        let t = this.d,
            n = t.caster,
            r = t.target,
            i = this.f,
            a = e - v.HIT,
            o = this.landed,
            s = this.struck ? this.fromX : r.x,
            c = o && a >= y.DROP && a < y.UP;
        this.cue(.5) && t.speech(`caster`, `Sadak achhi chahiye? Toll toh lagega!`);
        for (let e = 0; e < 4; e++) this.cue(v.SCAN + e * .4) && t.audio.sfx(`beep`, .7, 1 + e * .06);
        this.cue(v.ERR) && (t.audio.sfx(`error_beep`, 1), t.flash(`rgba(255,40,40,0.35)`, 160), t.cam.shake(.12, .3)), this.cue(v.ERR + .3) && t.speech(`caster`, `Balance nahi? Toh neeche se jao!`), this.cue(v.CRACK) && (t.audio.sfx(`ice_crack`, 1, .7), t.audio.sfx(`rumble`, 1), t.audio.hush(v.HIT - v.CRACK - .05, .2), t.cam.shake(.25, v.HIT - v.CRACK));
        let l = m(this.span(.15, .55)),
            d = this.booth;
        d.visible = e > .15, d.position.set(s + i * 1.9, -1.8 * (1 - l) - 2 * this.span(v.END - .3, v.END), -.5);
        let p = Math.PI / 2 + Math.sin(e * 5) * .03 + (e > v.ERR && e < v.HIT ? Math.sin(e * 30) * .05 : 0);
        this.pivot.rotation.z = i > 0 ? p : Math.PI - p;
        let h = d.getObjectByName(`lamp`);
        h.material.emissiveIntensity = e > v.ERR ? Math.sin(e * 28) > 0 ? 3 : .3 : .6, this.casterPose = e < v.ERR ? this.pointPose(e, f(this.span(.3, .6))) : e < v.HIT ? this.armsUpPose(e, f(this.span(v.ERR, v.ERR + .3)), .3) : this.holdUpPose(e, Math.min(this.span(v.HIT + y.UP, v.HIT + y.UP + .3), 1 - this.span(v.END - .5, v.END))), this.struck || (this.targetPose = e < v.ERR ? this.flinchPose(e * .4, .5 * this.span(v.SCAN, v.SCAN + .4)) : e < v.CRACK ? this.coverPose(e, f(this.span(v.ERR + .2, v.ERR + .6))) : this.flinchPose(e * 1.5, 1));
        let g = e >= v.SCAN - .3 && e < v.ERR;
        this.scan.visible = g, this.beam.visible = e >= v.SCAN && e < v.ERR, g && (this.scan.position.set(s - i * .2, 3.05, .3), this.face(this.scan), this.scan.scale.setScalar(m(this.span(v.SCAN - .3, v.SCAN))), this.beam.position.set(s, 1 + Math.sin((e - v.SCAN) * 7.8) * .85, .5), this.face(this.beam));
        let _ = this.error;
        _.visible = e >= v.ERR && e < v.HIT + .05, _.visible && (_.position.set(s - i * .2, 3.1, .3), this.face(_, Math.sin(e * 45) * .04), _.scale.setScalar(.7 + .3 * m(this.span(v.ERR, v.ERR + .15)) + (Math.sin(e * 14) > 0 ? .04 : 0)));
        let b = this.hole;
        if (b.visible = e >= v.CRACK && e < v.END - .05, b.visible) {
            let e = .35 * this.span(v.CRACK, v.HIT) + (this.struck ? .65 * m(u(a / .2)) : 0);
            b.position.set(s, .03, .05), b.scale.setScalar(Math.max(.01, (o || !this.struck ? e : .35) * (1 - this.span(v.END - .3, v.END - .05)))), !this.struck && Math.random() < .5 && t.fx.dust(this.v1.set(s + (Math.random() - .5) * 1.4, .05, .1), .3)
        }
        let x = this.under;
        if (x.visible = c, c) {
            let n = E(a);
            x.position.x = s;
            for (let t of this.passing) {
                let r = ((t.base + n + 9) % 18 + 18) % 18 - 9;
                t.o.position.set(t.x, r, t.z), t.flat ? this.face(t.o, e * t.spin) : t.spin && t.o.rotation.set(e * t.spin, e * t.spin * .7, 0)
            }
            this.grit.position.y = (n * .8 % 6 + 6) % 6 - 3, this.main.position.set(0, -1.35 - (C - n), 0);
            let r = this.jetBelow;
            if (r.visible = a - y.PIPE - .25 > 0, r.visible) {
                r.scale.set(1 + Math.sin(e * 50) * .08, 14, 1 + Math.cos(e * 43) * .08), r.position.set(0, -7.9, 0);
                for (let e = 0; e < 3; e++) t.fx.particles.emit(this.v1.set(s + (Math.random() - .5) * .8, -60.9 + Math.random() * 2, .3), {
                    count: 1,
                    speed: 5,
                    color: e ? 12576511 : 16777215,
                    life: .5,
                    size: .26,
                    gravity: 6,
                    drag: 1
                })
            }
            this.cue(v.HIT + y.DROP) && (t.audio.sfx(`winter_wind`, .9, .7), t.audio.whoosh()), this.cue(v.HIT + 1) && t.speech(`target`, `Yeh sadak kab bani thi?!`), (this.cue(v.HIT + 1.1) || this.cue(v.HIT + 1.9)) && t.audio.sfx(`whoosh`, .7, .7), this.cue(v.HIT + y.PIPE) && (t.audio.sfx(`bonk`, 1, .8), t.audio.sfx(`metal_crunch`, .8), t.cam.shake(.5, .3), t.flash(`rgba(255,255,255,0.4)`, 100), this.burst(this.v1.set(s, -60.9, .3), 16771496, 30, 6, .14, .4, 3)), this.cue(v.HIT + y.PIPE + .25) && (t.audio.sfx(`geyser`, 1), t.cam.shake(.4, .5), this.burst(this.v1.set(s, -60.9, .3), 12576511, 60, 9, .2, .6, 3))
        }
        let S = this.jet,
            w = o && a >= y.UP,
            T = u((a - y.UP) / (y.OFF - y.UP)),
            D = w ? Math.min(1, T / .12) * (1 - u((T - .65) / .35)) : 0;
        if (S.visible = D > .02, S.visible) {
            let n = Math.max(.2, 3.7 * D + Math.sin(e * 40) * .08);
            S.scale.set(1 + Math.sin(e * 50) * .08, n, 1 + Math.cos(e * 43) * .08), S.position.set(s, n / 2, .05);
            for (let e = 0; e < 3; e++) t.fx.particles.emit(this.v1.set(s + (Math.random() - .5) * .6, n, .1), {
                count: 1,
                speed: 4,
                color: e ? 12576511 : 16777215,
                life: .8,
                size: .24,
                gravity: 9,
                drag: .6
            })
        }
        o && this.cue(v.HIT + y.UP) && (t.audio.sfx(`geyser`, 1, 1.15), t.audio.boom(), t.cam.shake(.5, .5), t.flash(`rgba(200,235,255,0.6)`, 160), t.fx.shockwave(this.v1.set(s, .1, .1), 12576511, .5, 1.6), this.burst(this.v1.set(s, .4, .2), 12576511, 70, 9, .2, .9, 8), t.arena.cheer(1.6));
        let O = this.receipt,
            k = v.HIT + y.OFF + .05;
        if (O.visible = o && e > k && e < v.END, o && this.cue(k) && t.audio.sfx(`printer`, .8), O.visible) {
            let t = f(this.span(k, k + .5));
            O.scale.set(1, Math.max(.02, t), 1), O.position.set(s - i * 1.5, 3.7 - 1.5 * t, .6), this.face(O, i * .06), this.fade(O, (v.END - e) / .25)
        }
        o && this.cue(k + .45) && (t.audio.sfx(`kaching`, .8), t.audio.sfx(`coins`, .7)), this.slamWord(this.shout, o ? v.HIT + y.UP + .1 : v.HIT + .2, o ? v.HIT + y.OFF + .2 : v.HIT + 1.3, s + i * .4, 3.4, .9, -.05 * i);
        let A = (n.x + r.x) / 2;
        e < v.SCAN ? this.shot(A - i * .5, 1.9, 7, A + i * .7, 1.6, 0, 44, e < .2 ? 12 : 3) : e < v.CRACK ? this.shot(s - i * 1.1, 1.8, 4.6, s, 1.9, 0, 44, 4, v.SCAN) : !o || a < y.DROP ? this.shot(s - i * .9, 2.3, 5.2, s, .5, 0, 50, 6, v.CRACK) : c ? this.shot(s + Math.sin(e * .9) * .8, -59.4, 5.6 - .8 * u((a - y.DROP) / 2), s, -59.9, 0, 56, 6, v.HIT + y.DROP) : a < y.OFF + .1 ? this.shot(s - i * .8, 1.3, 7.6, s, 2, 0, 54, 6, v.HIT + y.UP) : this.shot(s - i * .9, 1.7, 7, s - i * .4, 1.6, 0, 46, 3)
    }
    finish(e, t, n) {
        let r = this.f;
        if (e < y.DROP) {
            let t = e / y.DROP;
            this.place(this.fromX, -3.2 * t * t, .05, 0, Math.sin(n * 30) * .06), this.targetPose = this.coverPose(n, 1);
            return
        }
        if (e < y.PIPE) {
            let t = e - y.DROP,
                i = u((e - y.PIPE + .12) / .12);
            this.at.set(this.fromX + Math.sin(t * 2.1) * .5 * (1 - i), -60.9 + Math.sin(t * 3.3) * .25 * (1 - i), 0), this.place(this.at.x, this.at.y, 0, t * 2.6 * (1 - i), r * t * 2.9 * (1 - i)), this.targetPose = d(this.tumblePose(n * .8), this.lyingPose(n, .3), i);
            return
        }
        if (e < y.UP) {
            let t = e - y.PIPE - .25;
            this.place(this.fromX, -60.9 + Math.max(0, t) * .8, 0, 0, t > 0 ? Math.sin(n * 20) * .3 : 0), this.targetPose = t > 0 ? this.tumblePose(n) : this.lyingPose(n, .6);
            return
        }
        let i = (e - y.UP) / (y.OFF - y.UP),
            a = f(u(i / .4)),
            o = u((i - .65) / .35),
            s = -1.5 + 5.2 * a - 3.7 * o * o + (o <= 0 ? Math.sin(n * 9) * .12 : 0);
        this.place(this.fromX + (this.rest() - this.fromX) * o, s, .05, 0, r * Math.sin(n * 6) * .4 * (1 - o)), this.targetPose = d(this.tumblePose(n), this.lyingPose(n), o)
    }
    onHit(e) {
        let t = this.d,
            n = this.v1.set(t.target.x, .2, .2);
        t.audio.sfx(`crate_crash`, 1, .8), t.audio.boom(), e && t.audio.sfx(`rumble`, 1, 1.2);
        for (let e = 0; e < 3; e++) t.fx.shockwave(n, e === 1 ? 16777215 : 9071434, .4 + e * .15, .8 + e * .5);
        this.burst(n, 5916212, 60, 8, .22, .8, 9), this.burst(n, 1710618, 30, 6, .18, .7, 9), t.fx.dust(n, 2.5), t.flash(`rgba(255,240,220,0.6)`, 160), t.cam.shake(.7, .6), t.arena.cheer(1.4)
    }
};
export {
    D as NitinTollSuper
};