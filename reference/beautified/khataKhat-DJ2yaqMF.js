import {
    G as e,
    N as t,
    W as n,
    at as r,
    dt as i,
    m as a,
    xt as o
} from "./three-JO4bes34.js";
import {
    r as s
} from "./types-BcWGTVRW.js";
import {
    c,
    l,
    p as u,
    u as d
} from "./main-CCWTWGpF.js";
import {
    a as f,
    i as p,
    n as m,
    o as h,
    r as g,
    s as _
} from "./kit-B7mGv6-u.js";
var v = {
        CARDS: 1.3,
        BIG: 4.2,
        WIND: 4.75,
        HIT: 5,
        END: 8.4
    },
    y = {
        IN: .6,
        OUT: 1.5,
        OFF: 2.4
    },
    b = 3.7,
    x = [1.3, 1.8, 2.25, 2.65, 3, 3.3, 3.55, 3.75, 3.92],
    S = .34,
    C = {
        skyTop: 737198,
        skyMid: 4033535,
        skyBottom: 13165823,
        fog: 8369407,
        sunColor: 16777215,
        hemiSky: 13624575,
        hemiGround: 2375790,
        sun: 1.1,
        hemi: 1,
        exposure: 1.02
    };

function w(e, t, n) {
    e.shadowColor = `rgba(0,20,60,0.35)`, e.shadowBlur = 14, e.shadowOffsetY = 6, e.fillStyle = `#ffffff`, h(e, 14, 12, 484, 132, 30), e.fill(), e.shadowColor = `transparent`, e.fillStyle = `#17b26a`, e.beginPath(), e.arc(82, 78, 44, 0, Math.PI * 2), e.fill(), e.strokeStyle = `#ffffff`, e.lineWidth = 12, e.lineCap = `round`, e.lineJoin = `round`, e.beginPath(), e.moveTo(60, 80), e.lineTo(76, 96), e.lineTo(106, 62), e.stroke(), e.fillStyle = `#0d1b3d`, e.font = `bold 54px ${g}`, e.textAlign = `left`, e.textBaseline = `middle`, e.fillText(t, 146, 62), e.fillStyle = `#5a6a8a`, e.font = `bold 26px Arial, sans-serif`, e.fillText(n, 148, 112)
}

function T(e, t, n, r, i, a) {
    let o = e.createLinearGradient(0, 0, 0, 480);
    o.addColorStop(0, i), o.addColorStop(1, a), e.fillStyle = o, e.fillRect(0, 0, 256, 480), e.fillStyle = `#ffffff`, f(e, t, 128, 92, 224, 38), e.beginPath(), e.arc(128, 250, 76, 0, Math.PI * 2), e.fill(), e.fillStyle = a, f(e, r, 128, 256, 120, 104), e.fillStyle = `#ffffff`, f(e, n, 128, 404, 224, 34)
}
var E = class extends m {
    constructor(c) {
        super(c, {
            hitAt: v.HIT,
            end: v.END,
            look: C,
            finishFor: y.OFF,
            slowFor: .2,
            slows: [
                [v.HIT + y.OUT, v.HIT + y.OUT + .22, .28]
            ]
        }), s(this, `phone`, new t), s(this, `phoneB`, new t), s(this, `sending`, void 0), s(this, `got`, void 0), s(this, `bolt`, void 0), s(this, `box`, new t), s(this, `ring`, void 0), s(this, `notes`, []), s(this, `stuck`, []), s(this, `shout`, void 0), s(this, `hand`, new o), s(this, `chest`, new o), s(this, `v4`, new o), s(this, `lastDing`, -1), s(this, `pa`, 0), s(this, `pb`, 0);
        let l = () => new n(new a(.62, 1.12, .07), _(1053468, .1, .35)),
            u = this.card(256, 480, 1.02, e => T(e, `KHATA-KHAT PAY`, `SEND`, `₹`, `#2e9bff`, `#0b3fae`));
        u.visible = !0, u.position.z = .04, this.sending = this.card(256, 480, 1.02, e => T(e, `SENDING…`, this.foe, `➜`, `#ffb347`, `#d9480f`)), this.sending.position.z = .045, this.phone.add(l(), u, this.sending), this.add(this.phone);
        let d = this.card(256, 480, 1.02, e => T(e, `WAITING…`, `khata-khat`, `₹`, `#5a6a8a`, `#24304e`));
        d.visible = !0, d.position.z = .04, this.got = this.card(256, 480, 1.02, e => T(e, `RECEIVED`, this.foe, `✔`, `#3ddc84`, `#0f8a4a`)), this.got.position.z = .045, this.phoneB.add(l(), d, this.got), this.add(this.phoneB), this.bolt = this.add(new n(new i(.55, 14, 10), new e({
            color: 16777215,
            toneMapped: !1,
            fog: !1
        })));
        let f = new n(new a(.5, .44, .34), _(1911378, .3)),
            p = this.card(128, 128, .36, e => {
                e.fillStyle = `#0d1530`, e.beginPath(), e.arc(64, 64, 58, 0, Math.PI * 2), e.fill(), e.fillStyle = `#7fd0ff`;
                for (let t = 22; t < 110; t += 14)
                    for (let n = 22; n < 110; n += 14) Math.hypot(n - 64, t - 64) < 50 && e.fillRect(n, t, 5, 5)
            });
        p.visible = !0, p.position.z = .18, this.box.add(f, p), this.add(this.box), this.ring = this.add(new n(new r(.42, .5, 36), new e({
            color: 10477823,
            transparent: !0,
            opacity: 0,
            blending: 2,
            depthWrite: !1,
            side: 2
        })));
        let m = [`khata-khat · abhi abhi`, `taka-tak · abhi abhi`, `fata-fat · abhi abhi`];
        for (let e = 0; e < x.length; e++) this.notes.push(this.card(512, 156, .36, t => w(t, `₹8,500 received`, m[e % 3]))), this.stuck.push(new o(e * 37 % 9 / 9 - .5, .75 - e * 53 % 10 / 10 * 1.3, .34 + e * .012));
        this.shout = this.word(`KHATA-KHAT!`, `#ffe066`, 1, `#0b2a6e`)
    }
    show(e, t) {
        let n = this.d,
            r = n.caster,
            i = n.target,
            a = this.f,
            o = e - v.HIT,
            s = this.struck ? this.fromX : i.x;
        this.struck || (this.pa = Math.max(-5.7, Math.min(5.7, s + a * 1.7)), this.pb = Math.max(-5.7, Math.min(5.7, r.x - a * 3.3)));
        let u = this.pa,
            f = this.pb;
        this.cue(.55) && n.speech(`caster`, `Khata-khat, khata-khat, khata-khat!`), this.cue(3.05) && n.speech(`target`, `Bhai, notification band kar!`), this.cue(v.BIG) && (n.popup(`SCAN & PAY!`, this.v1.set(s, 3.4, .5), `#ffe066`), n.audio.whoosh(), n.audio.hush(v.HIT - v.BIG - .1, .25)), this.cue(v.BIG + .45) && (n.audio.thud(), n.cam.shake(.3, .3), n.fx.dust(this.v1.set(u, .05, -.4), 1.5)), this.cue(v.WIND) && n.audio.sfx(`suck`, .9);
        let m = d(this.span(.1, .5)),
            h = e > v.CARDS && e < v.BIG ? Math.sin(e * 22) * .12 : 0;
        this.casterPose = e < v.BIG ? this.holdUpPose(e + h, m) : e < v.HIT + y.IN ? this.pointPose(e, d(this.span(v.BIG, v.BIG + .2))) : this.armsUpPose(e, Math.min(d(this.span(v.HIT + y.IN, v.HIT + y.IN + .3)), 1 - this.span(v.END - .6, v.END)), .5), n.casterRig.handWorld(`r`, this.hand);
        let g = this.span(v.BIG, v.BIG + .45),
            _ = this.span(v.HIT + y.OUT + .3, v.HIT + y.OUT + .7),
            C = this.phone;
        C.visible = _ < 1 && !(this.struck && !this.landed && o > .5);
        let w = this.landed && o < y.OUT ? Math.sin(e * 70) * .03 : 0;
        this.v2.set(this.hand.x + a * .1, this.hand.y + .42, this.hand.z + .2), this.v4.set(u + w, 2.1220000000000003 - _ * 5, -.45), C.position.lerpVectors(this.v2, this.v4, l(g)), C.position.y += Math.sin(g * Math.PI) * 1.6, C.rotation.set(0, a * .35 - a * .85 * g + Math.sin(g * Math.PI) * 5, (-a * .12 + h * .3) * (1 - g) + w), C.scale.setScalar(Math.max(.001, p(this.span(.1, .45)) * (1 + 2.7 * d(g)))), this.sending.visible = this.landed && o > .05;
        let T = this.phoneB,
            E = p(this.span(v.HIT + .15, v.HIT + .55)),
            D = this.span(v.END - .9, v.END - .4);
        if (T.visible = this.landed && o > .15 && D < 1, T.visible) {
            let e = o - y.OUT,
                t = e >= 0 ? Math.sin(e * 40) * .06 * Math.exp(-e * 5) : 0;
            T.position.set(f, 2.1220000000000003 - (1 - E) * 5 - D * 5, -.45), T.rotation.set(0, a * .5, t), T.scale.setScalar(b * (1 + t)), this.got.visible = e >= 0
        }
        this.landed && this.cue(v.HIT + .15) && n.audio.sfx(`pop`, .8, .6);
        let O = this.bolt;
        if (O.visible = this.landed && o >= y.IN && o < y.OUT, O.visible) {
            let t = l((o - y.IN) / (y.OUT - y.IN));
            O.position.set(u + (f - u) * t, 2.2 + Math.sin(t * Math.PI) * 2.4, -.3 + Math.sin(t * Math.PI) * .8), O.scale.setScalar(1 + Math.sin(e * 60) * .2), n.fx.particles.emit(O.position, {
                count: 5,
                speed: 1.4,
                color: Math.random() < .5 ? 16766282 : 16777215,
                life: .7,
                size: .34,
                gravity: 2,
                drag: 1.5
            })
        }
        if (this.landed && this.cue(v.HIT + y.IN) && (n.audio.sfx(`upi_ding`, .9, 1.3), n.audio.whoosh(), n.flash(`rgba(160,220,255,0.5)`, 120), this.burst(this.v1.set(u, 2.1, 0), 10477823, 40, 7, .14, .5, 1)), this.landed && this.cue(v.HIT + y.OUT)) {
            let e = this.v1.set(f, 2, 0);
            n.audio.sfx(`kaching`, 1), n.audio.sfx(`coins`, .9), n.audio.sfx(`upi_ding`, 1, .62), n.audio.boom();
            for (let t = 0; t < 3; t++) n.fx.shockwave(e, t === 1 ? 16777215 : 4054148, .4 + t * .15, 1 + t * .5, !0);
            this.burst(e, 16766282, 80, 9, .17, .9, 7), n.flash(`rgba(200,255,220,0.7)`, 180), n.cam.shake(.5, .5), n.arena.cheer(1.6)
        }
        let k = e - this.lastDing;
        this.box.visible = e > .3 && e < v.END - .2, this.box.position.set(r.x - a * .75, .22 + Math.max(0, .22 * Math.sin(c(k / .22) * Math.PI)), .9), this.box.rotation.y = a * .4, this.box.scale.setScalar(p(this.span(.3, .6))), this.ring.visible = k < .4, this.ring.visible && (this.ring.position.copy(this.box.position), this.ring.position.y += .1, this.face(this.ring), this.ring.scale.setScalar(.6 + k * 5), this.fade(this.ring, .8 * (1 - k / .4))), n.targetRig.chestWorld(this.chest), this.struck || (this.targetPose = e < v.BIG ? this.flinchPose(e, this.span(v.CARDS + .3, v.CARDS + .9)) : this.coverPose(e, d(this.span(v.BIG, v.BIG + .3))));
        for (let t = 0; t < this.notes.length; t++) {
            let r = this.notes[t],
                i = x[t];
            if (r.visible = e >= i && o < .35, this.cue(i) && n.audio.sfx(`khat`, .5, .9 + t * .05), this.cue(i + S) && (this.lastDing = e, n.audio.sfx(`upi_ding`, .7, 1 + t * .045), this.burst(this.v1.copy(this.chest).add(this.stuck[t]), 10477823, 8, 2.5, .1, .3, 1), n.cam.shake(.03, .08)), !r.visible) continue;
            let s = c((e - i) / S);
            if (this.v1.copy(this.chest).add(this.stuck[t]), r.position.lerpVectors(e < v.BIG ? C.position : this.v2, this.v1, l(s)), r.position.y += Math.sin(s * Math.PI) * .7, this.face(r, (1 - s) * a * 2.5 + (t % 2 ? .12 : -.1)), r.scale.setScalar(.25 + .75 * s + (s >= 1 ? Math.max(0, .25 - (e - i - S)) : 0)), o > 0) {
                let e = c(o / .35);
                r.position.lerp(this.v4.set(u, 2.1, -.3), e * e), r.scale.multiplyScalar(1 - e)
            }
        }
        if (e >= v.WIND && o < y.IN && (this.landed || !this.struck) && Math.random() < .8) {
            let e = Math.random() * Math.PI * 2;
            n.fx.particles.emit(this.v1.set(u + Math.cos(e) * 2.4, 2.1 + Math.sin(e) * 2.2, .4), {
                count: 1,
                speed: 6,
                color: 10477823,
                life: .3,
                size: .12,
                gravity: 0,
                drag: .5,
                dir: this.v4.set(-Math.cos(e), -Math.sin(e), -.2),
                spread: .1
            })
        }
        this.slamWord(this.shout, this.landed ? v.HIT + y.OUT + .1 : 99, v.END - .3, f + a * 1.2, 3.2, .9, -.06 * a), this.landed && o >= y.OUT && o < y.OFF + .3 && Math.random() < .6 && this.burst(this.v1.set(f + a * (.2 + Math.random() * 1.4), 3.4, .3), 16766282, 3, 1.2, .16, .9, 9);
        let A = (r.x + i.x) / 2,
            j = (u + f) / 2;
        e < v.CARDS ? this.shot(r.x + a * 1.5, 1.45, 3.7, r.x + a * .15, 1.6, 0, 42, e < .2 ? 12 : 4) : e < v.BIG ? this.shot(A + a * .9, 1.7, 6.2 - .9 * this.span(v.CARDS, v.BIG), A + a * .5, 1.35, 0, 44, 3, v.CARDS) : !this.landed || o < y.IN ? this.shot(s - a * 2, 1.5, 6 - .8 * this.span(v.HIT, v.HIT + y.IN), s + a * .7, 1.9, 0, 50, 6, v.BIG) : o < y.OUT ? this.shot(j, 2.3, 11.4, j, 2.5, 0, 52, 7, v.HIT + y.IN) : o < y.OFF + .4 ? this.shot(f + a * 2.8, 1.3, 5.8, f + a * .7, 1.7, 0, 50, 7, v.HIT + y.OUT) : this.shot(A, 1.8, 7.8, A, 1.3, 0, 44, 2.2)
    }
    finish(e, t, n) {
        let r = this.f,
            i = this.pa,
            a = this.pb;
        if (e < y.IN) {
            let t = (e / y.IN) ** 2;
            this.place(this.fromX + (i - this.fromX) * t, .1 + 1.6 * t, -.3 * t, t * 9, r * t * 3), this.size(1 - .94 * t), this.targetPose = this.tumblePose(n * 1.5);
            return
        }
        if (e < y.OUT) {
            this.place(a, 2, -.3), this.size(.001);
            return
        }
        let o = (e - y.OUT) / (y.OFF - y.OUT),
            s = this.rest();
        this.place(a + (s - a) * d(o), 1.9 * (1 - o * o) + Math.sin(o * Math.PI) * .9, -.3 * (1 - o), 0, -r * (1 - d(o)) * Math.PI * 2), this.size(.1 + .9 * d(c(o / .35))), this.targetPose = u(this.tumblePose(n), this.lyingPose(n), c((o - .55) / .45))
    }
    rest() {
        return this.pb + this.f * 1.5
    }
    onHit(e) {
        let t = this.d,
            n = this.v1.set(t.target.x, 1.2, .3);
        t.audio.sfx(`upi_ding`, 1, .8), t.audio.sfx(`khat`, 1, .7), t.audio.boom(), e && t.audio.sfx(`suck`, 1, 1.3);
        for (let e = 0; e < 3; e++) t.fx.shockwave(n, 10477823, .4 + e * .15, .9 + e * .5, !0);
        this.burst(n, 16777215, 30, 6, .12, .5, 2), t.flash(`rgba(220,238,255,0.75)`, 200), t.cam.shake(.5, .55), t.arena.cheer(1.3)
    }
};
export {
    E as RahulKhataKhatSuper
};