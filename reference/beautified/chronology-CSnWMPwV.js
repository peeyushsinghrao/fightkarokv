import {
    G as e,
    Q as t,
    W as n,
    dt as r,
    m as i
} from "./three-JO4bes34.js";
import {
    r as a
} from "./types-BcWGTVRW.js";
import {
    c as o,
    p as s,
    u as c
} from "./main-CCWTWGpF.js";
import {
    a as l,
    i as u,
    n as d,
    o as f
} from "./kit-B7mGv6-u.js";
var p = {
        ONE: 1,
        TWO: 1.8,
        THREE: 2.6,
        STOP: 3.3,
        CUT: 3.6,
        WIND: 4.4,
        HIT: 4.7,
        END: 7.3
    },
    m = .26,
    h = {
        GO: .3,
        SKID: .95,
        OFF: 1.6
    },
    g = 4.2,
    _ = {
        skyTop: 1181194,
        skyMid: 4853784,
        skyBottom: 14263361,
        fog: 5909024,
        sunColor: 16767392,
        hemiSky: 14727312,
        hemiGround: 1706504,
        sun: .95,
        hemi: .85,
        exposure: .98
    };

function v(e, t, n, r) {
    e.fillStyle = `#d9a441`, f(e, 0, 0, 768, 400, 34), e.fill();
    let i = e.createLinearGradient(0, 0, 0, 400);
    i.addColorStop(0, `#7a1420`), i.addColorStop(1, `#3d070e`), e.fillStyle = i, f(e, 12, 12, 744, 376, 26), e.fill(), e.fillStyle = `#d9a441`, e.beginPath(), e.arc(110, 200, 78, 0, Math.PI * 2), e.fill(), e.fillStyle = `#3d070e`, l(e, t, 110, 206, 120, 120), e.fillStyle = `#f3d9a0`, l(e, n, 470, 120, 500, 64), e.fillStyle = `#ffffff`, l(e, r, 470, 250, 510, 120)
}
var y = class extends d {
    constructor(o) {
        super(o, {
            hitAt: p.HIT,
            end: p.END,
            look: _,
            finishFor: h.OFF,
            slowFor: .45
        }), a(this, `steps`, []), a(this, `cuts`, []), a(this, `nums`, []), a(this, `clock`, void 0), a(this, `hand`, void 0), a(this, `veil`, void 0), a(this, `motes`, void 0), a(this, `shout`, void 0), a(this, `stopped`, void 0), a(this, `frozen`, null), a(this, `endX`, 0), this.steps.push(this.card(768, 400, 1.15, e => v(e, `1`, `PEHLE`, `AAP AAYE`))), this.steps.push(this.card(768, 400, 1.15, e => v(e, `2`, `PHIR`, `AAP BOLE`))), this.steps.push(this.card(768, 400, 1.15, e => v(e, `3`, `AB`, `AAP GAYE`)));
        let s = new i(2.3, .07, .03);
        for (let t = 0; t < 3; t++) {
            let r = this.add(new n(s, new e({
                color: 16767370,
                transparent: !0,
                toneMapped: !1,
                depthWrite: !1
            })));
            r.renderOrder = 6, this.cuts.push(r), this.nums.push(this.word(String(t + 1), `#ffffff`, 1.3, `#7a1420`))
        }
        this.clock = this.card(256, 256, 1.7, e => {
            e.fillStyle = `#f3ead2`, e.beginPath(), e.arc(128, 128, 116, 0, Math.PI * 2), e.fill(), e.strokeStyle = `#d9a441`, e.lineWidth = 14, e.stroke(), e.fillStyle = `#3d070e`;
            for (let t = 0; t < 12; t++) {
                let n = t / 12 * Math.PI * 2;
                e.fillRect(128 + Math.cos(n) * 92 - 5, 128 + Math.sin(n) * 92 - 5, 10, 10)
            }
        });
        let c = new t(.1, .62);
        c.translate(0, .31, 0), this.hand = this.add(new n(c, new e({
            color: 3999502,
            toneMapped: !1,
            depthWrite: !1,
            side: 2
        }))), this.hand.renderOrder = 6, this.veil = this.add(new n(new r(7, 20, 12), new e({
            color: 661030,
            transparent: !0,
            opacity: 0,
            side: 1,
            depthWrite: !1,
            fog: !1
        }))), this.veil.renderOrder = 3, this.motes = this.add(this.dots(110, 5.5, 13624575, .07, .45)), this.stopped = this.word(`TIME STOP`, `#cfe4ff`, .8, `#0a1626`), this.shout = this.word(`SAMJHE?`, `#ffd98a`, 1, `#3d070e`)
    }
    show(e) {
        let t = this.d,
            n = t.caster,
            r = t.target,
            i = this.f,
            a = e - p.HIT,
            s = this.struck ? this.fromX : r.x,
            l = e >= p.STOP && !this.struck;
        this.cue(.4) && t.speech(`caster`, `Aap chronology samajhiye.`), this.cue(p.THREE + .25) && t.speech(`target`, `Samajh gaya! Samajh gaya!`);
        for (let e = p.THREE + .1; e < p.STOP - .05; e += .2) this.cue(e) && t.audio.sfx(`tick`, .8, 1);
        this.cue(p.STOP) && (t.audio.snap(), t.audio.sfx(`time_stop`, 1), t.audio.hush(p.HIT - p.STOP, .12), t.fx.shockwave(this.v1.set(n.x + i * .5, 1.9, .3), 13624575, .7, 6, !0), t.flash(`rgba(190,220,255,0.45)`, 160)), this.cue(p.WIND) && t.speech(`caster`, `Samjhe?`), this.casterPose = e < p.STOP - .2 ? this.holdUpPose(e, c(this.span(.3, .6)) * (.8 + .2 * Math.sin(o((e - p.ONE) % .8 / .25) * Math.PI))) : e < p.WIND ? this.pointPose(e, c(this.span(p.STOP - .2, p.STOP))) : e < p.HIT + .6 ? this.holdUpPose(e, 1) : this.holdUpPose(e, 1 - this.span(p.END - .6, p.END)), this.struck || (e < p.STOP ? (this.targetPose = this.flinchPose(e, c(this.span(p.THREE, p.THREE + .3))), this.frozen = this.targetPose) : this.targetPose = this.frozen);
        let d = [p.ONE, p.TWO, p.THREE],
            f = (n.x + s) / 2;
        for (let r = 0; r < 3; r++) {
            let a = this.steps[r],
                c = p.CUT + r * m;
            if (a.visible = e >= d[r] && e < c + .34, this.cue(d[r]) && (t.audio.sfx(`frame_slam`, .8, 1 - r * .12), t.cam.shake(.1 + r * .08, .2), this.burst(this.v1.set(f + (r - 1) * 1.5 * i, 3, .3), 14263361, 16, 4, .12, .4, 2)), this.cue(c) && t.audio.sfx(`cutin_slash`, .75, 1.15 + r * .12), this.cue(c + .12) && t.audio.sfx(`tick`, .9, .6), !a.visible) continue;
            let h = o((e - d[r]) / .14),
                g = n.x + i * (.2 + r * .85),
                _ = 2.75 + r * .1;
            if (e < c) a.position.set(g, _ + (1 - h) * 2.5 + Math.sin(e * 2.2 + r) * (l ? 0 : .04), .3 + r * .05), this.face(a, (r - 1) * .04 * i), a.scale.setScalar(.6 + .4 * u(h)), this.underHud(a), this.fade(a, 1);
            else {
                let t = (e - c) / .3,
                    n = [-.5, .15, .75][r];
                a.position.set(g + (s + i * 2.6 - g) * t, _ + (1.2 + Math.sin(n) * .3 - _) * Math.min(1, t * 1.6), .3), a.rotation.set(Math.PI / 2 - .25, 0, n * i + t * .4 * i), a.scale.setScalar(1 - .35 * t), this.fade(a, (1 - t) / .25)
            }
        }
        for (let n = 0; n < 3; n++) {
            let r = this.cuts[n],
                l = p.CUT + n * m + .12;
            r.visible = e >= l && a < .12 + n * .08 && !(this.struck && !this.landed), r.visible && (r.position.set(s, [1.55, 1.15, .8][n], .35), r.rotation.z = [-.5, .15, .75][n] * i, r.scale.set(c(o((e - l) / .08)), 1 + (a > 0 ? 4 : Math.sin(e * 18 + n) * .25), 1), r.material.color.set(a > 0 ? 16777215 : 16767370), this.fade(r, 1));
            let u = this.nums[n],
                d = p.HIT + n * .085;
            if (this.landed && this.cue(d + 1e-4)) {
                let e = this.v1.set(s, [1.55, 1.15, .8][n], .3);
                t.fx.hitSpark(e, 1.2 + n * .3, !1, i), t.fx.shockwave(e, n === 2 ? 16777215 : 14263361, .4, 1.2 + n * .5, !0), this.burst(e, n % 2 ? 8000544 : 16767370, 30, 8, .14, .5, 2), t.audio.sfx(`frame_slam`, .9, .8 + n * .15), t.cam.shake(.3 + n * .15, .25)
            }
            this.slamWord(u, this.landed ? d : 99, d + .5, s + (n - 1) * .85, 2.5 + n % 2 * .5, .9, (n - 1) * .15)
        }
        let g = this.clock;
        if (g.visible = this.hand.visible = e >= p.THREE + .1 && a < .5, g.visible) {
            g.position.set(f, 3.9, -.8), this.face(g);
            let t = l ? 0 : Math.max(0, Math.sin(e * 31.4)) * .05;
            g.scale.setScalar(u(this.span(p.THREE + .1, p.THREE + .35)) * (1 + t) * (1 - this.span(p.HIT + .3, p.HIT + .5)) + .001), this.underHud(g), this.hand.position.copy(g.position);
            let n = Math.floor((Math.min(e, p.STOP) - p.THREE) / .2);
            this.face(this.hand, -n * (Math.PI / 6) - (a > 0 ? a * 40 : 0)), this.hand.scale.setScalar(g.scale.x), this.hand.translateZ(.01)
        }
        let _ = this.struck ? 1 - o(a / .12) : c(this.span(p.STOP, p.STOP + .15));
        this.veil.visible = this.motes.visible = _ > .01 && e >= p.STOP, this.veil.visible && (this.veil.position.set(f, 1, 0), this.fade(this.veil, .82 * _), this.motes.position.set(f, 2.2, .5), this.motes.material.opacity = _), this.slamWord(this.stopped, p.STOP + .05, p.CUT + .2, f, 2.4, 1.2, 0), this.slamWord(this.shout, this.landed ? p.HIT + h.SKID : 99, p.END, n.x + i * 1, 2.9, .8, .06 * i);
        let v = (n.x + r.x) / 2;
        if (e < p.ONE) this.shot(n.x + i * 1.5, 1.5, 3.6, n.x + i * .2, 1.6, 0, 42, e < .2 ? 12 : 4);
        else if (e < p.STOP) this.shot(f - i * .2, 2, 7.6, f + i * .2, 2.3, 0, 46, 4, p.ONE);
        else if (this.struck) !this.landed || a < h.GO ? this.shot(s - i * 1.6, 1.3, 5, s + i * .2, 1.4, 0, 48, 9) : a < h.OFF ? this.shot(this.endX + i * .6, .7, 4.6, r.x + (this.targetTf ? this.targetTf.x - r.x : 0), .7, 0, 50, 7, p.HIT + h.GO) : this.shot(v, 1.8, 7.8, v, 1.4, 0, 44, 2.4);
        else {
            let e = -.75 + 1.25 * c(this.span(p.STOP, p.HIT));
            this.shot(s + Math.sin(e) * 5.2 * i, 1.5 + .5 * this.span(p.STOP, p.HIT), Math.cos(e) * 5.2, s - i * .3, 1.5, 0, 46, 5)
        }
    }
    finish(e, t, n) {
        let r = this.d,
            i = this.f;
        if (e < h.GO) {
            this.endX = Math.max(-5.8, Math.min(5.8, this.fromX + i * g));
            let t = Math.sin(e * 70);
            this.place(this.fromX + i * e * .6 + t * .05, .05, 0, 0, i * t * .25), this.targetPose = this.flinchPose(n * 3, 1);
            return
        }
        let a = this.fromX + i * .18;
        if (e < h.SKID) {
            let t = (e - h.GO) / (h.SKID - h.GO),
                o = a + (this.endX - i * 1.1 - a) * (1 - (1 - t) ** 1.5);
            this.place(o, .5 + Math.sin(t * Math.PI) * .7, 0, 0, -i * (.9 + t * .67)), this.targetPose = s(this.tumblePose(n), this.lyingPose(n), t), Math.random() < .7 && r.fx.particles.emit(this.v1.set(o, 1, .1), {
                count: 1,
                speed: .5,
                color: 16767370,
                life: .4,
                size: .2,
                gravity: 0,
                drag: 2
            });
            return
        }
        let o = (e - h.SKID) / (h.OFF - h.SKID),
            l = this.endX - i * 1.1 * (1 - c(o));
        this.cue(p.HIT + h.SKID) && (r.audio.thud(), r.cam.shake(.35, .3), r.fx.shockwave(this.v1.set(l, .05, .1), 14207144, .4, 1.3)), this.place(l, 0, 0, 0, 0), this.targetPose = this.lyingPose(n, .04 * (1 - o)), o < .8 && Math.random() < .3 && r.fx.dust(this.v1.set(l - i * .5, .05, .1), .35)
    }
    rest() {
        return this.endX
    }
    onLand() {}
    onHit(e) {
        let t = this.d,
            n = this.v1.set(t.target.x, 1.2, .2);
        t.audio.snap(), t.audio.sfx(`tick`, 1, 1.4), t.audio.boom(), e && t.audio.sfx(`cutin_slash`, .9, .8), t.fx.shockwave(n, 16777215, .5, 2.4, !0), t.flash(`rgba(255,235,190,0.85)`, 200), t.cam.shake(.5, .5), t.arena.cheer(1.4)
    }
};
export {
    y as AmitChronologySuper
};