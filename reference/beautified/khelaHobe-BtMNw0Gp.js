import {
    G as e,
    N as t,
    S as n,
    W as r,
    w as i,
    xt as a
} from "./three-JO4bes34.js";
import {
    r as o
} from "./types-BcWGTVRW.js";
import {
    _ as s,
    c,
    d as l,
    f as u,
    g as d,
    h as f,
    l as p,
    p as m,
    u as h
} from "./main-CCWTWGpF.js";
import {
    a as g,
    i as _,
    n as v,
    o as y,
    s as b
} from "./kit-B7mGv6-u.js";
var x = {
        DANCE: .9,
        STEP: 3.5,
        KICK: 4,
        HIT: 4.3,
        END: 7.6
    },
    S = {
        NET: .55,
        DEEP: 1.25,
        SNAP: 1.5,
        OFF: 2.3
    },
    C = 3.4,
    w = 2.5,
    T = 2.6,
    E = {
        skyTop: 266782,
        skyMid: 866890,
        skyBottom: 4116366,
        fog: 1722954,
        sunColor: 15794165,
        hemiSky: 13628902,
        hemiGround: 666136,
        sun: 1.2,
        hemi: 1,
        exposure: 1.03
    },
    D = class extends v {
        constructor(s) {
            super(s, {
                hitAt: x.HIT,
                end: x.END,
                look: E,
                finishFor: S.OFF,
                slowFor: .3,
                slows: [
                    [x.HIT + S.DEEP - .12, x.HIT + S.DEEP + .08, .22]
                ]
            }), o(this, `goal`, new t), o(this, `net`, void 0), o(this, `sock`, void 0), o(this, `ball`, void 0), o(this, `flame`, void 0), o(this, `board`, void 0), o(this, `shout`, void 0), o(this, `foot`, new a), o(this, `chest`, new a), o(this, `at`, new a), o(this, `goalX`, void 0), o(this, `lastTap`, -1), this.goalX = Math.max(-4.4, Math.min(4.4, s.target.x + this.f * 1.7));
            let c = b(16777215, .5, .4),
                l = new i(.07, .07, w, 10);
            for (let e of [-3.4 / 2, C / 2]) {
                let t = new r(l, c);
                t.position.set(0, w / 2, e), this.goal.add(t)
            }
            let u = new r(new i(.07, .07, 3.54, 10), c);
            u.rotation.x = Math.PI / 2, u.position.y = w, this.goal.add(u), this.net = this.card(512, 384, w, e => {
                e.strokeStyle = `rgba(255,255,255,0.75)`, e.lineWidth = 3;
                for (let t = 0; t <= 512; t += 32) e.beginPath(), e.moveTo(t, 0), e.lineTo(t, 384), e.stroke();
                for (let t = 0; t <= 384; t += 32) e.beginPath(), e.moveTo(0, t), e.lineTo(512, t), e.stroke()
            }), this.net.visible = !0, this.net.renderOrder = 1, this.net.rotation.y = Math.PI / 2, this.net.scale.x = C / (w * 512 / 384), this.net.position.set(this.f * .9, w / 2, 0), this.goal.add(this.net);
            let d = new n(1, 1, 14, 7, !0);
            d.translate(0, -.5, 0), d.rotateZ(this.f * Math.PI / 2), this.sock = new r(d, new e({
                color: 16777215,
                wireframe: !0,
                transparent: !0,
                opacity: .8,
                toneMapped: !1
            })), this.sock.position.set(this.f * .9, w / 2, 0), this.sock.visible = !1, this.goal.add(this.sock), this.add(this.goal), this.flame = this.emoji(`🔥`, .9), this.flame.renderOrder = 7, this.ball = this.emoji(`⚽`, .5), this.ball.renderOrder = 8, this.board = this.card(1024, 256, .85, e => {
                e.fillStyle = `#0a1a14`, y(e, 0, 0, 1024, 256, 36), e.fill(), e.strokeStyle = `#3ecf8e`, e.lineWidth = 8, y(e, 10, 10, 1004, 236, 28), e.stroke(), e.fillStyle = `#ffffff`, g(e, this.me, 215, 132, 330, 60), g(e, this.foe, 809, 132, 330, 60), e.fillStyle = `#ffe066`, g(e, `1 - 0`, 512, 132, 190, 100)
            }), this.shout = this.word(`GOOOAL!`, `#ffe066`, 1.15, `#0a3a24`)
        }
        kickPose(e, t, n) {
            let r = f(e, this.d.caster.char.id),
                i = s(r, {
                    rootY: -.05,
                    ...u(-.05, .25, -.35, 0, .3),
                    spineF: .2,
                    spineT: -.35,
                    lShF: .9,
                    lShO: .9,
                    lEl: .4,
                    rShF: -.5,
                    rShO: .6,
                    rEl: .5
                }),
                a = s(r, {
                    rootY: 0,
                    lThF: -.1,
                    lKn: .15,
                    rThF: 1.35,
                    rKn: .05,
                    rAnk: -.5,
                    spineF: -.25,
                    spineT: .4,
                    lShF: -.6,
                    lShO: .7,
                    lEl: .4,
                    rShF: .7,
                    rShO: .8,
                    rEl: .4
                });
            return m(m(r, i, t), a, n)
        }
        keeperPose(e, t) {
            let n = d(e, this.d.target.char.id),
                r = Math.sin(e * 9);
            return m(n, s(n, {
                rootY: -.2,
                spineF: .25,
                headF: -.25,
                spineS: r * .12,
                lShF: .5,
                lShO: 1.25 + r * .1,
                lShT: 0,
                lEl: .5,
                lHand: 1,
                rShF: .5,
                rShO: 1.25 - r * .1,
                rShT: 0,
                rEl: .5,
                rHand: 1
            }), t)
        }
        pull(e) {
            return e < S.NET ? 0 : e < S.DEEP ? h((e - S.NET) / (S.DEEP - S.NET)) : Math.max(0, 1 - ((e - S.DEEP) / (S.SNAP - S.DEEP)) ** 2)
        }
        show(e) {
            let t = this.d,
                n = t.caster,
                r = t.target,
                i = this.f,
                a = e - x.HIT,
                o = this.goalX;
            this.cue(.3) && t.audio.sfx(`whistle`, .8), this.cue(x.DANCE) && t.speech(`caster`, `Khela hobe!`), this.cue(.45) && t.speech(`target`, `Main goalkeeper nahi hoon!`), this.cue(x.STEP) && t.audio.hush(x.KICK - x.STEP, .25), this.cue(x.KICK) && (t.audio.sfx(`kick`, 1), t.audio.sfx(`rocket_launch`, .5, 1.5), t.audio.whoosh(), t.cam.shake(.2, .2));
            let s = _(this.span(.2, .6));
            this.goal.visible = e > .2, this.goal.position.set(o, 0, 0), this.goal.scale.set(1, Math.max(.01, s) * (1 - this.span(x.END - .25, x.END)), 1);
            let u = this.landed ? this.pull(a) : 0,
                d = this.landed && a > S.SNAP ? Math.sin((a - S.SNAP) * 30) * .3 * Math.exp(-(a - S.SNAP) * 5) : 0;
            this.net.visible = u < .03, this.net.position.x = i * (.9 + d), this.sock.visible = !this.net.visible, this.sock.scale.set(Math.max(.05, u * T), w / 2, C / 2), this.landed && (this.cue(x.HIT + S.NET) && (t.audio.sfx(`net_swish`, 1), t.audio.sfx(`metal_creak`, .7, .8)), this.cue(x.HIT + S.DEEP - .1) && (t.audio.sfx(`whistle`, .9, 1.1), t.arena.cheer(1.8), t.flash(`rgba(210,255,230,0.5)`, 160)), this.cue(x.HIT + S.DEEP) && t.audio.sfx(`boing`, 1), this.cue(x.HIT + S.SNAP) && (t.audio.sfx(`net_swish`, .8, 1.3), t.cam.shake(.3, .3)));
            let f = h(this.span(x.STEP, x.KICK - .08)),
                p = this.span(x.KICK - .08, x.KICK + .06);
            this.casterPose = e < x.DANCE ? this.pointPose(e, h(this.span(.3, .6))) : e < x.STEP ? l(e, n.char.id) : e < x.HIT + .5 ? this.kickPose(e, f, p) : this.landed && a > S.DEEP - .1 ? l(e, n.char.id) : this.kickPose(e, 1, 1), this.struck || (this.targetPose = this.keeperPose(e, h(this.span(.5, .9))));
            let m = this.ball;
            t.targetRig.chestWorld(this.chest), this.foot.set(n.x + i * .55, .28, .35), m.visible = e > .4 && e < x.END - .2;
            let g = !1;
            if (m.visible) {
                let n = e * 6 * i;
                if (e < x.STEP) {
                    let n = .45,
                        r = (e - x.DANCE) / n % 1,
                        i = e < x.DANCE ? 0 : Math.sin(r * Math.PI);
                    m.position.copy(this.foot), m.position.y = .3 + i * 1.25;
                    let a = Math.floor((e - x.DANCE) / n);
                    e >= x.DANCE && a !== this.lastTap && (this.lastTap = a, t.audio.sfx(`kick`, .35, 1.5)), m.scale.setScalar(_(this.span(.4, .7)))
                } else if (e < x.KICK) m.position.copy(this.foot), m.position.y = .26, m.scale.setScalar(1);
                else if (!this.struck) {
                    let t = this.span(x.KICK, x.HIT);
                    m.position.lerpVectors(this.foot, this.chest, t), m.position.y += Math.sin(t * Math.PI) * .35, m.scale.setScalar(1 + t * .9), n = e * 40 * i, g = !0
                } else if (!this.landed) {
                    let e = a;
                    m.position.set(r.x - i * (.5 + e * 2), Math.max(.25, 1.3 + e * 2 - e * e * 6), .4), m.scale.setScalar(1.4)
                } else if (a < S.SNAP) m.position.set(this.at.x - i * .25, this.at.y + 1, .35), m.scale.setScalar(1.9), n = e * 40 * i, g = a < S.DEEP;
                else {
                    let e = c((a - S.SNAP) / (S.OFF - S.SNAP)),
                        t = a > S.OFF ? Math.abs(Math.sin((a - S.OFF) * 7)) * .5 * Math.exp(-(a - S.OFF) * 3) : 0;
                    m.position.set(o + i * (.9 - .6 * e), 1.2 + Math.sin(e * Math.PI) * 1.6 - .75 * e + t, .4), m.scale.setScalar(1.9 - .9 * e)
                }
                this.face(m, n)
            }
            this.flame.visible = g, g && (this.flame.position.copy(m.position), this.flame.position.x -= i * .35, this.flame.scale.setScalar(m.scale.x * (1 + Math.sin(e * 50) * .15)), this.face(this.flame, i * Math.PI / 2), this.burst(m.position, 16769126, 4, 2, .16, .3, 0), this.burst(m.position, 16734748, 4, 1.5, .22, .4, -2)), this.landed && this.cue(x.HIT + S.OFF) && (t.audio.sfx(`bonk`, 1), t.popup(`BONK`, this.v1.set(r.x, 1.3, .6), `#ffffff`)), this.slamWord(this.shout, this.landed ? x.HIT + S.DEEP - .1 : 99, x.HIT + S.OFF + .2, o - i * .6, 3.5, .9, -.06 * i);
            let v = this.board;
            v.visible = this.landed && a > S.OFF + .1 && e < x.END, this.landed && this.cue(x.HIT + S.OFF + .1) && t.audio.sfx(`whistle`, .6, 1.1), v.visible && (v.position.set((n.x + r.x) / 2, 2.6, .9), this.face(v), this.underHud(v), v.scale.setScalar(_(this.span(x.HIT + S.OFF + .1, x.HIT + S.OFF + .3))), this.fade(v, (x.END - e) / .25)), this.landed && a > S.DEEP - .1 && a < S.OFF + .5 && Math.random() < .6 && this.burst(this.v1.set(o + (Math.random() - .5) * 9, 4.8, -1), [4116366, 16769126, 16777215][Math.floor(Math.random() * 3)], 5, 2, .16, 1.2, 5);
            let y = (n.x + r.x) / 2;
            e < x.DANCE ? this.shot(y - i * .6, 1.8, 7.2, y + i * .8, 1.5, 0, 46, e < .2 ? 12 : 3) : e < x.STEP ? this.shot(n.x + i * 1.9, 1.3, 4.3, n.x + i * .4, 1.3, 0, 44, 4, x.DANCE) : e < x.KICK ? this.shot(n.x - i * 1.6, .7, 3.6, n.x + i * 1.5, 1.2, 0, 50, 6, x.STEP) : !this.landed || a < S.NET ? this.shot(this.chest.x - i * 2.4, 1.2, 5.6, this.chest.x + i * .4, 1.4, 0, 52, 6, x.KICK) : a < S.SNAP + .3 ? this.shot(o + i * 1.6, 1.5, 7.4 - 1.2 * u, o + i * (1 + u * 1.2), 1.4, 0, 50, 5, x.HIT + S.NET) : this.shot(y, 1.9, 7.8, y, 1.6, 0, 44, 2.4)
        }
        finish(e, t, n) {
            let r = this.f,
                i = this.goalX + r * .9,
                a, o, s = 0;
            if (e < S.NET) {
                let t = e / S.NET;
                a = this.fromX + (i - this.fromX) * t, o = .15 + .5 * h(t), s = -r * .5 * h(t), this.targetPose = m(this.keeperPose(n, 1), this.ballPose(n), c(t * 3))
            } else if (e < S.SNAP) a = i + r * this.pull(e) * 2.1, o = .65, s = -r * (.5 + .4 * this.pull(e)), this.targetPose = m(this.ballPose(n), this.tumblePose(n * .5), .5);
            else {
                let t = (e - S.SNAP) / (S.OFF - S.SNAP);
                a = i + (this.rest() - i) * h(t), o = .65 * (1 - p(t)), s = -r * .9 * (1 - t), this.targetPose = m(this.tumblePose(n), this.lyingPose(n), c(t * 1.6))
            }
            this.at.set(a, o, 0), this.place(a, o, 0, 0, s)
        }
        rest() {
            return this.goalX + this.f * .3
        }
        onLand() {
            this.d.audio.thud(), this.d.fx.dust(this.v1.set(this.d.target.x, .05, .1), 1.2)
        }
        onHit() {
            let e = this.d,
                t = this.v1.copy(this.chest);
            e.audio.sfx(`kick`, 1, .7), e.audio.boom(), e.audio.slap();
            for (let n = 0; n < 3; n++) e.fx.shockwave(t, n === 1 ? 16777215 : 4116366, .4 + n * .15, .9 + n * .5, !0);
            e.fx.hitSpark(t, 1.6, !1, this.f), this.burst(t, 16769126, 60, 10, .16, .6, 3), this.burst(t, 16734748, 30, 7, .18, .5, 3), e.flash(`rgba(255,230,190,0.8)`, 200), e.cam.shake(.6, .6), e.cam.punch(.12, this.f * .05), e.arena.cheer(1.6)
        }
    };
export {
    D as DidiKhelaSuper
};