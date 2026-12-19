import {
    G as e,
    N as t,
    Q as n,
    W as r,
    dt as i,
    et as a,
    g as o,
    h as s,
    q as c,
    tt as l,
    x as u,
    xt as d
} from "./three-JO4bes34.js";
import {
    n as f,
    r as p
} from "./types-BcWGTVRW.js";
import {
    D as m,
    _ as h,
    c as g,
    g as _,
    h as v,
    i as y,
    l as b,
    m as x,
    n as S,
    p as C,
    r as w,
    s as T
} from "./main-CCWTWGpF.js";
var E = 5,
    D = .25,
    O = `"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`,
    k = `"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif`;

function A(e) {
    let t = g(e) - 1;
    return 1 + 2.70158 * t * t * t + 1.70158 * t * t
}

function j(e, t, n, r, i, a) {
    e.beginPath(), e.moveTo(t + a, n), e.arcTo(t + r, n, t + r, n + i, a), e.arcTo(t + r, n + i, t, n + i, a), e.arcTo(t, n + i, t, n, a), e.arcTo(t, n, t + r, n, a), e.closePath()
}

function M(e, t, n, r, i, a, o = k, s = `bold`) {
    let c = a;
    for (e.font = `${s} ${c}px ${o}`; c > 10 && e.measureText(t).width > i;) c -= 2, e.font = `${s} ${c}px ${o}`;
    e.textAlign = `center`, e.textBaseline = `middle`, e.fillText(t, n, r)
}

function N(e, t = .25, n = .6) {
    return new c({
        color: e,
        emissive: e,
        emissiveIntensity: t,
        roughness: n,
        metalness: .1
    })
}
var P = .5,
    F = class extends T {
        constructor(e, n) {
            super(e), p(this, `plan`, void 0), p(this, `root`, new t), p(this, `prev`, -1), p(this, `struck`, !1), p(this, `landed`, !1), p(this, `f`, void 0), p(this, `foe`, void 0), p(this, `me`, void 0), p(this, `freeze`, 0), p(this, `down`, !1), p(this, `fromX`, 0), p(this, `owned`, []), p(this, `targetRoot`, void 0), p(this, `targetScale`, new d(1, 1, 1)), p(this, `tf`, {
                x: 0,
                y: 0,
                z: 0,
                yaw: 0,
                roll: 0
            }), this.plan = n, this.f = e.caster.facing, this.foe = e.target.char.name, this.me = e.caster.char.name, this.targetRoot = e.targetRig.root ?? null, this.targetRoot && this.targetScale.copy(this.targetRoot.scale), e.scene.add(this.root)
        }
        cue(e) {
            return this.t >= e && this.prev < e
        }
        span(e, t) {
            return g((this.t - e) / (t - e))
        }
        own(e) {
            return e && this.owned.push(e), e
        }
        add(e, t = !1) {
            return e.visible = t, this.root.add(e), e
        }
        card(t, i, a, o) {
            let s = this.own(y(t, i, o)),
                c = new r(new n(a * t / i, a), new e({
                    map: s,
                    color: 16777215,
                    transparent: !0,
                    depthWrite: !1,
                    side: 2,
                    toneMapped: !1
                }));
            return c.renderOrder = 5, this.add(c)
        }
        emoji(e, t) {
            return this.card(256, 256, t, t => {
                t.font = `200px ${O}`, t.textAlign = `center`, t.textBaseline = `middle`, t.fillText(e, 128, 142)
            })
        }
        word(e, t, n, r = `#160800`) {
            let i = S(e, t, n, r);
            return i.material.toneMapped = !1, i.renderOrder = 7, this.add(i)
        }
        face(e, t = 0) {
            e.quaternion.copy(this.d.cam.camera.quaternion), t && e.rotateZ(t)
        }
        fade(e, t) {
            let n = e.material;
            n.transparent = !0, n.opacity = g(t)
        }
        slamWord(e, t, n, r, i, a = .6, o = 0) {
            let s = this.t;
            if (e.visible = s >= t && s < n, !e.visible) return !1;
            let c = g((s - t) / .12);
            return e.position.set(r, i + (s - t) * .1, a), e.scale.setScalar(.35 + .65 * A(c) + Math.sin((s - t) * 50) * .03 * (1 - c)), this.face(e, o), this.underHud(e), this.fade(e, (n - s) / .3), !0
        }
        underHud(e) {
            let t = this.d.cam.camera;
            e.geometry.boundingBox || e.geometry.computeBoundingBox();
            let n = e.geometry.boundingBox.max.y * e.scale.y,
                r = this.v2.copy(e.position).project(t),
                i = this.v3.copy(e.position);
            i.y += n, i.project(t);
            let a = i.y - r.y;
            i.y > P && a > 1e-4 && r.z > -1 && r.z < 1 && (e.position.y -= (i.y - P) * n / a)
        }
        burst(e, t, n, r, i = .14, a = .6, o = 4) {
            this.d.fx.particles.emit(e, {
                count: Math.max(3, Math.round(n * w)),
                speed: r,
                color: t,
                life: a,
                size: i,
                gravity: o,
                drag: 1.6
            })
        }
        shot(e, t, n, r, i, a, o, s = 3, c = -1) {
            let l = c >= 0 && this.cue(c);
            this.d.cam.set(this.v3.set(e, t, n), this.v2.set(r, i, a), l ? 30 : s, o), l && this.d.cam.snap(!0)
        }
        pointPose(e, t = 1) {
            let n = v(e, this.d.caster.char.id);
            return C(n, h(n, {
                spineF: .12,
                headF: .05,
                rShF: 1.5,
                rShO: .05,
                rShT: 0,
                rEl: .05,
                rHand: 0,
                lShF: .2,
                lShO: .35,
                lEl: 1.5,
                lHand: 0
            }), t)
        }
        armsUpPose(e, t = 1, n = .4) {
            let r = v(e, this.d.caster.char.id);
            return C(r, h(r, {
                spineF: -.12,
                headF: -.25,
                rShF: 2.8,
                rShO: n,
                rShT: 0,
                rEl: .15,
                rHand: 1,
                lShF: 2.8,
                lShO: n,
                lShT: 0,
                lEl: .15,
                lHand: 1
            }), t)
        }
        holdUpPose(e, t = 1) {
            let n = v(e, this.d.caster.char.id);
            return C(n, h(n, {
                spineF: .05,
                rShF: 1.75,
                rShO: .2,
                rShT: 0,
                rEl: .9,
                rHand: 0,
                lShF: .25,
                lShO: .3,
                lEl: 1.2,
                lHand: 0
            }), t)
        }
        coverPose(e, t = 1) {
            let n = _(e, this.d.target.char.id),
                r = Math.sin(e * 34) * .05 * t;
            return C(n, h(n, {
                rootY: -.22,
                spineF: -.15,
                headF: -.6 + r,
                headT: r,
                lShF: 2.3,
                lShO: .5,
                lShT: 0,
                lEl: 1.5,
                lHand: 1,
                rShF: 2.3,
                rShO: .5,
                rShT: 0,
                rEl: 1.5,
                rHand: 1
            }), t)
        }
        flinchPose(e, t = 1) {
            let n = _(e, this.d.target.char.id),
                r = Math.sin(e * 26);
            return C(n, h(n, {
                rootY: -.12,
                spineF: -.25 + r * .08,
                spineT: r * .2,
                headF: -.2,
                headT: -r * .3,
                lShF: 1.3 + r * .3,
                lShO: .5,
                lEl: 1.9,
                lHand: 1,
                rShF: 1.3 - r * .3,
                rShO: .5,
                rEl: 1.9,
                rHand: 1
            }), t)
        }
        flatPose(e) {
            return h(_(e, this.d.target.char.id), {
                spineF: 0,
                headF: -.1,
                headT: 0,
                rootY: 0,
                lShF: .1,
                lShO: 1.25,
                lShT: 0,
                lEl: .5,
                lHand: 1,
                rShF: .1,
                rShO: 1.25,
                rShT: 0,
                rEl: .5,
                rHand: 1
            })
        }
        tumblePose(e) {
            let t = Math.sin(e * 17),
                n = Math.cos(e * 13);
            return h(_(e, this.d.target.char.id), {
                rootY: 0,
                spineF: -.25 + t * .15,
                headF: -.35,
                headT: n * .4,
                lShF: 2.2 + t * .6,
                lShO: .9,
                lShT: 0,
                lEl: .5 + n * .3,
                lHand: 1,
                rShF: 1.6 - t * .6,
                rShO: .9,
                rShT: 0,
                rEl: .5 - n * .3,
                rHand: 1,
                lThF: .7 + n * .5,
                lKn: .9 + t * .4,
                rThF: .2 - n * .5,
                rKn: .7 - t * .4
            })
        }
        ballPose(e) {
            return h(_(e, this.d.target.char.id), {
                rootY: -.3,
                spineF: .9,
                headF: .5,
                headT: 0,
                lShF: 1.2,
                lShO: .2,
                lEl: 2.1,
                lHand: 0,
                rShF: 1.2,
                rShO: .2,
                rEl: 2.1,
                rHand: 0,
                lThF: 1.9,
                lKn: 2.2,
                rThF: 1.9,
                rKn: 2.2
            })
        }
        lyingPose(e, t = 0) {
            return x(e, t)
        }
        place(e, t, n = 0, r = 0, i = 0) {
            let a = this.tf;
            a.x = e, a.y = t, a.z = n, a.yaw = r, a.roll = i, this.targetTf = a
        }
        size(e, t = e, n = e) {
            let r = this.targetScale;
            this.targetRoot?.scale.set(r.x * Math.max(.001, e), r.y * Math.max(.001, t), r.z * Math.max(.001, n))
        }
        get frontYaw() {
            return Math.atan2(-this.f, .7)
        }
        finish(e, t, n) {}
        rest() {
            return this.fromX + this.f * 1.6
        }
        onLand() {
            let e = this.d,
                t = this.v1.set(e.target.x, .05, .1);
            e.audio.thud(), e.fx.dust(t, 2), e.fx.shockwave(t, 14207144, .45, 1.4), e.cam.shake(.25, .25)
        }
        acrossX(e = 2.4) {
            return this.d.caster.x - this.f * e
        }
        pocket(n, a, o, c = 16) {
            let l = new t;
            l.position.set(0, n, 0);
            let d = new i(c, 24, 16),
                f = d.attributes.position,
                p = new Float32Array(f.count * 3),
                m = new u(a),
                h = new u(o),
                _ = new u;
            for (let e = 0; e < f.count; e++) _.copy(h).lerp(m, g(f.getY(e) / c * .5 + .5)), p[e * 3] = _.r, p[e * 3 + 1] = _.g, p[e * 3 + 2] = _.b;
            return d.setAttribute(`color`, new s(p, 3)), l.add(new r(d, new e({
                vertexColors: !0,
                side: 1,
                fog: !1,
                toneMapped: !1
            }))), this.add(l)
        }
        dots(e, t, n, r, i = 1) {
            let c = new Float32Array(e * 3);
            for (let n = 0; n < e; n++) {
                let e = n * .618034 % 1 * 2 - 1,
                    r = n * 2.399963,
                    a = t * (.55 + .45 * (n * .754877 % 1)),
                    o = Math.sqrt(1 - e * e);
                c[n * 3] = Math.cos(r) * o * a, c[n * 3 + 1] = e * a * i, c[n * 3 + 2] = Math.sin(r) * o * a
            }
            let u = new o;
            return u.setAttribute(`position`, new s(c, 3)), new a(u, new l({
                color: n,
                size: r,
                sizeAttenuation: !0,
                fog: !1,
                toneMapped: !1,
                transparent: !0,
                depthWrite: !1
            }))
        }
        pace(e) {
            let t = this.plan,
                n = t.hitAt + (t.slowFor ?? .15),
                r = e < n ? D : D + .75 * g((e - n) / .15);
            for (let [n, i, a] of t.slows ?? []) e < n || (r = Math.min(r, e < i ? a : a + (1 - a) * g((e - i) / .12)));
            return r
        }
        look(e, t = 1) {
            this.d.arena.setLook?.(e, t)
        }
        get fans() {
            let e = this.d.arena.fanCount;
            return typeof e == `number` ? e : 0
        }
        step(e) {
            let t = this.d,
                n = this.plan;
            if (this.freeze > 0) {
                --this.freeze === 0 && (this.timeScale = D, t.audio.earRing(1.2), t.audio.sfx(`whoom`, .9));
                return
            }
            this.prev = this.t, this.t += e;
            let r = this.t,
                i = t.caster,
                a = t.target;
            if (this.settleTarget(e), this.landed && (this.timeScale = this.pace(r)), this.cue(.001) && t.arena.setMood(.15), n.look && this.look(n.look, b(Math.min(g(r / .8), g((n.end - r) / .5)))), this.casterPose = v(r, i.char.id), this.struck || (this.targetPose = _(r, a.char.id)), this.show(r, e), !this.struck && r >= n.hitAt) {
                this.struck = !0;
                let e = a.hp;
                if (this.fromX = a.x, this.landSuperHit(e, this.f, 1.4, 5.5), this.done) return;
                a.hp < e && (this.landed = !0, this.freeze = E, this.timeScale = 0), this.onHit(this.landed)
            }
            if (this.struck) {
                if (!this.landed) this.targetPose = null, a.update(f(), i.x);
                else if (this.down) this.targetPose = null;
                else {
                    let e = r - n.hitAt,
                        t = n.finishFor ?? 0;
                    e < t ? this.finish(e, e / t, r) : this.putDown()
                }
            }
            r >= n.end && (this.done = !0)
        }
        putDown() {
            let e = this.d.target;
            this.down = !0, this.targetRoot?.scale.copy(this.targetScale), this.targetTf = null, e.x = Math.max(-m + .6, Math.min(m - .6, this.rest())), this.layFlat(), this.targetPose = null, this.onLand()
        }
        dispose() {
            let e = this.d;
            e.cam.tilt(0), this.targetTf = null, this.targetRoot?.scale.copy(this.targetScale), this.timeScale = 1, this.look(null), e.scene.remove(this.root);
            let t = new Set,
                n = new Set;
            this.root.traverse(e => {
                let r = e;
                r.geometry && n.add(r.geometry);
                let i = r.material;
                if (i)
                    for (let e of Array.isArray(i) ? i : [i]) t.add(e)
            });
            for (let e of n) e.dispose();
            for (let e of t) {
                let t = e.map;
                t && !t.userData.shared && !this.owned.includes(t) && t.dispose(), e.dispose()
            }
            for (let e of this.owned) e.dispose()
        }
    };
export {
    M as a, A as i, F as n, j as o, k as r, N as s, O as t
};