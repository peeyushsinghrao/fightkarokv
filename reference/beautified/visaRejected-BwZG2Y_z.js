import {
    N as e,
    W as t,
    dt as n,
    g as r,
    h as i,
    m as a,
    w as o,
    xt as s
} from "./three-JO4bes34.js";
import {
    r as c
} from "./types-BcWGTVRW.js";
import {
    c as l,
    l as u,
    p as d,
    u as f
} from "./main-CCWTWGpF.js";
import {
    a as p,
    i as m,
    n as h,
    o as g,
    r as _,
    s as v
} from "./kit-B7mGv6-u.js";
var y = {
        READ: 1,
        STAMP: 2.4,
        WIND: 3.3,
        HIT: 3.55,
        END: 6.4
    },
    b = {
        FOLD: .5,
        OFF: 2
    },
    x = {
        skyTop: 662079,
        skyMid: 2772892,
        skyBottom: 15853263,
        fog: 10136009,
        sunColor: 16773590,
        hemiSky: 14674175,
        hemiGround: 3877664,
        sun: 1.15,
        hemi: .95,
        exposure: 1
    };

function S() {
    let e = [0, 0, .9],
        t = [0, 0, -.6],
        n = [.6, .08, -.6],
        a = [-.6, .08, -.6],
        o = [0, -.3, -.6],
        s = new r;
    return s.setAttribute(`position`, new i(new Float32Array([...e, ...n, ...t, ...e, ...t, ...a, ...e, ...t, ...o]), 3)), s.computeVertexNormals(), s
}
var C = class extends h {
    constructor(r) {
        super(r, {
            hitAt: y.HIT,
            end: y.END,
            look: x,
            finishFor: b.OFF,
            slowFor: .2,
            slows: [
                [y.HIT + 1.12, y.HIT + 1.36, .24]
            ]
        }), c(this, `form`, void 0), c(this, `stamp`, new e), c(this, `mark`, void 0), c(this, `next`, void 0), c(this, `gone`, void 0), c(this, `pen`, void 0), c(this, `plane`, new e), c(this, `hand`, new s), c(this, `at`, new s), c(this, `ahead`, new s), c(this, `endX`, 0), this.form = this.card(640, 800, 3, e => {
            e.fillStyle = `#fbf6e6`, g(e, 10, 10, 620, 780, 18), e.fill(), e.strokeStyle = `#1c3d7a`, e.lineWidth = 8, e.stroke(), e.fillStyle = `#1c3d7a`, e.fillRect(10, 10, 620, 110), e.fillStyle = `#ffffff`, p(e, `VISA APPLICATION`, 320, 68, 560, 54), e.fillStyle = `#1c2a44`, e.textAlign = `left`, [
                [`NAME`, this.foe],
                [`PURPOSE`, `To win this fight`],
                [`FUNDS`, `₹0 (zero)`],
                [`SKILLS`, `None found`],
                [`STATUS`, ``]
            ].forEach(([t, n], r) => {
                let i = 190 + r * 112;
                e.font = `bold 26px Arial, sans-serif`, e.textAlign = `left`, e.fillStyle = `#6b7a99`, e.fillText(t, 50, i - 30), e.fillStyle = `#1c2a44`, e.fillRect(50, i + 30, 540, 3), e.textAlign = `center`, p(e, n, 320, i + 4, 520, 44, _)
            })
        }), this.form.renderOrder = 2;
        let i = v(9067051, .15, .7),
            l = new t(new a(1.9, .4, 1.2), v(11736090, .3, .5));
        l.position.y = .2;
        let u = new t(new o(.2, .34, .9, 16), i);
        u.position.y = .85;
        let d = new t(new n(.36, 18, 12), i);
        d.position.y = 1.45, this.stamp.add(l, u, d), this.add(this.stamp), this.mark = this.card(768, 300, 1.25, e => {
            e.strokeStyle = `#d5141c`, e.fillStyle = `#d5141c`, e.lineWidth = 16, g(e, 16, 16, 736, 268, 26), e.stroke(), p(e, `REJECTED`, 384, 156, 680, 150), e.globalCompositeOperation = `destination-out`;
            for (let t = 0; t < 260; t++) e.fillRect(t * 97 % 768, t * 53 % 300, 2 + t % 5, 2 + t % 3)
        }), this.mark.renderOrder = 8, this.next = this.word(`NEXT!`, `#ffffff`, .95, `#b3141a`), this.pen = this.add(new t(new o(.03, .012, .5, 8), v(16106818, .4, .3)));
        let f = v(16512742, .35, .8);
        f.side = 2, f.flatShading = !0, this.plane.add(new t(S(), f));
        let m = this.card(256, 100, .26, e => {
            e.fillStyle = `#d5141c`, p(e, `REJECTED`, 128, 52, 240, 56)
        });
        m.visible = !0, m.rotation.set(-Math.PI / 2, 0, Math.PI / 2), m.position.set(.24, .07, -.25), this.plane.add(m), this.add(this.plane), this.gone = this.word(`DEPORTED!`, `#ffffff`, .9, `#b3141a`)
    }
    path(e, t) {
        let n = e * Math.PI * 2,
            r = l((e - .8) / .2);
        return t.set(this.fromX + (this.endX - this.fromX) * u(e) - this.f * Math.sin(n) * 1.7, (1.5 + (1 - Math.cos(n)) * 1.5) * (1 - r * r) + .25 * r, Math.sin(e * Math.PI) ** 2 * 3.4)
    }
    show(e) {
        let t = this.d,
            n = t.caster,
            r = t.target,
            i = this.f,
            a = e - y.HIT,
            o = this.struck ? this.fromX : r.x;
        this.struck || (this.endX = Math.max(-5.6, Math.min(5.6, r.x + i * 3.2))), this.cue(.5) && t.speech(`caster`, `Let me see your application…`), this.cue(y.READ) && t.audio.sfx(`pen_scribble`, .8), this.cue(1.75) && t.audio.sfx(`pen_scribble`, .7, 1.15), this.cue(2) && t.speech(`target`, `Sir please, ek baar dekh lo!`), this.cue(y.STAMP) && (t.speech(`caster`, `Tremendous. The best. …NO.`), t.audio.whoosh()), this.cue(y.WIND - .25) && t.audio.hush(.5, .2), this.cue(y.WIND) && t.audio.whoosh();
        let s = m(this.span(.15, .55)),
            c = this.landed ? l(a / b.FOLD) : 0,
            u = this.form;
        u.visible = e > .15 && e < y.END - .05 && c < 1, u.position.set(o + i * .25 * (1 - c), (1.75 * s + .1) * (1 - c) + 1.2 * c, -1.1 * (1 - c) + .2 * c), u.rotation.set(-c * 1.2, -i * .18 + c * c * 9, i * .03), u.scale.set(1 - .75 * c, Math.max(.01, s) * (1 - .75 * c), 1), this.fade(u, this.landed ? 1 : (y.END - e) / .3), this.landed && this.cue(y.HIT + .08) && t.audio.sfx(`wrapper_crinkle`, 1);
        let d = e > y.READ && e < y.STAMP ? Math.sin(e * 30) * .18 : 0;
        this.casterPose = e < y.STAMP ? this.holdUpPose(e + d, f(this.span(.2, .6))) : e < y.WIND ? this.armsUpPose(e, f(this.span(y.STAMP, y.STAMP + .25)), .2) : this.pointPose(e, Math.min(this.span(y.WIND, y.HIT), 1 - this.span(y.END - .5, y.END))), t.casterRig.handWorld(`r`, this.hand), this.pen.visible = e > .3 && e < y.STAMP, this.pen.position.set(this.hand.x + d * .3, this.hand.y + .12, this.hand.z + .05), this.pen.rotation.set(.4, 0, -i * .5 + d), !this.struck && e > y.STAMP && (this.targetPose = this.coverPose(e, f(this.span(y.STAMP, y.STAMP + .3))));
        let p = this.stamp;
        if (p.visible = e >= y.STAMP && a < .55 && !(this.struck && !this.landed && a > .3), p.visible) {
            let t = m(this.span(y.STAMP, y.STAMP + .3)),
                r = f(this.span(y.WIND - .3, y.WIND)),
                s = this.span(y.WIND, y.HIT),
                c = n.x + i * 1.5 - i * .7 * r,
                u = o - i * .5,
                d = f(l((a - .2) / .35));
            p.position.set(c + (u - c) * s * s - i * d * 1.5, 1.35 + Math.sin(e * 4) * .06 * (1 - s) + d * 4, .15), p.rotation.set(0, 0, i * Math.PI / 2 + (e < y.WIND ? Math.sin(e * 6) * .06 : 0)), p.scale.setScalar(t * .9)
        }
        let h = this.mark;
        h.visible = this.struck && a > .02 && a < (this.landed ? b.FOLD : 1.2), h.visible && (h.position.set(r.x, 1.25, .7), this.landed && h.position.set(this.at.x, this.at.y + 1.2, .7), this.face(h, -.2 * i), h.scale.setScalar((1.6 - .6 * f(l(a / .14))) * (1 - c * .8)), this.fade(h, this.landed ? 1 : (1.2 - a) / .3));
        let g = this.plane;
        if (g.visible = this.landed && a > b.FOLD * .6 && a < b.OFF, g.visible) {
            let e = l((a - b.FOLD) / (b.OFF - b.FOLD));
            this.path(e, g.position), g.lookAt(this.path(Math.min(1, e + .02), this.ahead)), e >= .98 && g.rotation.set(.9, i * Math.PI / 2, 0), g.rotateZ(Math.sin(e * Math.PI * 2) * .7 * i), g.scale.setScalar(1.5 * m(l((a - b.FOLD * .6) / .25))), Math.random() < .7 && t.fx.particles.emit(g.position, {
                count: 1,
                speed: .4,
                color: 16512742,
                life: .6,
                size: .16,
                gravity: 1,
                drag: 2
            })
        }
        this.landed && (this.cue(y.HIT + b.FOLD) && (t.audio.sfx(`pop`, .9, .8), t.audio.whoosh(), this.burst(this.v1.set(o, 1.3, .3), 16512742, 30, 5, .18, .7, 3)), this.cue(y.HIT + 1.1) && t.audio.sfx(`whoosh`, 1, .6), this.cue(y.HIT + b.OFF + .25) && (t.speech(`caster`, `NEXT!`), t.audio.sfx(`kaching`, .5, 1.2))), this.slamWord(this.gone, this.landed ? y.HIT + b.OFF : 99, y.END, this.endX - i * .6, 2.6, .8, -.07 * i), this.slamWord(this.next, this.landed ? y.HIT + b.OFF + .25 : y.HIT + .6, y.END, n.x + i * .9, 2.9, .8, .08 * i);
        let _ = (n.x + r.x) / 2;
        e < y.READ ? this.shot(r.x - i * 1.9, 1.7, 5.2, r.x + i * .1, 1.7, 0, 44, e < .2 ? 12 : 3) : e < y.STAMP ? this.shot(n.x + i * 1.3, 1.5, 3.4, n.x + i * .1, 1.55, 0, 40, 4, y.READ) : !this.landed || a < b.FOLD ? this.shot(_, 1.5, 6.6 - 1 * this.span(y.WIND, y.HIT), _ + i * .6, 1.4, 0, 48, 6, y.STAMP) : a < b.OFF ? this.shot((this.fromX + this.endX) / 2, 2, 8.8, g.position.x * .6 + (this.fromX + this.endX) * .2, .9 + g.position.y * .5, g.position.z * .3, 50, 5, y.HIT + b.FOLD) : this.shot(_, 1.8, 7.6, _, 1.3, 0, 44, 2.4)
    }
    finish(e, t, n) {
        if (e < b.FOLD) {
            let t = e / b.FOLD;
            this.at.set(this.fromX + this.f * .3 * f(t), .4 * t, 0), this.place(this.at.x, this.at.y, 0, t * t * 9, this.f * Math.sin(t * Math.PI) * .5), this.size(1 - .97 * t * t), this.targetPose = d(this.flinchPose(n * 2, 1), this.ballPose(n), t)
        } else this.path(l((e - b.FOLD) / (b.OFF - b.FOLD)), this.at), this.place(this.at.x, this.at.y, this.at.z), this.size(.001)
    }
    rest() {
        return this.endX
    }
    onLand() {
        let e = this.d,
            t = this.v1.set(e.target.x, .2, .2);
        e.audio.thud(), e.audio.sfx(`crunch`, .9), e.audio.sfx(`wrapper_crinkle`, .9, .8), e.fx.dust(t, 2), e.fx.shockwave(t, 16512742, .45, 1.4), this.burst(t, 16512742, 50, 7, .22, 1.1, 4), this.burst(t, 13964316, 16, 5, .14, .7, 4), e.cam.shake(.4, .35), e.arena.cheer(1.5)
    }
    onHit() {
        let e = this.d,
            t = this.v1.set(e.target.x, 1.3, .3);
        e.audio.sfx(`stamp_slam`, 1), e.audio.boom(), e.audio.slap();
        for (let n = 0; n < 3; n++) e.fx.shockwave(t, n === 1 ? 16777215 : 13964316, .4 + n * .15, .8 + n * .5, !0);
        e.fx.hitSpark(t, 1.6, !1, this.f), this.burst(t, 13964316, 50, 8, .15, .6, 5), e.flash(`rgba(255,70,70,0.6)`, 180), e.cam.shake(.6, .6), e.arena.cheer(1.4)
    }
};
export {
    C as TrumpVisaSuper
};