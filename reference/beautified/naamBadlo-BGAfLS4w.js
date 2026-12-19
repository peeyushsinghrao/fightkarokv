import {
    G as e,
    N as t,
    W as n,
    w as r,
    xt as i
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
    o as f,
    s as p
} from "./kit-B7mGv6-u.js";
var m = {
        NEW: 1.3,
        CRACK: 2.85,
        HIT: 3.2,
        END: 5.85
    },
    h = {
        UP: .8,
        SPIN: 1.7,
        OFF: 2.1
    },
    g = 2.3,
    _ = {
        skyTop: 14239759,
        skyMid: 16751164,
        skyBottom: 16770984,
        fog: 16758891,
        sunColor: 16773314,
        hemiSky: 16769712,
        hemiGround: 5909772,
        sun: 1.2,
        hemi: .95,
        exposure: 1.02
    };

function v(e, t, n) {
    e.fillStyle = `#16120a`, f(e, 0, 0, 1024, 400, 30), e.fill(), e.fillStyle = `#ffd21f`, f(e, 16, 16, 992, 368, 20), e.fill(), e.fillStyle = `#16120a`, l(e, t, 512, 170, 920, 170), e.fillRect(120, 268, 784, 6), l(e, n, 512, 326, 900, 52, `Arial, sans-serif`)
}
var y = class extends d {
    constructor(o) {
        super(o, {
            hitAt: m.HIT,
            end: m.END,
            look: _,
            finishFor: h.OFF,
            slowFor: .2,
            slows: [
                [m.HIT + h.UP + .1, m.HIT + h.UP + .34, .25]
            ]
        }), a(this, `old`, new t), a(this, `fresh`, new t), a(this, `letters`, []), a(this, `funnel`, new t), a(this, `shout`, void 0), a(this, `at`, new i);
        let s = p(3815994, .1, .8),
            c = e => {
                for (let t of [-1.1, 1.1]) {
                    let i = new n(new r(.06, .06, 2.4, 8), s);
                    i.position.set(t, 1.2, -.03), e.add(i)
                }
            },
            u = this.card(1024, 400, 1.15, e => v(e, this.foe, `samudra tal se oonchai: bahut kam`));
        u.visible = !0, u.position.y = 2.75, this.old.add(u), c(this.old), this.add(this.old);
        let d = this.card(1024, 400, 1.3, e => v(e, `HAAR-PUR JN.`, `pehle: ${this.foe}`));
        d.visible = !0, d.position.y = 2.8, this.fresh.add(d), c(this.fresh), this.add(this.fresh);
        let g = this.foe.toUpperCase().replace(/[^A-Z0-9]/g, ``).slice(0, 9) || `NAAM`;
        for (let e of g) this.letters.push(this.card(128, 128, .5, t => {
            t.fillStyle = `#16120a`, f(t, 4, 4, 120, 120, 14), t.fill(), t.fillStyle = `#ffd21f`, f(t, 12, 12, 104, 104, 9), t.fill(), t.fillStyle = `#16120a`, l(t, e, 64, 68, 96, 92)
        }));
        for (let t = 0; t < 2; t++) {
            let i = new r(1.5 - t * .5, .28 - t * .1, 4.6, 18, 5, !0);
            i.translate(0, 2.3, 0);
            let a = new n(i, new e({
                color: t ? 16773314 : 14262874,
                transparent: !0,
                opacity: 0,
                side: 2,
                depthWrite: !1,
                wireframe: t === 1
            }));
            this.funnel.add(a)
        }
        this.add(this.funnel), this.shout = this.word(`NAAM BADAL GAYA!`, `#ffd21f`, .8, `#16120a`)
    }
    show(e) {
        let t = this.d,
            n = t.caster,
            r = t.target,
            i = this.f,
            a = e - m.HIT,
            s = this.struck ? this.fromX : r.x,
            l = this.landed;
        this.cue(.6) && t.speech(`caster`, `Yeh naam theek nahi hai. Badal do!`), this.cue(m.NEW) && t.audio.sfx(`winter_wind`, .7), this.cue(m.NEW + .5) && t.audio.sfx(`metal_creak`, .7), this.cue(2.1) && t.speech(`target`, `Arre! Mera naam toh rehne do!`), this.cue(m.CRACK) && (t.audio.sfx(`ice_crack`, .9), t.audio.hush(m.HIT - m.CRACK - .05, .2));
        let d = u(this.span(.15, .55)),
            f = this.span(m.NEW, m.HIT),
            p = this.old;
        if (p.visible = e > .15 && !(l && a > .02) && e < m.END - .05, p.position.set(s + i * .2 + Math.sin(e * 63) * .04 * f, Math.abs(Math.sin(e * 41)) * .05 * f, -.9), p.scale.set(1, Math.max(.01, d) * (1 - this.span(m.END - .3, m.END - .05)), 1), p.rotation.set(0, 0, Math.sin(e * 40) * (.02 * (1 - this.span(.55, .9)) + .06 * f)), e > m.NEW && !this.struck && Math.random() < .3 + f * .5) {
            let e = Math.random() * Math.PI * 2;
            t.fx.particles.emit(this.v1.set(s + Math.cos(e) * 1.6, .2 + Math.random() * f * 2, Math.sin(e) * 1.2), {
                count: 1,
                speed: 3,
                color: 15319178,
                life: .5,
                size: .2,
                gravity: -1,
                drag: 1,
                dir: this.v2.set(-Math.sin(e), .3, Math.cos(e)),
                spread: .2
            })
        }
        let g = l && a < h.SPIN ? Math.sin(e * 12) * .15 : 0;
        this.casterPose = e < m.NEW ? this.pointPose(e, c(this.span(.3, .6))) : e < m.HIT + h.SPIN ? this.armsUpPose(e + g, c(this.span(m.NEW, m.NEW + .3)), .5 + g) : this.pointPose(e, 1 - this.span(m.END - .4, m.END)), !this.struck && e > m.NEW + .3 && (this.targetPose = this.coverPose(e, c(this.span(m.NEW + .3, m.NEW + .7))));
        let _ = l ? Math.min(o(a / .25), 1 - o((a - h.SPIN) / .3)) : 0,
            v = this.funnel;
        if (v.visible = _ > .01, v.visible) {
            v.position.set(s + Math.sin(e * 5) * .12, 0, Math.cos(e * 4) * .1), v.scale.set(.5 + .5 * _, 1, .5 + .5 * _), v.children.forEach((t, n) => {
                t.rotation.y = e * (n ? -14 : 9), t.rotation.z = Math.sin(e * 6 + n) * .05, this.fade(t, _ * (n ? .4 : .16))
            });
            for (let n = 0; n < 2; n++) {
                let r = e * 11 + n * Math.PI,
                    i = Math.random();
                t.fx.particles.emit(this.v1.set(s + Math.cos(r) * (.3 + i * 1.2), i * 4.4, Math.sin(r) * (.3 + i * 1.2)), {
                    count: 1,
                    speed: 2.5,
                    color: 15319178,
                    life: .45,
                    size: .26,
                    gravity: -2,
                    drag: 1,
                    dir: this.v2.set(-Math.sin(r), .2, Math.cos(r)),
                    spread: .2
                })
            }
        }
        l && (this.cue(m.HIT + .1) && t.audio.sfx(`winter_wind`, 1, 1.3), this.cue(m.HIT + h.UP) && t.audio.whoosh(), this.cue(m.HIT + h.SPIN) && t.audio.sfx(`poof`, .9));
        let y = this.letters.length;
        for (let t = 0; t < y; t++) {
            let n = this.letters[t];
            if (n.visible = this.struck && a > .02 && e < m.END - .05, !n.visible) continue;
            let r = this.v1.set(s + i * .2 + (t - (y - 1) / 2) * .3, 2.8, -.85);
            if (!l) {
                let i = a;
                n.position.set(r.x, Math.max(.2, r.y - i * i * 6 * (.7 + t % 3 * .2)), r.z), this.face(n, i * (t % 2 ? 3 : -3)), this.fade(n, (m.END - e) / .3);
                continue
            }
            let u = Math.PI * 2 / y * t * 2.4 + a * (9 + t % 3),
                d = (t / y + a * .55) % 1,
                f = .5 + d * 1;
            if (this.v2.set(s + Math.cos(u) * f, .4 + d * 3.8, Math.sin(u) * f), a < h.SPIN) n.position.lerpVectors(r, this.v2, c(o(a / .3)));
            else {
                let e = a - h.SPIN;
                n.position.set(this.v2.x + Math.cos(u) * e * 2.2, Math.max(.15, this.v2.y + e * 1.5 - e * e * 9), this.v2.z + Math.sin(u) * e * 1.2)
            }
            this.face(n, u * 1.3), n.scale.setScalar(1 + .3 * Math.sin(u)), this.fade(n, (m.END - e) / .3)
        }
        let b = this.fresh,
            x = l ? u(o((a - h.SPIN - .15) / .35)) : 0;
        b.visible = l && a > h.SPIN + .15 && e < m.END, b.visible && (b.position.set(this.rest() + i * .1, -3.6 * (1 - x), -.9), b.scale.setScalar(1 - this.span(m.END - .2, m.END) * .99), x < 1 && Math.random() < .8 && t.fx.dust(this.v1.set(b.position.x + (Math.random() - .5) * 2.2, .05, -.8), .4)), l && this.cue(m.HIT + h.SPIN + .15) && t.audio.sfx(`rumble`, .9), l && this.cue(m.HIT + h.SPIN + .45) && (t.audio.sfx(`frame_slam`, 1), t.audio.sfx(`bell_ding`, .6), t.cam.shake(.3, .3)), this.slamWord(this.shout, l ? m.HIT + h.SPIN + .45 : 99, m.END, this.rest() - i * 2, 2.5, .9, .05 * i);
        let S = (n.x + r.x) / 2;
        e < m.NEW ? this.shot(r.x - i * 1.6, 1.8, 5.4, r.x + i * .1, 2, 0, 44, e < .2 ? 12 : 3) : l ? a < h.SPIN ? this.shot(s - i * 1.2, .7 + .5 * o(a / h.UP), 5.6, s, 1.6 + 1 * o(a / h.UP), 0, 54, 6, m.HIT + .05) : this.shot(this.rest() - i * .8, 1.6, 6.6, this.rest(), 1.7, 0, 46, 4) : this.shot(S + i * .6, 1.5, 6.6 - .8 * f, S + i * .8, 1.8, 0, 48, 4, m.NEW)
    }
    finish(e, t, n) {
        if (e < h.SPIN) {
            let t = o(e / h.UP),
                r = g * c(t) + Math.sin(n * 7) * .12;
            this.at.set(this.fromX + Math.cos(n * 9) * .25 * t, r, Math.sin(n * 9) * .25 * t), this.place(this.at.x, this.at.y, this.at.z, e * e * 14, Math.sin(n * 5) * .5 * t), this.targetPose = this.tumblePose(n);
            return
        }
        let r = (e - h.SPIN) / (h.OFF - h.SPIN),
            i = this.fromX + (this.rest() - this.fromX) * r;
        this.place(i, g * (1 - r * r), 0, (1 - r) * 3, 0), this.targetPose = s(this.tumblePose(n), this.lyingPose(n), r)
    }
    rest() {
        return this.fromX + this.f * .7
    }
    onHit(e) {
        let t = this.d,
            n = this.v1.set(t.target.x + this.f * .2, 2.6, -.5);
        t.audio.sfx(`crate_crash`, 1), t.audio.sfx(`metal_crunch`, .6), t.audio.boom();
        for (let e = 0; e < 3; e++) t.fx.shockwave(n, e === 1 ? 16777215 : 16765471, .4 + e * .15, .8 + e * .5, !0);
        this.burst(n, 16765471, 60, 8, .15, .6, 5), this.burst(n, 1446410, 30, 6, .18, .8, 5), e && t.fx.dust(this.v2.set(t.target.x, .05, .1), 2), t.flash(`rgba(255,225,120,0.65)`, 180), t.cam.shake(.6, .6), t.arena.cheer(1.4)
    }
};
export {
    y as YogiNaamSuper
};