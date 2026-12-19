import {
    D as e,
    G as t,
    I as n,
    J as r,
    N as i,
    Q as a,
    W as o,
    _t as s,
    at as c,
    et as l,
    g as u,
    h as d,
    k as f,
    m as p,
    q as m,
    rt as h,
    tt as g,
    w as _,
    x as v,
    xt as y
} from "./three-JO4bes34.js";
import {
    n as b,
    r as x
} from "./types-BcWGTVRW.js";
import {
    D as S,
    E as C,
    _ as w,
    c as T,
    g as E,
    h as D,
    i as O,
    l as k,
    m as A,
    n as j,
    o as M,
    p as N,
    r as P,
    s as F,
    u as I,
    v as L
} from "./main-CCWTWGpF.js";
var R = {
        CALL: .75,
        CROWD: 1.4,
        WHIP: 2.5,
        CLOSE: 3.5,
        THROW: 4.8,
        WIDE: 5.2,
        WIND: 5.35,
        IMPACT: 5.5,
        BURST: 5.58,
        LAND: 6.03,
        DIYA: 6.85,
        HALL: 7.45,
        LIGHTS: 7.85,
        END: 8.3
    },
    z = 5,
    B = .25,
    V = .3,
    H = {
        far: 2.3,
        high: 1.25
    },
    U = new v(16734740),
    W = 16,
    G = {
        skyTop: 2568302,
        skyMid: 14706748,
        skyBottom: 16758885,
        fog: 13793868,
        sunColor: 16749904,
        hemiSky: 16759178,
        hemiGround: 4927292,
        sun: .9,
        hemi: .8,
        exposure: .96
    },
    K = {
        skyTop: 66058,
        skyMid: 395806,
        skyBottom: 1380910,
        fog: 263437,
        sunColor: 7308287,
        hemiSky: 16753744,
        hemiGround: 2757638,
        sun: .1,
        hemi: .32,
        exposure: .82
    },
    q = 14,
    J = 15001838,
    Y = .18,
    X = {
        wide: 1.45,
        wind: 1.7,
        shut: .36,
        part: 1.2
    };

function Z() {
    return O(512, 512, e => {
        let t = e.createRadialGradient(220, 200, 20, 256, 256, 256);
        t.addColorStop(0, `#ffffff`), t.addColorStop(.45, `#d9dee5`), t.addColorStop(1, `#9aa3ad`), e.fillStyle = t, e.fillRect(0, 0, 512, 512);
        for (let [t, n, r] of [
                [244, 18, `#7d8690`],
                [222, 4, `#f4f7fa`],
                [150, 3, `#8d96a0`],
                [146, 2, `#ffffff`],
                [60, 2, `#8d96a0`]
            ]) e.strokeStyle = r, e.lineWidth = n, e.beginPath(), e.arc(256, 256, t, 0, Math.PI * 2), e.stroke();
        e.globalAlpha = .5, e.fillStyle = `#ffffff`, e.beginPath(), e.ellipse(190, 170, 120, 26, -.7, 0, Math.PI * 2), e.fill(), e.globalAlpha = 1
    })
}

function Q() {
    return O(512, 512, e => {
        e.clearRect(0, 0, 512, 512);
        let t = e.createRadialGradient(256, 256, 10, 256, 256, 250);
        t.addColorStop(0, `rgba(18,11,7,0.8)`), t.addColorStop(.45, `rgba(18,11,7,0.35)`), t.addColorStop(1, `rgba(18,11,7,0)`), e.fillStyle = t, e.fillRect(0, 0, 512, 512), e.strokeStyle = `rgba(6,4,2,0.95)`, e.lineCap = `round`;
        let n = 7,
            r = () => (n = n * 16807 % 2147483647, n / 2147483647);
        for (let t = 0; t < 11; t++) {
            let n = t / 11 * Math.PI * 2 + r() * .4,
                i = 256,
                a = 256,
                o = (120 + r() * 110) / 6;
            for (let t = 0; t < 6; t++) {
                n += (r() - .5) * .9;
                let s = i + Math.cos(n) * o,
                    c = a + Math.sin(n) * o;
                if (e.lineWidth = 7 * (1 - t / 6) + 1.2, e.beginPath(), e.moveTo(i, a), e.lineTo(s, c), e.stroke(), i = s, a = c, t === 2 || t === 4) {
                    let t = n + (r() < .5 ? -1 : 1) * (.6 + r() * .5);
                    e.lineWidth = 1.8, e.beginPath(), e.moveTo(i, a), e.lineTo(i + Math.cos(t) * 36, a + Math.sin(t) * 36), e.stroke()
                }
            }
        }
    })
}
var $ = class extends F {
    constructor(b) {
        super(b), x(this, `root`, new i), x(this, `steel`, void 0), x(this, `fans`, void 0), x(this, `thalis`, void 0), x(this, `spoons`, void 0), x(this, `appear`, void 0), x(this, `phase`, void 0), x(this, `lights`, void 0), x(this, `lightPos`, void 0), x(this, `rings`, []), x(this, `nextRing`, 0), x(this, `plates`, [new i, new i]), x(this, `tang`, j(`TANNNNG!`, `#fff6c8`, 1, `#2c1d00`)), x(this, `caption`, j(`9 BAJE · 9 MINUTE`, `#ffd36b`, .95, `#2c1600`)), x(this, `owned`, []), x(this, `prev`, -1), x(this, `nextBeat`, R.CROWD + .2), x(this, `beats`, 0), x(this, `impactDone`, !1), x(this, `dummy`, new r), x(this, `head`, new y), x(this, `hands`, [new y, new y]), x(this, `centre`, new y), x(this, `axis`, new y), x(this, `clapPhase`, Math.PI), x(this, `clapOpen`, 1), x(this, `freeze`, 0), x(this, `landed`, !1), x(this, `down`, !1), x(this, `hurlFrom`, 0), x(this, `hurlDist`, 0), x(this, `plateMats`, []), x(this, `coolGlow`, []), x(this, `plateFrom`, [new y, new y]), x(this, `plateRest`, [new y, new y]), x(this, `plateTurn`, [new h, new h]), x(this, `plateDown`, [!1, !1]), x(this, `flat`, new h().setFromEuler(new f(-Math.PI / 2, 0, 0))), x(this, `debris`, []), x(this, `debrisVel`, []), x(this, `cracks`, []), x(this, `ember`, void 0), x(this, `upDir`, new y(0, 1, 0));
        let S = b.arena;
        this.fans = typeof S.fanCount == `number` ? S.fanCount : 0;
        let w = Math.max(1, this.fans),
            T = S.reflection?.() ?? M();
        this.steel = T ? new m({
            color: 15988216,
            metalness: .9,
            roughness: .3,
            envMap: T,
            envMapIntensity: 2.4,
            emissive: 3948614
        }) : new m({
            color: J,
            metalness: .3,
            roughness: .3,
            emissive: 6054248
        });
        let E = new _(.2, .17, .025, 20);
        E.rotateZ(Math.PI / 2), this.thalis = new n(E, this.steel, w);
        let D = new p(.035, .3, .035);
        D.translate(0, .15, 0), this.spoons = new n(D, this.steel, w);
        for (let e of [this.thalis, this.spoons]) e.frustumCulled = !1, e.count = w, e.visible = !1;
        this.appear = new Float32Array(w), this.phase = new Float32Array(w);
        for (let e = 0; e < w; e++) this.appear[e] = R.CROWD + Math.random() * .9, this.phase[e] = Math.random() * Math.PI * 2;
        this.lightPos = new Float32Array(w * 3);
        let O = new u;
        O.setAttribute(`position`, new d(this.lightPos, 3));
        let k = new Float32Array(w * 3),
            A = new v(16754237),
            N = new v(14674431);
        for (let e = 0; e < w; e++)(e % 5 == 0 ? N : A).toArray(k, e * 3);
        O.setAttribute(`color`, new d(k, 3)), this.lights = new l(O, new g({
            map: C(),
            size: .95,
            vertexColors: !0,
            transparent: !0,
            opacity: 0,
            blending: 2,
            depthWrite: !1
        })), this.lights.frustumCulled = !1, this.lights.visible = !1, this.lights.renderOrder = 3;
        let P = new c(.75, .86, 40);
        for (let e = 0; e < q; e++) {
            let e = new o(P, new t({
                color: 15660031,
                transparent: !0,
                opacity: 0,
                blending: 2,
                depthWrite: !1,
                side: 2
            }));
            e.visible = !1, this.rings.push({
                mesh: e,
                from: new y,
                born: -10
            }), this.root.add(e)
        }
        let F = T ? new m({
                map: this.own(Z()),
                color: 16777215,
                metalness: .85,
                roughness: .32,
                envMap: T,
                envMapIntensity: 2.4,
                emissive: 4211786
            }) : new m({
                map: this.own(Z()),
                color: 16777215,
                metalness: .25,
                roughness: .3,
                emissive: 4869716
            }),
            I = new _(1.45, 1.3, .09, 56);
        I.rotateX(Math.PI / 2);
        let L = new s(1.45, .06, 10, 56),
            z = this.steel.clone();
        this.plateMats.push(z, F);
        for (let e of this.plateMats) this.coolGlow.push(e.emissive.clone());
        for (let e of this.plates) e.add(new o(I, [z, F, F]), new o(L, z)), e.scale.setScalar(Y);
        let B = new e(1, 0),
            V = new m({
                color: 3878953,
                roughness: .95,
                flatShading: !0
            });
        for (let e = 0; e < W; e++) {
            let t = new o(B, V);
            t.scale.setScalar(.05 + e % 5 * .02), t.visible = !1;
            let n = e / W * Math.PI * 2 + e % 3 * .7;
            this.debrisVel.push(new y(Math.cos(n) * (1.6 + e % 4 * .9), 4.2 + e % 5 * 1.1, Math.sin(n) * (1 + e % 3 * .6) + .5)), this.debris.push(t), this.root.add(t)
        }
        let H = this.own(Q());
        if (H) {
            let e = new a(1, 1);
            e.rotateX(-Math.PI / 2);
            for (let n = 0; n < 2; n++) {
                let n = new o(e, new t({
                    map: H,
                    transparent: !0,
                    opacity: 0,
                    depthWrite: !1
                }));
                n.visible = !1, n.renderOrder = 2, this.cracks.push(n), this.root.add(n)
            }
        }
        let U = new a(1, 1);
        U.rotateX(-Math.PI / 2), this.ember = new o(U, new t({
            map: C(),
            color: 16742946,
            transparent: !0,
            opacity: 0,
            blending: 2,
            depthWrite: !1
        })), this.ember.visible = !1, this.ember.renderOrder = 3, this.caption.renderOrder = 6, this.root.add(this.thalis, this.spoons, this.lights, ...this.plates, this.ember, this.tang, this.caption), b.scene.add(this.root)
    }
    cue(e) {
        return this.t >= e && this.prev < e
    }
    own(e) {
        return e && this.owned.push(e), e
    }
    clapPose(e, t, n) {
        let r = this.d.caster.char.id;
        return w(D(e, r), {
            spineF: -.1 * t,
            headF: -.25 * t,
            rShF: .3 + 2.75 * t,
            rShO: .08 + .7 * n * t,
            rShT: 0,
            rEl: .12,
            rHand: 1,
            lShF: .3 + 2.75 * t,
            lShO: .08 + .7 * n * t,
            lShT: 0,
            lEl: .12,
            lHand: 1
        })
    }
    flingPose(e, t) {
        let n = this.d.caster.char.id;
        return w(D(e, n), {
            spineF: .15,
            spineT: .25 * this.d.caster.facing,
            headF: .05,
            rShF: 1.55,
            rShO: .1 + 1 * t,
            rShT: 0,
            rEl: .15,
            rHand: 0,
            lShF: 1.55,
            lShO: .1 + 1 * t,
            lShT: 0,
            lEl: .15,
            lHand: 0
        })
    }
    earsPose(e, t) {
        let n = E(e, this.d.target.char.id),
            r = Math.sin(e * 38) * .08 * t;
        return N(n, w(n, {
            lShF: 1.45,
            lShO: .45,
            lShT: 0,
            lEl: 2.35,
            lHand: 0,
            rShF: 1.45,
            rShO: .45,
            rShT: 0,
            rEl: 2.35,
            rHand: 0,
            headF: .35 + r,
            headT: r,
            spineF: .3,
            rootY: -.15
        }), t)
    }
    crushPose(e) {
        return w(E(e, this.d.target.char.id), {
            spineF: -.25,
            headF: -.55,
            headT: 0,
            rootY: -.05,
            lShF: .2,
            lShO: .05,
            lShT: 0,
            lEl: 1.5,
            lHand: 0,
            rShF: .2,
            rShO: .05,
            rShT: 0,
            rEl: 1.5,
            rHand: 0
        })
    }
    hurledPose() {
        return w(L(), {
            rootY: -.1,
            hipsF: -.95,
            spineF: -.4,
            headF: -.5,
            lShF: 2.3,
            lShO: .8,
            lEl: .4,
            lHand: 1,
            rShF: 2,
            rShO: .9,
            rEl: .55,
            rHand: 1,
            lThF: .75,
            lKn: .8,
            rThF: .4,
            rKn: .5
        })
    }
    look(e, t = 1) {
        this.d.arena.setLook?.(e, t)
    }
    stepHurl(e) {
        let t = this.d,
            n = t.target,
            r = t.caster.facing;
        if (e < R.BURST) this.targetPose = this.crushPose(e);
        else {
            if (this.cue(R.BURST)) {
                this.hurlFrom = n.x;
                let e = r > 0 ? S - .6 - n.x : n.x + S - .6;
                this.hurlDist = Math.max(0, Math.min(H.far, e))
            }
            if (e < R.LAND) {
                let t = (e - R.BURST) / (R.LAND - R.BURST);
                n.x = this.hurlFrom + r * this.hurlDist * (1 - (1 - t) ** 1.7), n.y = Math.sin(t * Math.PI) * H.high, this.targetPose = N(N(this.crushPose(e), this.hurledPose(), I(T(t / .2))), A(e), k(T((t - .45) / .55)))
            } else {
                if (!this.down) {
                    this.down = !0, n.x = this.hurlFrom + r * this.hurlDist, this.layFlat();
                    let e = this.v1.set(n.x, .05, .1);
                    t.audio.thud(), t.fx.dust(e, 2.5), t.fx.shockwave(e, 13214586, .5, 1.6), t.cam.shake(.3, .3)
                }
                this.targetPose = null
            }
        }
    }
    beatGap(e) {
        return .42 - .31 * T((e - R.CROWD) / (R.THROW - R.CROWD))
    }
    step(e) {
        let t = this.d;
        if (this.freeze > 0) {
            --this.freeze === 0 && (this.timeScale = B, t.audio.earRing(1.5));
            return
        }
        this.prev = this.t, this.t += e;
        let n = this.t,
            r = t.caster,
            i = t.target,
            a = e => this.cue(e);
        this.settleTarget(e), this.landed && (this.timeScale = n < R.BURST ? B : n < R.LAND ? V + .7 * T((n - (R.LAND - .15)) / .15) : 1), a(.001) && t.arena.setMood(.15), n < R.DIYA && this.look(G, k(T(n / .9))), a(R.CALL) && t.speech(`caster`, `Mitron! Aaj shaam 5 baje...`), a(R.CROWD - .2) && (t.popup(`THALI BAJAO!`, this.v1.set(r.x, 2.9, .4), `#ffd36b`), t.audio.sfx(`thali_clash`, .9, .9), t.arena.cheer(1.2)), a(R.WIDE) && t.audio.hush(R.IMPACT - R.WIDE), a(R.CLOSE + .2) && t.speech(`target`, `Bas karo! Kaan phat jayenge!`);
        let o = I(T((n - .05) / .4));
        this.casterPose = n < R.THROW ? this.clapPose(n, o, this.clapOpen) : n < R.WIND ? N(this.clapPose(n, 1, 1), this.flingPose(n, 1), I(T((n - R.THROW) / .2))) : n < R.BURST ? this.flingPose(n, 1 - I(T((n - R.WIND) / (R.IMPACT - R.WIND)))) : N(this.flingPose(n, 0), D(n, r.char.id), k(T((n - R.BURST - .1) / .8))), this.impactDone ? this.landed ? this.stepHurl(n) : (this.targetPose = null, i.update(b(), r.x)) : this.targetPose = this.earsPose(n, I(T((n - R.CLOSE) / .5))), this.stepCrowd(n, e), this.stepRings(n), this.stepClang(n, e), this.stepPlates(n), this.stepHeat(n, e), this.stepWreck(n, e), this.stepDiyas(n), this.stepCamera(n), n >= R.END && (this.done = !0)
    }
    stepCrowd(e, t) {
        let n = this.d,
            r = e >= R.CROWD && e < R.DIYA;
        if (this.thalis.visible = this.spoons.visible = r && this.fans > 0, !this.thalis.visible) return;
        if (e >= this.nextBeat && e < R.THROW) {
            this.beats++, this.nextBeat = e + this.beatGap(e);
            let t = T((e - R.CROWD) / (R.THROW - R.CROWD));
            n.audio.sfx(`thali_crowd`, .3 + .6 * t, .94 + .12 * t + Math.random() * .04), this.beats % 2 == 0 && n.audio.sfx(`thali_spoon`, .35 + .3 * t, .85 + Math.random() * .5), n.arena.cheer(.18)
        }
        let i = T((R.DIYA - e) / .3),
            a = Math.max(0, Math.sin(e * Math.PI / this.beatGap(e))),
            o = n.arena;
        for (let t = 0; t < this.fans; t++) {
            o.fanHead(t, this.head);
            let n = I(T((e - this.appear[t]) / .25)) * i,
                r = this.head.x > 0 ? -1 : 1,
                a = e < R.THROW ? Math.sin(e * (9 + 12 * T((e - R.CROWD) / 4)) + this.phase[t]) : 0;
            this.dummy.position.set(this.head.x + r * .32, this.head.y - .3 + a * .03, this.head.z + .12), this.dummy.rotation.set(a * .25, 0, a * .12), this.dummy.scale.setScalar(Math.max(.001, n)), this.dummy.updateMatrix(), this.thalis.setMatrixAt(t, this.dummy.matrix), this.dummy.position.set(this.head.x + r * .44, this.head.y - .22, this.head.z + .3), this.dummy.rotation.set(-.4 - Math.max(0, a) * .9, 0, r * (.6 + a * .3)), this.dummy.updateMatrix(), this.spoons.setMatrixAt(t, this.dummy.matrix)
        }
        if (this.thalis.instanceMatrix.needsUpdate = !0, this.spoons.instanceMatrix.needsUpdate = !0, e < R.THROW && this.fans > 0) {
            let e = Math.round((3 + a * 6) * P * t * 60);
            for (let t = 0; t < e; t++) o.fanHead(Math.floor(Math.random() * this.fans), this.head), this.head.x += this.head.x > 0 ? -.3 : .3, n.fx.particles.emit(this.head, {
                count: 1,
                speed: .4,
                color: 16777215,
                life: .25,
                size: .22,
                drag: 3
            })
        }
    }
    stepRings(e) {
        let t = this.d;
        if (e >= R.CROWD + .5 && e < R.THROW && e >= this.nextRing) {
            this.nextRing = e + .3;
            let t = this.rings.find(t => e - t.born > 1.3);
            if (t) {
                let n = Math.random() < .5 ? -1 : 1;
                t.from.set(n * (8.4 + Math.random() * 2), 1.4 + Math.random() * 1.2, -5 + Math.random() * 7), t.born = e, t.mesh.visible = !0
            }
        }
        t.targetRig.chestWorld(this.v2);
        for (let t of this.rings) {
            let n = (e - t.born) / 1.2;
            n < 0 || n > 1 ? t.mesh.visible = !1 : (t.mesh.position.lerpVectors(t.from, this.v2, k(n)), t.mesh.lookAt(this.v2), t.mesh.scale.setScalar(.5 + 1.1 * n), t.mesh.material.opacity = .7 * Math.sin(n * Math.PI))
        }
    }
    stepClang(e, t) {
        let n = this.d;
        if (e < .35 || e >= R.THROW) {
            this.clapOpen = e < .35 ? 1 : this.clapOpen;
            return
        }
        let r = e < R.CROWD ? .5 : this.beatGap(e),
            i = this.clapPhase;
        this.clapPhase += t * Math.PI * 2 / r, this.clapOpen = .5 - .5 * Math.cos(this.clapPhase), Math.floor(this.clapPhase / (Math.PI * 2)) > Math.floor(i / (Math.PI * 2)) && (n.audio.sfx(`thali_clash`, .6, 1.15 + Math.random() * .15), this.v1.addVectors(this.hands[0], this.hands[1]).multiplyScalar(.5), n.fx.particles.emit(this.v1, {
            count: Math.round(14 * P) + 4,
            speed: 4,
            color: 16777215,
            life: .3,
            size: .16,
            drag: 2.5
        }), n.cam.shake(.03, .08))
    }
    platesInHands(e) {
        let t = this.d;
        t.casterRig.handWorld(`l`, this.hands[0]), t.casterRig.handWorld(`r`, this.hands[1]), this.hands[0].y += .22, this.hands[1].y += .22;
        let n = this.hands[0].distanceTo(this.hands[1]);
        for (let t = 0; t < 2; t++) {
            let r = this.plates[t],
                i = this.hands[t],
                a = this.hands[1 - t];
            r.position.copy(i), n > .04 ? (this.v1.subVectors(a, i).normalize(), r.position.addScaledVector(this.v1, Math.min(.05, n * .3)), r.lookAt(this.v2.copy(r.position).add(this.v1))) : (this.v1.set(0, 0, t === 0 ? -1 : 1), r.lookAt(this.v2.copy(r.position).add(this.v1))), r.scale.setScalar(Math.max(.001, e))
        }
    }
    stepPlates(e) {
        let t = this.d,
            n = t.caster,
            r = t.target,
            i = n.facing;
        for (let e of this.plates) e.visible = !0;
        if (e < R.THROW) this.platesInHands(Y * I(T(e / .25)));
        else if (e < R.BURST) {
            this.cue(R.THROW) && (t.targetRig.chestWorld(this.centre), this.centre.z = 0, this.axis.set(i, 0, -.7).normalize(), t.audio.whoosh());
            let n;
            if (e < R.WIDE) {
                let t = I(T((e - R.THROW) / (R.WIDE - R.THROW)));
                this.platesInHands(Y);
                for (let e = 0; e < 2; e++) {
                    let n = e === 0 ? -1 : 1,
                        r = this.hands[e];
                    this.v1.copy(this.centre).addScaledVector(this.axis, n * X.wide), this.v1.y += Math.sin(t * Math.PI) * .8, this.plates[e].position.lerpVectors(r, this.v1, t), this.plates[e].lookAt(this.centre), this.plates[e].rotateZ(t * 8), this.plates[e].scale.setScalar(Y + .8200000000000001 * t)
                }
                return
            }
            if (e < R.WIND) n = X.wide + (X.wind - X.wide) * I((e - R.WIDE) / (R.WIND - R.WIDE));
            else if (e < R.IMPACT) {
                let t = (e - R.WIND) / (R.IMPACT - R.WIND);
                n = X.wind + (X.shut - X.wind) * t * t
            } else n = X.shut;
            let r = e >= R.IMPACT ? Math.exp(-(e - R.IMPACT) * 4) : 0;
            for (let t = 0; t < 2; t++) {
                let i = t === 0 ? -1 : 1,
                    a = this.plates[t];
                a.position.copy(this.centre).addScaledVector(this.axis, i * n), a.lookAt(this.centre), a.rotateZ(Math.sin(e * 60) * .03 * r), a.scale.setScalar(1 * (1 + Math.sin(e * 70 + t) * .05 * r))
            }
        } else this.stepScatter(e);
        if (!this.impactDone && e >= R.IMPACT) {
            this.impactDone = !0;
            let n = r.hp;
            if (this.landSuperHit(n, i, 1.4, 5.5), this.done) return;
            r.hp < n && (this.landed = !0, this.freeze = z, this.timeScale = 0, this.targetPose = this.crushPose(e));
            let a = this.v1.set(this.centre.x, .06, .1);
            t.audio.sfx(`thali_tang`, 1), t.audio.sfx(`thali_clash`, .8, .6), t.audio.boom(), t.audio.thud();
            for (let e = 0; e < 3; e++) t.fx.shockwave(this.centre, e === 1 ? 15660031 : 16751164, .45 + e * .15, .9 + e * .5, !0);
            t.fx.shockwave(a, 16756838, .7, 2.6), t.fx.shockwave(a, 13214586, 1, 3.4), t.fx.dust(a, 3), t.fx.particles.emit(this.centre, {
                count: 60,
                speed: 10,
                color: 16757575,
                life: .7,
                size: .16,
                gravity: 5,
                drag: 1.4
            }), t.fx.particles.emit(this.centre, {
                count: 30,
                speed: 7,
                color: 16773583,
                life: .5,
                size: .14,
                gravity: 3,
                drag: 1.6
            }), t.flash(`rgba(255,214,150,0.8)`, 220), t.cam.shake(.7, .7), t.arena.cheer(1.5)
        }
        let a = this.tang;
        if (a.visible = e >= R.IMPACT && e < R.LAND, a.visible) {
            let n = T((e - R.IMPACT) / .12);
            a.position.set(this.centre.x, 2.75 + (e - R.IMPACT) * .3, .6), a.scale.setScalar(.4 + .75 * I(n) + Math.sin((e - R.IMPACT) * 50) * .03 * (1 - n)), a.quaternion.copy(t.cam.camera.quaternion), a.material.opacity = 1 - T((e - R.LAND + .2) / .2)
        }
    }
    stepScatter(e) {
        let t = this.d,
            n = t.caster.facing;
        if (this.cue(R.BURST)) {
            for (let e = 0; e < 2; e++) this.plateFrom[e].copy(this.plates[e].position), this.plateTurn[e].copy(this.plates[e].quaternion);
            this.plateRest[0].set(this.centre.x - n * .9, .06, 1.55), this.plateRest[1].set(this.centre.x + n * .85, .06, -1.5), t.audio.whoosh(), t.audio.sfx(`thali_clash`, .5, .75)
        }
        let r = 1 - T((e - R.END + .25) / .25);
        for (let n = 0; n < 2; n++) {
            let i = this.plates[n],
                a = n === 0 ? -1 : 1,
                o = R.LAND - .06 + n * .16,
                s = T((e - R.BURST) / (o - R.BURST));
            if (i.position.lerpVectors(this.plateFrom[n], this.plateRest[n], s), i.position.y += Math.sin(s * Math.PI) * 1.5, i.quaternion.slerpQuaternions(this.plateTurn[n], this.flat, k(s)), i.rotateX(Math.sin(s * Math.PI) * a * 2.4), i.rotateZ(s * 5), s >= 1) {
                this.plateDown[n] || (this.plateDown[n] = !0, t.audio.sfx(`thali_clash`, .45, 1.25 + n * .2), t.audio.sfx(`thali_spoon`, .4, .8), t.fx.dust(this.plateRest[n], 1.2), t.fx.particles.emit(this.plateRest[n], {
                    count: 14,
                    speed: 4,
                    color: 16757575,
                    life: .4,
                    size: .12,
                    gravity: 6,
                    drag: 1.5
                }), t.cam.shake(.12, .15));
                let r = e - o,
                    a = Math.exp(-r * 7) * .16;
                i.rotateX(Math.sin(r * 42) * a), i.rotateY(Math.cos(r * 42) * a), i.position.y += a * .5
            }
            i.scale.setScalar(Math.max(.001, (1 - .42 * I(s)) * r))
        }
    }
    stepHeat(e, t) {
        let n = this.d,
            r = 0;
        e >= R.WIND && e < R.IMPACT ? r = ((e - R.WIND) / (R.IMPACT - R.WIND)) ** 2 : e >= R.IMPACT && (r = .16 + .84 * Math.exp(-(e - R.IMPACT) * 3.5));
        for (let e = 0; e < this.plateMats.length; e++) {
            let t = this.plateMats[e];
            t.emissive.copy(this.coolGlow[e]).lerp(U, r), t.emissiveIntensity = 1 + .7 * r
        }
        let i = e => {
            let n = e * P * t * 60;
            return Math.floor(n) + +(Math.random() < n % 1)
        };
        if (e >= R.WIDE && e < R.IMPACT) {
            let t = (e - R.WIDE) / (R.IMPACT - R.WIDE);
            for (let e of [`l`, `r`]) n.casterRig.handWorld(e, this.v1), n.fx.particles.emit(this.v1, {
                count: i(2 + 4 * t),
                speed: 1.6,
                color: Math.random() < .3 ? 16769162 : 16742946,
                life: .35,
                size: .2,
                gravity: -4,
                drag: 2,
                jitter: .08
            });
            if (e >= R.WIND)
                for (let e of this.plates) n.fx.particles.emit(e.position, {
                    count: i(5),
                    speed: 2.5,
                    color: 16747050,
                    life: .4,
                    size: .2,
                    gravity: -2,
                    drag: 2,
                    jitter: 1.1
                })
        }
        for (let t = 0; t < 2; t++) !this.plateDown[t] || e > R.END - .3 || n.fx.particles.emit(this.plateRest[t], {
            count: i(.5),
            speed: .35,
            color: 10132122,
            life: 1.2,
            size: .42,
            gravity: -1.7,
            drag: 1,
            jitter: .5
        })
    }
    stepWreck(e, t) {
        let n = this.d,
            r = this.impactDone && !this.done,
            i = e - R.IMPACT,
            a = 1 - T((e - R.END + .3) / .3);
        if (r && i < .22) {
            let e = 7 * P * t * 60,
                r = Math.floor(e) + +(Math.random() < e % 1);
            this.v1.set(this.centre.x, .5, .1), n.fx.particles.emit(this.v1, {
                count: r,
                speed: 9,
                color: Math.random() < .35 ? 16771496 : 16750648,
                life: .6,
                size: .11,
                gravity: 6,
                drag: .8,
                dir: this.upDir,
                spread: .32,
                jitter: .5
            })
        }
        for (let e = 0; e < W; e++) {
            let t = this.debris[e];
            if (t.visible = r, !r) continue;
            let n = this.debrisVel[e],
                o = Math.min(i, n.y / 6);
            t.position.set(this.centre.x + n.x * o * .55, Math.max(.04, .1 + n.y * o - 6 * o * o), .2 + n.z * o * .55), t.rotation.set(o * (3 + e), o * (2 + e % 5), e), t.scale.setScalar((.05 + e % 5 * .02) * a)
        }
        for (let t = 0; t < this.cracks.length; t++) {
            let i = this.cracks[t],
                o = t === 0 ? R.IMPACT : R.LAND;
            if (i.visible = r && e >= o && (t === 0 || this.down), !i.visible) continue;
            let s = I(T((e - o) / .08)),
                c = (t === 0 ? 4.6 : 2.6) * (.6 + .4 * s);
            i.position.set(t === 0 ? this.centre.x : n.target.x, .02 + t * .004, t === 0 ? .1 : .05), i.rotation.y = t * 1.9, i.scale.set(c, 1, c * .8), i.material.opacity = .9 * a
        }
        let o = this.ember;
        o.visible = r, o.visible && (o.position.set(this.centre.x, .035, .1), o.scale.set(3.4, 1, 2.6), o.material.opacity = (.22 + .6 * Math.exp(-i * 3) + Math.sin(e * 11) * .04) * a)
    }
    stepDiyas(e) {
        let t = this.d,
            n = e >= R.DIYA && e < R.END;
        if (this.lights.visible = n && this.fans > 0, this.caption.visible = e >= R.HALL && e < R.END, this.cue(R.DIYA) && (t.flash(`#000`, 300), t.arena.setMood(0), t.audio.sfx(`shimmer`, .9)), !n) return;
        this.look(K, 1 - k(T((e - R.LIGHTS) / .5)));
        let r = I(T((e - R.DIYA) / .3)) * (1 - T((e - R.LIGHTS) / .5)),
            i = t.arena;
        for (let t = 0; t < this.fans; t++) {
            i.fanHead(t, this.head);
            let n = this.head.x > 0 ? -1 : 1,
                r = T((Math.hypot(this.head.x, this.head.z + 1) - 7.5) / 6),
                a = e - R.DIYA - .12 - r * .55 - this.phase[t] / (Math.PI * 2) * .12;
            this.lightPos[t * 3] = this.head.x + n * .3, this.lightPos[t * 3 + 1] = a > 0 ? this.head.y - .15 + Math.sin(e * 9 + this.phase[t]) * .01 : -50, this.lightPos[t * 3 + 2] = this.head.z
        }
        this.lights.geometry.getAttribute(`position`).needsUpdate = !0;
        let a = this.lights.material;
        a.opacity = r, a.size = .9 + Math.sin(e * 13) * .06;
        let o = this.caption;
        o.position.set(0, 3.3, -.5), o.quaternion.copy(t.cam.camera.quaternion), o.scale.setScalar(.85 + .15 * I(T((e - R.HALL) / .3))), o.material.opacity = r
    }
    stepCamera(e) {
        let t = this.d,
            n = t.caster,
            r = t.target,
            i = n.facing,
            a = this.v2,
            o = this.v3;
        if (e < R.CROWD) a.set(n.x, 2.15, 0), o.set(n.x + i * 1.3, 1.35, 3.9), t.cam.set(o, a, e < .2 ? 12 : 4, 44);
        else if (e < R.WHIP) {
            let n = -i;
            a.set(n * 9.5, 1.6, -.5 - (e - R.CROWD) * 1.6), o.set(n * 4.2, 2.1, 3.2), t.cam.set(o, a, this.cue(R.CROWD) ? 30 : 3, 46), this.cue(R.CROWD) && t.cam.snap(!0)
        } else if (e < R.CLOSE) {
            let n = i;
            a.set(n * 9.5, 1.6, -3 + (e - R.WHIP) * 1.6), o.set(n * 4.2, 2.1, 3.2), t.cam.set(o, a, e < R.WHIP + .25 ? 9 : 3, 46), t.cam.tilt(.06 * i)
        } else if (e < R.THROW) {
            let n = (e - R.CLOSE) / (R.THROW - R.CLOSE);
            a.set(r.x, 1.5, 0), o.set(r.x - i * 1.2, 1.5, 3.6 - 1 * n), t.cam.set(o, a, this.cue(R.CLOSE) ? 30 : 3, 40), t.cam.tilt(-.12 * i), this.cue(R.CLOSE) && t.cam.snap(!0)
        } else if (e < R.WIDE) {
            t.cam.tilt(0);
            let e = (n.x + r.x) / 2;
            a.set(e + i * .4, 1.7, 0), o.set(e + i * .4, 2.1, 7), t.cam.set(o, a, this.cue(R.THROW) ? 30 : 4, 46), this.cue(R.THROW) && t.cam.snap(!0)
        } else if (e < R.BURST) {
            let n = I(T((e - R.IMPACT) / (R.BURST - R.IMPACT)));
            a.set(this.centre.x, 1.45 - .15 * n, 0), o.set(this.centre.x + i * .4, 1.9 - .3 * n, 5.6 - 1.2 * n), t.cam.set(o, a, 6, 48 - 4 * n)
        } else if (e < R.LAND) {
            let n = (e - R.BURST) / (R.LAND - R.BURST),
                s = this.centre.x + (r.x - this.centre.x) * .6 + i * .3;
            a.set(s, 1.3 - .3 * n, 0), o.set(s + i * .5, 1.5 - .4 * n, 4.6 + 1.8 * I(n)), t.cam.set(o, a, 5, 46)
        } else if (e < R.HALL) {
            let n = (e - R.LAND) / (R.HALL - R.LAND);
            a.set(r.x - i * 1.7, .6, 0), o.set(r.x + i * (1.5 - .3 * n), .62, 2.9 - .5 * n), t.cam.set(o, a, this.cue(R.LAND) ? 30 : 2, 40), this.cue(R.LAND) && t.cam.snap(!0), t.cam.tilt(.05 * i)
        } else if (e < R.LIGHTS + .3) t.cam.tilt(0), a.set(0, 1.4, -2.5), o.set(0, 3.6, 10.5), t.cam.set(o, a, this.cue(R.HALL) ? 30 : 1.5, 52), this.cue(R.HALL) && t.cam.snap(!0);
        else {
            let e = (n.x + r.x) / 2;
            a.set(e, 1.1, 0), o.set(e, 1.8, 7.5), t.cam.set(o, a, 2.2, 42)
        }
        e >= R.END - .05 && t.cam.tilt(0)
    }
    dispose() {
        let e = this.d;
        e.cam.tilt(0), this.timeScale = 1, this.look(null), e.scene.remove(this.root);
        let t = new Set;
        this.root.traverse(e => {
            let n = e;
            n.geometry && n.geometry.dispose();
            let r = n.material;
            if (r)
                for (let e of Array.isArray(r) ? r : [r]) t.add(e)
        });
        for (let e of t) {
            let t = e.map;
            t && !t.userData.shared && !this.owned.includes(t) && t.dispose(), e.dispose()
        }
        for (let e of this.owned) e.dispose()
    }
};
R.END;
export {
    $ as ModiThaliSuper
};