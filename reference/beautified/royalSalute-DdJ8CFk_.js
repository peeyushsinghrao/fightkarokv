import {
    G as e,
    N as t,
    W as n,
    _t as r,
    b as i,
    dt as a,
    m as o,
    w as s,
    xt as c
} from "./three-JO4bes34.js";
import {
    r as l
} from "./types-BcWGTVRW.js";
import {
    _ as u,
    c as d,
    g as f,
    h as p,
    p as m,
    u as h
} from "./main-CCWTWGpF.js";
import {
    n as g,
    s as _
} from "./kit-B7mGv6-u.js";
var v = {
        WAVE: .3,
        ROLL: 1,
        AIM: 2,
        FIRE: 2.92,
        HIT: 3.1,
        END: 8.3
    },
    y = {
        OUT: .5,
        CLOCK: 2.1,
        BACK: 3,
        DOWN: 3.8,
        OFF: 4.3
    },
    b = 60,
    x = 4.6,
    S = 1.2,
    C = -.35,
    w = {
        skyTop: 790580,
        skyMid: 4864634,
        skyBottom: 16754283,
        fog: 3813472,
        sunColor: 16765088,
        hemiSky: 9076936,
        hemiGround: 2366522,
        sun: .75,
        hemi: .9,
        exposure: 1
    },
    T = class extends g {
        constructor(u) {
            super(u, {
                hitAt: v.HIT,
                end: v.END,
                look: w,
                finishFor: y.OFF,
                slowFor: .12,
                slows: [
                    [v.HIT + 1.1, v.HIT + 1.5, .22],
                    [v.HIT + y.CLOCK, v.HIT + y.CLOCK + .12, .25]
                ]
            }), l(this, `cannon`, new t), l(this, `wheels`, []), l(this, `shell`, void 0), l(this, `sky`, void 0), l(this, `hands`, new t), l(this, `tea`, void 0), l(this, `teaTime`, void 0), l(this, `bongs`, void 0), l(this, `hand`, new c), l(this, `at`, new c), l(this, `face0`, new c);
            let d = this.f,
                f = _(14723618, .4, .3);
            f.metalness = .5;
            let p = _(5911574, .15, .8),
                m = this.cannon,
                h = new t,
                g = new n(new s(.24, .32, 1.9, 20), f);
            g.position.y = .55;
            let C = new n(new r(.26, .06, 8, 20), f);
            C.rotation.x = Math.PI / 2, C.position.y = 1.5;
            let T = new n(new a(.32, 14, 10), f);
            T.position.y = -.4, h.add(g, C, T), h.rotation.z = -d * (Math.PI / 2 - .26), h.position.y = .78, m.add(h);
            for (let e of [-.5, .5]) {
                let t = new n(new s(.55, .55, .1, 18), p);
                t.rotation.x = Math.PI / 2, t.position.set(-d * .1, .55, e);
                let r = new n(new o(.9, .12, .14), f);
                t.add(r), this.wheels.push(t), m.add(t)
            }
            this.add(m), this.shell = this.add(new n(new a(.36, 18, 14), _(2105384, .1, .35)));
            let E = this.sky = this.pocket(b, 263708, 2767484, 18);
            E.add(this.dots(160, 16, 16777215, .1));
            let D = new n(new i(2.3, 40), new e({
                color: 16774348,
                fog: !1,
                toneMapped: !1
            }));
            D.position.set(-d * 1.6, 2.5, -8);
            let O = new n(new i(3.4, 40), new e({
                color: 16774348,
                transparent: !0,
                opacity: .16,
                depthWrite: !1,
                fog: !1,
                toneMapped: !1
            }));
            O.position.set(-d * 1.6, 2.5, -8.1), E.add(O, D);
            let k = this.card(1024, 256, 5.2, e => {
                for (let t = 0; t < 26; t++) {
                    let n = 30 + t * 37 % 40,
                        r = 70 + t * 53 % 150,
                        i = t * 40;
                    e.fillStyle = `#0a0d22`, e.fillRect(i, 256 - r, n, r), t % 4 == 1 && (e.beginPath(), e.moveTo(i, 256 - r), e.lineTo(i + n / 2, 256 - r - 34), e.lineTo(i + n, 256 - r), e.fill()), e.fillStyle = `#ffd87a`;
                    for (let a = 0; a < r / 26 - 1; a++)(t + a * 3) % 3 != 0 && e.fillRect(i + 6 + a * 11 % Math.max(1, n - 16), 256 - r + 12 + a * 24, 6, 9)
                }
            });
            E.add(k), k.visible = !0, k.position.set(0, -3.4, -4.5);
            let A = this.card(256, 768, 9, e => {
                e.fillStyle = `#141a3a`, e.fillRect(58, 170, 140, 598), e.beginPath(), e.moveTo(48, 180), e.lineTo(128, 0), e.lineTo(208, 180), e.fill(), e.fillStyle = `#c9a23a`, e.fillRect(48, 176, 160, 10), e.fillRect(48, 372, 160, 10);
                for (let t = 420; t < 760; t += 44)
                    for (let n = 78; n < 190; n += 34) e.fillRect(n, t, 8, 26);
                e.beginPath(), e.arc(128, 278, 86, 0, Math.PI * 2), e.fillStyle = `#fff6d8`, e.fill(), e.lineWidth = 9, e.strokeStyle = `#c9a23a`, e.stroke(), e.fillStyle = `#1a1a22`;
                for (let t = 0; t < 12; t++) {
                    let n = t / 12 * Math.PI * 2;
                    e.fillRect(128 + Math.sin(n) * 70 - 3, 278 - Math.cos(n) * 70 - 3, 6, 6)
                }
            });
            E.add(A), A.visible = !0, A.position.set(d * x, S - (.5 - 278 / 768) * 9, -.44999999999999996);
            let j = new e({
                    color: 1315868,
                    toneMapped: !1
                }),
                M = new n(new o(.07, .86, .02).translate(0, .38, 0), j),
                N = new n(new o(.1, .56, .02).translate(0, .24, 0), j);
            N.rotation.z = 2, this.hands.add(M, N), this.hands.position.set(d * x, S, -.39999999999999997), E.add(this.hands), this.tea = this.emoji(`☕`, .42), this.teaTime = this.word(`TEA TIME.`, `#e9d8ff`, .72, `#1c0a3a`), this.bongs = [0, 1, 2].map(() => this.word(`BONG`, `#ffd87a`, .8, `#2a1a00`))
        }
        get cannonX() {
            return this.d.caster.x - this.f * .9
        }
        ballAt(e, t) {
            let n = this.f;
            if (e < y.OUT) {
                let r = e / y.OUT;
                return t.set(this.fromX + n * 9 * r, 1.25 + 5.5 * r, .1)
            }
            let r = d((e - y.OUT) / (y.CLOCK - y.OUT));
            return t.set(n * (-8.5 + 13.1 * r), 61.2 + 1.6 * Math.sin(r * Math.PI), -.6 + .10000000000000003 * r)
        }
        ridePose(e) {
            let t = Math.sin(e * 24) * .08;
            return u(f(e, this.d.target.char.id), {
                rootY: 0,
                spineF: 1,
                headF: -.6,
                headT: t * 2,
                lShF: 2.2 + t,
                lShO: .5,
                lShT: 0,
                lEl: .3,
                lHand: 1,
                rShF: 2 - t,
                rShO: .5,
                rShT: 0,
                rEl: .3,
                rHand: 1,
                lThF: -.5 + t,
                lKn: .4,
                rThF: -.2 - t,
                rKn: .7
            })
        }
        rest() {
            return this.fromX + this.f * .9
        }
        onLand() {
            this.d.fx.dust(this.v1.set(this.d.target.x, .05, .1), 1)
        }
        show(e) {
            let t = this.d,
                n = t.caster,
                r = t.target,
                i = this.f,
                a = e - v.HIT,
                o = this.landed,
                s = this.struck ? this.fromX : r.x,
                c = (n.x + s) / 2,
                l = o && a >= y.OUT && a < y.BACK;
            this.cue(v.WAVE) && t.audio.sfx(`horn_long`, .8, 1.3), this.cue(.5) && t.speech(`caster`, `One is not amused.`), this.cue(v.ROLL) && t.audio.sfx(`metal_creak`, .9), this.cue(v.AIM) && t.audio.sfx(`drumroll`, 1), this.cue(v.AIM + .15) && t.speech(`target`, `Is that a CANNON?!`), this.cue(v.FIRE - .3) && t.audio.hush(.3, .2);
            let d = p(e, n.char.id),
                f = o && a > y.BACK,
                m = Math.min(this.span(.2, .5), 1 - this.span(v.AIM - .2, v.AIM));
            this.casterPose = f ? this.holdUpPose(e, h(this.span(v.HIT + y.BACK, v.HIT + y.BACK + .4)) * .8) : e < v.AIM ? u(d, {
                rShF: 2.3 * m,
                rShO: .4 * m,
                rShT: 0,
                rEl: 1.1 * m,
                rHand: +(m > 0),
                spineT: Math.sin(e * 5) * .05 * m,
                headT: Math.sin(e * 5) * .1 * m
            }) : this.pointPose(e, h(this.span(v.AIM, v.AIM + .3))), t.casterRig.handWorld(`r`, this.hand);
            let g = this.tea;
            g.visible = f, f && (g.position.copy(this.hand), g.position.y += .16, g.position.z += .2, this.face(g, 0)), f && this.cue(v.HIT + y.DOWN + .5) && (t.audio.sfx(`chai_ting`, 1), t.arena.cheer(1.5));
            let _ = this.cannon,
                b = h(this.span(v.ROLL, v.AIM)),
                S = this.span(v.FIRE, v.FIRE + .08) * (1 - this.span(v.FIRE + .08, v.FIRE + .7)),
                w = o ? this.span(v.END - .7, v.END) : 0;
            _.visible = e >= v.ROLL;
            let T = this.cannonX - i * (5 * (1 - b) + .55 * S + 6 * w * w);
            _.position.set(T, 0, -.75);
            for (let e of this.wheels) e.rotation.z = -(T - this.cannonX) / .55;
            let E = this.v1.set(T + i * 1.55, 1.2, -.75);
            e > v.AIM && e < v.FIRE && t.fx.particles.emit(this.v2.set(T - i * .42, 1, -.75), {
                count: 1,
                speed: 1.4,
                color: 16769162,
                life: .25,
                size: .08,
                gravity: -1,
                drag: 1
            }), this.cue(v.FIRE) && (t.audio.sfx(`big_blast`, 1), t.audio.boom(), t.flash(`rgba(255,235,190,0.8)`, 150), this.burst(E, 16765562, 50, 9, .16, .4, 0), this.burst(E, 15263976, 40, 3.5, .5, 1.3, -.6), t.fx.shockwave(E, 16769184, .4, 2, !0), t.cam.shake(.6, .4)), !this.struck && e > v.AIM && (this.targetPose = this.coverPose(e, h(this.span(v.AIM, v.AIM + .4))));
            let D = this.shell;
            if (this.struck) o ? (D.visible = a < y.CLOCK, D.visible && (this.ballAt(a, D.position), t.fx.particles.emit(this.v2.copy(D.position), {
                count: 1,
                speed: .5,
                color: l ? 16773312 : 14211288,
                life: .5,
                size: .2,
                gravity: 0,
                drag: 1
            }))) : (D.visible = a < 1, D.position.set(s - i * (.3 + a * 6), 1.25 + a * 9, .1 - a * 3));
            else {
                let t = this.span(v.FIRE, v.HIT);
                D.visible = e >= v.FIRE, D.position.set(E.x + (s - i * .3 - E.x) * t, E.y + (1.25 - E.y) * t, E.z + (.1 - E.z) * t)
            }
            if (o && this.cue(v.HIT + .15) && t.audio.sfx(`whoosh`, 1, .7), o && this.cue(v.HIT + 1.1) && t.audio.sfx(`shimmer`, .9), this.sky.visible = l, l) {
                let e = a - y.CLOCK;
                e >= 0 && (this.hands.rotation.z -= .6 * Math.max(.1, 1 - e / .9)), this.hands.children[1].rotation.z = 2 + this.hands.rotation.z * .25
            }
            let O = this.face0.set(i * x, 61.2, C);
            this.bongs.forEach((n, r) => {
                let a = v.HIT + y.CLOCK + r * .3;
                o && this.cue(a) && (this.at.copy(O), t.audio.sfx(`bell_dong`, 1, 1 - r * .04), t.fx.shockwave(this.at, 16767098, .6, 3 + r, !0), t.cam.shake(.5 - r * .1, .3)), this.slamWord(n, o && e < v.HIT + y.BACK ? a : 99, Math.min(a + .5, v.HIT + y.BACK), i * (2.3999999999999995 + r * .5), 62.6 - r * 1, .6, (r - 1) * .15)
            }), o && this.cue(v.HIT + y.CLOCK) && (this.at.copy(O), t.audio.sfx(`cup_break`, 1, .7), t.audio.sfx(`crown_clang`, .9, .6), t.audio.boom(), t.fx.hitSpark(this.at, 1.6, !1, i), this.burst(this.at, 16774872, 90, 8, .12, .8, 5), this.burst(this.at, 13214266, 40, 6, .16, .7, 6), t.flash(`rgba(255,245,215,0.85)`, 170), t.cam.punch(.12, 0)), this.slamWord(this.teaTime, o ? v.HIT + y.DOWN + .5 : 99, v.END - .1, c, 4.2, .8, -.04 * i), e < v.ROLL ? this.shot(n.x + i * 1.6, 1.5, 3.9, n.x + i * .2, 1.5, 0, 42, e < .2 ? 12 : 3) : e < v.AIM + .4 ? this.shot(n.x + i * 1.4, 1.3, 5.6, n.x + i * .7, 1.2, -.3, 46, 3) : this.struck ? o ? a < y.OUT ? this.shot(c, 1.7, 9.5, D.position.x - i * 2.5, 1.2 + D.position.y * .4, 0, 56, 5, v.HIT) : a < y.CLOCK - .25 ? this.shot(D.position.x * .35 - i * 1, 61.5, 10.5, D.position.x * .6, 61.9, -2, 48, 4, v.HIT + y.OUT) : a < y.BACK ? this.shot(i * 2.9999999999999996, 61.3, 6.2, i * x, 61.2, C, 44, 6, v.HIT + y.CLOCK - .25) : this.shot(c, 1.8, 8.6, c + i * .4, 2.6 - 1.2 * this.span(v.HIT + y.BACK, v.HIT + y.DOWN), 0, 50, 4, v.HIT + y.BACK) : this.shot(c, 1.8, 7.6, c, 1.7, 0, 46, 4) : this.shot(T - i * 1.4, 1.5, 4.4, s, 1.3, 0, 50, 4, v.AIM + .4)
        }
        finish(e, t, n) {
            let r = this.d,
                i = this.f;
            if (e < y.CLOCK) {
                let t = this.ballAt(e, this.at),
                    r = -i * .95;
                this.place(t.x + Math.sin(r) * .9 - i * .15, t.y - Math.cos(r) * .9, t.z + .05, 0, r), this.targetPose = this.ridePose(n);
                return
            }
            if (e < y.BACK) {
                let t = (e - y.CLOCK) / (y.BACK - y.CLOCK);
                this.place(i * x, 60.25 - .5 * t * t, -.24999999999999997, this.frontYaw, Math.sin(e * 40) * .03 * (1 - t)), this.targetPose = this.flatPose(n);
                return
            }
            let a = this.rest();
            if (e < y.DOWN) {
                let t = (e - y.BACK) / (y.DOWN - y.BACK);
                this.place(a - i * .6 * (1 - t), .1 + 9 * (1 - t * t), .05, 0, i * e * 9), this.targetPose = this.tumblePose(n);
                return
            }
            if (this.cue(v.HIT + y.DOWN)) {
                let e = this.v1.set(a, .05, .1);
                r.audio.sfx(`crate_crash`, .9), r.audio.thud(), r.fx.shockwave(e, 14207231, .45, 1.8), r.fx.dust(e, 2.5), r.cam.shake(.55, .35)
            }
            let o = d((e - y.DOWN) / (y.OFF - y.DOWN));
            this.place(a, 0, .05, 0, 0), this.targetPose = m(this.ballPose(n), this.lyingPose(n, 1 - o), h(o))
        }
        onHit(e) {
            let t = this.d,
                n = this.v1.set(this.fromX, 1.25, .1);
            t.audio.sfx(`dhishoom`, .9), t.audio.thud(), t.fx.hitSpark(n, 1.6, !e, this.f), t.fx.shockwave(n, 15325439, .4, 2.2, !0), this.burst(n, 16769184, 60, 9, .14, .5, 3), t.flash(`rgba(240,225,255,0.75)`, 150), t.cam.shake(.7, .5), e && t.cam.punch(.12, 0)
        }
    };
export {
    T as QueenSaluteSuper
};