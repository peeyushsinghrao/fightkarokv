import {
    G as e,
    L as t,
    N as n,
    W as r,
    _t as i,
    at as a,
    bt as o,
    dt as s,
    q as c,
    w as l,
    xt as u
} from "./three-JO4bes34.js";
import {
    r as d
} from "./types-BcWGTVRW.js";
import {
    c as f,
    p,
    u as m
} from "./main-CCWTWGpF.js";
import {
    a as h,
    i as g,
    n as _,
    o as v,
    s as y,
    t as b
} from "./kit-B7mGv6-u.js";
var x = {
        LIKE: .9,
        SHARE: 1.4,
        SUB: 1.9,
        BELL: 2.7,
        WIND: 4.3,
        HIT: 4.6,
        END: 8.6
    },
    S = {
        STICK: .9,
        SLIDE: 2.2,
        OFF: 3
    },
    C = 6.9,
    w = {
        w: 5.4,
        h: 3.2,
        y: 2.45,
        z: -2.3
    },
    T = {
        skyTop: 789522,
        skyMid: 2757152,
        skyBottom: 16734810,
        fog: 3807782,
        sunColor: 16771529,
        hemiSky: 16765136,
        hemiGround: 1313296,
        sun: 1,
        hemi: .9,
        exposure: 1
    };

function E(e, t, n, r, i) {
    e.shadowColor = `rgba(0,0,0,0.4)`, e.shadowBlur = 16, e.shadowOffsetY = 6, e.fillStyle = t, v(e, 14, 14, 484, 148, 74), e.fill(), e.shadowColor = `transparent`, e.font = `84px ${b}`, e.textAlign = `center`, e.textBaseline = `middle`, e.fillStyle = n, r && e.fillText(r, 100, 94), h(e, i, r ? 310 : 256, 90, r ? 300 : 420, 66)
}

function D(e) {
    e.fillStyle = `#0f0f12`, v(e, 0, 0, 1024, 608, 28), e.fill(), e.fillStyle = `#23232b`, e.fillRect(24, 24, 976, 480), e.fillStyle = `#3a3a44`, e.fillRect(24, 528, 976, 10), e.fillStyle = `#e0161d`, e.fillRect(24, 528, 310, 10), e.beginPath(), e.arc(334, 533, 13, 0, Math.PI * 2), e.fill(), e.fillStyle = `#ffffff`, e.beginPath(), e.moveTo(40, 556), e.lineTo(40, 594), e.lineTo(72, 575), e.closePath(), e.fill(), e.textAlign = `left`, e.textBaseline = `middle`, e.font = `bold 30px ${b}`, e.fillText(`3:07 / 10:01`, 96, 577), e.textAlign = `right`, e.fillText(`HD  ⚙`, 984, 577)
}

function O(e, t) {
    e.fillStyle = `#ffe600`, v(e, 0, 0, 640, 200, 22), e.fill(), e.fillStyle = `#16161a`, h(e, `${t} EXPOSED!`, 320, 66, 600, 70), e.fillStyle = `#e0161d`, h(e, `(GONE WRONG)`, 320, 144, 600, 62)
}

function k(e, t) {
    e.fillStyle = `rgba(0,0,0,0.78)`, v(e, 0, 0, 512, 128, 26), e.fill(), e.fillStyle = `#ffffff`, h(e, `👁 ${t} views`, 256, 68, 470, 64, b)
}
var A = class extends _ {
    constructor(f) {
        super(f, {
            hitAt: x.HIT,
            end: x.END,
            look: T,
            finishFor: S.OFF,
            slowFor: .3,
            slows: [
                [x.HIT + S.STICK, x.HIT + S.STICK + .12, .3]
            ]
        }), d(this, `pills`, []), d(this, `swing`, new n), d(this, `bell`, new n), d(this, `screen`, void 0), d(this, `title`, void 0), d(this, `shock`, void 0), d(this, `arrow`, void 0), d(this, `views`, []), d(this, `plus`, void 0), d(this, `shout`, void 0), d(this, `splat`, void 0), d(this, `hand`, new u), d(this, `tip`, new u), d(this, `sx`, 0), this.pills.push(this.card(512, 176, .6, e => E(e, `#ffffff`, `#16161a`, `👍`, `LIKE`))), this.pills.push(this.card(512, 176, .6, e => E(e, `#ffffff`, `#16161a`, `📤`, `SHARE`))), this.pills.push(this.card(512, 176, .8, e => E(e, `#e0161d`, `#ffffff`, ``, `SUBSCRIBE`)));
        let p = [
                [.02, 2.5],
                [.3, 2.46],
                [.55, 2.2],
                [.72, 1.5],
                [.86, .8],
                [1.08, .3],
                [1.36, .06],
                [1.42, 0]
            ].map(([e, t]) => new o(e, t)),
            m = new c({
                color: 16763196,
                emissive: 10115584,
                emissiveIntensity: .55,
                metalness: .65,
                roughness: .28,
                side: 2
            }),
            g = new r(new t(p, 28), m),
            _ = new r(new i(.2, .07, 8, 16), m);
        _.position.y = 2.68;
        let C = new r(new s(.2, 12, 8), m);
        C.position.y = .05, C.name = `clapper`, this.bell.add(g, _, C), this.bell.position.y = -6.5;
        let A = new r(new l(.05, .05, 14, 6), y(9071162, .2, .9));
        A.position.y = 3.2, this.swing.add(this.bell, A), this.add(this.swing), this.screen = this.card(1024, 608, w.h, D), this.screen.renderOrder = 1, this.title = this.card(640, 200, .72, e => O(e, this.foe)), this.shock = this.emoji(`😱`, 1), this.arrow = this.emoji(`⬅️`, .8);
        for (let e of [`1.2K`, `847K`, `12M`, `108M`]) this.views.push(this.card(512, 128, .4, t => k(t, e)));
        this.splat = this.add(new r(new a(.2, 1.5, 20, 1), new e({
            color: 16777215,
            transparent: !0,
            opacity: .8,
            depthWrite: !1,
            toneMapped: !1
        }))), this.splat.renderOrder = 2, this.plus = this.card(768, 256, .95, e => {
            e.fillStyle = `#16161a`, v(e, 8, 8, 752, 240, 40), e.fill(), e.fillStyle = `#e0161d`, e.beginPath(), e.arc(110, 128, 76, 0, Math.PI * 2), e.fill(), e.font = `84px ${b}`, e.textAlign = `center`, e.textBaseline = `middle`, e.fillText(`🔔`, 110, 132), e.fillStyle = `#ffffff`, h(e, `+1 SUBSCRIBER`, 470, 96, 520, 62), e.fillStyle = `#ffc93c`, h(e, this.foe, 470, 176, 520, 52)
        }), this.shout = this.word(`DONNNG!`, `#ffc93c`, 1.05, `#3a1a00`)
    }
    show(e) {
        let t = this.d,
            n = t.caster,
            r = t.target,
            i = this.f,
            a = e - x.HIT,
            o = this.struck ? this.fromX : r.x;
        this.struck || (this.sx = Math.max(-4.6, Math.min(4.6, r.x + i * 3.3)));
        let s = this.sx;
        this.cue(.4) && t.speech(`caster`, `Video pasand aaye toh like, share, subscribe…`), this.cue(x.BELL) && (t.speech(`caster`, `…aur bell icon dabana mat bhoolna!`), t.audio.sfx(`bell_ding`, .8), t.audio.sfx(`metal_creak`, .7)), this.cue(x.BELL + .8) && t.speech(`target`, `Notification off kar do, please!`), this.cue(x.BELL + .9) && t.audio.sfx(`bell_ding`, .6, 1.12), this.cue(x.WIND - .2) && t.audio.hush(.45, .2), this.cue(x.WIND) && t.audio.whoosh(), this.casterPose = e < x.BELL ? this.holdUpPose(e, m(this.span(.3, .6))) : e < x.WIND ? this.armsUpPose(e, m(this.span(x.BELL, x.BELL + .25)), .3) : e < x.HIT + .5 ? this.pointPose(e, m(this.span(x.WIND, x.WIND + .15))) : this.armsUpPose(e, .8 * this.span(x.HIT + S.STICK, x.HIT + S.STICK + .3) * (1 - this.span(x.END - .5, x.END)), .6), t.casterRig.handWorld(`r`, this.hand);
        let c = [x.LIKE, x.SHARE, x.SUB];
        for (let r = 0; r < 3; r++) {
            let a = this.pills[r],
                o = x.WIND;
            if (a.visible = e >= c[r] && e < o, this.cue(c[r]) && (t.audio.sfx(`pop`, .8, 1 + r * .18), this.burst(this.v1.set(n.x + i * (1 + r * .15), 2.3 + r * .6, .6), r === 2 ? 16734810 : 16777215, 12, 3, .1, .35, 1)), !a.visible) continue;
            let s = g(f((e - c[r]) / .22)),
                l = Math.max(0, 1 - Math.abs(e - (c[r] + .45)) / .12) * .15;
            a.position.set(n.x + i * (1.15 + r * .12), 2.2 + r * .68 + Math.sin(e * 3 + r * 2) * .05, .6), this.face(a, (r - 1) * .06 * i), a.scale.setScalar(Math.max(.001, s - l)), this.fade(a, (o - e) / .2)
        }!this.struck && e > x.BELL && (this.targetPose = this.coverPose(e, m(this.span(x.BELL + .2, x.BELL + .6))));
        let l = this.swing;
        if (l.visible = e >= x.BELL && a < 1, l.visible) {
            let n = m(this.span(x.BELL, x.BELL + .9)),
                r = this.span(x.WIND, x.HIT),
                s;
            s = e < x.WIND ? -1.15 - .06 * m(this.span(x.WIND - .3, x.WIND)) + Math.sin(e * 5) * .012 : e < x.HIT ? -1.21 * Math.cos(r * Math.PI / 2) : Math.sin(a * 2.6 + 1e-4) * .95 * Math.exp(-a * .55), l.position.set(o - i * .15, C + 7 * (1 - n) + 11 * this.span(x.HIT + .5, x.HIT + 1) ** 2, .15), l.rotation.z = s * i;
            let c = this.struck ? Math.sin(a * 60) * .03 * Math.exp(-a * 3) : 0;
            this.bell.scale.set(1 + c * 4, 1 - c * 2, 1 + c * 4);
            let u = this.bell.getObjectByName(`clapper`);
            u.position.x = Math.sin(e * 4.2 + 1) * .4, e >= x.WIND && a < .5 && (this.bell.getWorldPosition(this.tip), t.fx.particles.emit(this.tip.setY(this.tip.y + .8), {
                count: 2,
                speed: 1.2,
                color: 16769162,
                life: .35,
                size: .2,
                gravity: 0,
                drag: 2
            }))
        }
        if (this.landed)
            for (let e of [.25, .55, .85]) this.cue(x.HIT + e) && t.fx.shockwave(this.v1.set(o + i * .6, 1.6, .3), 16763196, .6, 2.2, !0);
        this.slamWord(this.shout, x.HIT, x.HIT + 1.1, o - i * .4, 3.3, .9, -.06 * i);
        let u = this.screen;
        if (u.visible = e >= x.BELL + .3 && e < x.END - .1, u.visible) {
            let t = g(this.span(x.BELL + .3, x.BELL + .75)),
                n = this.landed && a >= S.STICK ? Math.sin((a - S.STICK) * 50) * .06 * Math.exp(-(a - S.STICK) * 6) : 0;
            u.position.set(s + n, w.y - (1 - t) * 4, w.z), u.rotation.set(0, -i * .12, n * .3), u.scale.setScalar(1), this.fade(u, (x.END - .1 - e) / .3)
        }
        this.cue(x.BELL + .3) && t.audio.sfx(`pop`, .7, .7);
        let d = this.landed && a >= S.STICK,
            p = d && e < x.END - .1;
        this.title.visible = this.shock.visible = this.arrow.visible = p;
        for (let e of this.views) e.visible = !1;
        if (p) {
            let n = a - S.STICK,
                r = f((x.END - .1 - e) / .3);
            this.title.position.set(s - i * .2, w.y + w.h / 2 - .5, w.z + .08), this.title.rotation.set(0, -i * .12, -.04 * i), this.title.scale.setScalar(g(f((n - .15) / .2)) * r + .001), this.shock.position.set(s - i * 1.75, w.y - .35, w.z + .1), this.shock.rotation.set(0, -i * .12, Math.sin(e * 9) * .08), this.shock.scale.setScalar(g(f((n - .3) / .2)) * r + .001), this.arrow.position.set(s - i * (.95 + Math.sin(e * 10) * .08), w.y - .2, w.z + .1), this.arrow.rotation.set(0, -i * .12, 0), this.arrow.scale.set((i > 0 ? -1 : 1) * g(f((n - .45) / .2)) * r + .001, r, 1);
            let o = Math.min(this.views.length - 1, Math.floor(Math.max(0, n - .3) / .4)),
                c = this.views[o];
            c.visible = n > .3, c.position.set(s + i * 1.5, w.y - w.h / 2 + .62, w.z + .1), c.rotation.set(0, -i * .12, 0), c.scale.setScalar((1 + .25 * Math.max(0, 1 - (n - .3) % .4 / .12)) * r + .001);
            for (let e = 1; e < this.views.length; e++) this.cue(x.HIT + S.STICK + .3 + e * .4) && t.audio.sfx(`tick`, .7, 1 + e * .15)
        }
        let h = this.splat;
        if (h.visible = d && a < S.STICK + .45, h.visible) {
            let e = (a - S.STICK) / .45;
            h.position.set(s, 2.3, w.z + .05), h.rotation.set(0, -i * .12, 0), h.scale.setScalar(.4 + m(e) * 1.4), this.fade(h, .8 * (1 - e))
        }
        this.landed && this.cue(x.HIT + S.STICK) && (t.audio.slap(), t.audio.sfx(`choco_splat`, .7, 1.2), t.audio.thud(), t.cam.shake(.45, .4), t.flash(`rgba(255,255,255,0.5)`, 120), this.burst(this.v1.set(s, 2.3, w.z + .3), 16777215, 40, 7, .14, .5, 2), t.arena.cheer(1.6)), this.landed && this.cue(x.HIT + S.SLIDE) && t.audio.sfx(`squeak`, .9);
        let _ = this.plus;
        _.visible = this.down && e < x.END, this.landed && this.cue(x.HIT + S.OFF) && (t.audio.sfx(`bell_ding`, .9, 1.25), t.audio.sfx(`pop`, .7, 1.3)), _.visible && (_.position.set((n.x + r.x) / 2, 3 + .1 * (a - S.OFF), .9), this.face(_, .03 * i), this.underHud(_), _.scale.setScalar(g(this.span(x.HIT + S.OFF, x.HIT + S.OFF + .2))), this.fade(_, (x.END - e) / .25));
        let v = (n.x + r.x) / 2;
        e < x.BELL ? this.shot(n.x + i * 2, 1.9, 4.6, n.x + i * .7, 2.2, 0, 44, e < .2 ? 12 : 4) : e < x.WIND ? this.shot(o - i * 2.2, 1.3, 9.2, o - i * 1.4, 3.3, 0, 54, 5, x.BELL) : !this.landed || a < .12 ? this.shot(o + i * 2.6, 1.2, 5.4, o - i * .6, 1.9, 0, 50, 9, x.WIND) : a < S.STICK ? this.shot((o + s) / 2 - i * 1.5, 1.6, 7.6, (o + s) / 2 + i * .6, 1.9, -.8, 50, 6) : a < S.OFF ? this.shot(s - i * 1.5, 1.7, 4.9 - .4 * this.span(x.HIT + S.STICK, x.HIT + S.SLIDE), s - i * .1, 2.2, w.z, 50, 7, x.HIT + S.STICK) : this.shot(v, 1.9, 7.8, v, 1.6, 0, 44, 2.4)
    }
    finish(e, t, n) {
        let r = this.f,
            i = this.sx;
        if (e < S.STICK) {
            let t = e / S.STICK,
                a = 1 - (1 - t) ** 1.6;
            this.place(this.fromX + (i - this.fromX) * a, .3 + 1 * a + Math.sin(t * Math.PI) * .9, (w.z + .25) * a, 0, -r * a * Math.PI * 4), this.size(1), this.targetPose = this.tumblePose(n), Math.random() < .6 && this.d.fx.particles.emit(this.v1.set(this.fromX + (i - this.fromX) * a, 1.6 + a, (w.z + .25) * a), {
                count: 1,
                speed: .6,
                color: 16769162,
                life: .4,
                size: .22,
                gravity: 0,
                drag: 2
            });
            return
        }
        if (e < S.SLIDE) {
            let t = e - S.STICK,
                r = Math.exp(-t * 4);
            this.place(i + Math.sin(t * 80) * .03 * r, 1.3, w.z + .25, this.frontYaw, Math.sin(t * 40) * .08 * r), this.size(1.15 + .1 * r, 1 + Math.sin(t * 60) * .04 * r, .07), this.targetPose = this.flatPose(n);
            return
        }
        let a = (e - S.SLIDE) / (S.OFF - S.SLIDE),
            o = f(a / .7),
            s = m(f((a - .7) / .3));
        this.place(i, 1.3 * (1 - o * o) + Math.sin(a * 60) * .015, w.z + .25 + s * (0 - w.z - .25), this.frontYaw * (1 - s), 0), this.size(1.15 - .15 * s, 1 - .25 * o * (1 - s), .07 + .93 * s), this.targetPose = p(this.flatPose(n), this.lyingPose(n), s)
    }
    rest() {
        return this.sx
    }
    onHit() {
        let e = this.d,
            t = this.v1.set(e.target.x, 1.3, .3);
        e.audio.sfx(`bell_dong`, 1), e.audio.sfx(`bell_ding`, .6, .8), e.audio.boom();
        for (let n = 0; n < 4; n++) e.fx.shockwave(t, n % 2 ? 16777215 : 16763196, .4 + n * .15, .9 + n * .6, !0);
        this.burst(t, 16763196, 70, 9, .15, .7, 2), this.burst(t, 16777215, 30, 6, .12, .5, 1), e.fx.hitSpark(t, 1.6, !1, this.f), e.flash(`rgba(255,225,140,0.8)`, 200), e.cam.shake(.65, .7), e.arena.cheer(1.5)
    }
};
export {
    A as DhruvBellSuper
};