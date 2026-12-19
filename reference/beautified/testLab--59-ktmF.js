import "./rooms-gTsKdpkn.js";
import {
    r as e,
    t
} from "./types-BcWGTVRW.js";
import {
    C as n,
    S as r,
    T as i,
    a,
    b as o,
    w as s,
    x as c,
    y as l
} from "./main-CCWTWGpF.js";
var u = `ss-lab:story-backup`,
    d = `ss-lab:options`,
    f = {
        lalu: `road`,
        nitin: `road`,
        yogi: `road`
    },
    p = [...n, ...t.filter(e => !i(e))],
    m = class {
        constructor(t) {
            e(this, `host`, void 0), e(this, `root`, document.createElement(`div`)), e(this, `panel`, document.createElement(`div`)), e(this, `bar`, document.createElement(`div`)), e(this, `job`, null), e(this, `winJob`, null), e(this, `storyTest`, !1), e(this, `fights`, new WeakMap), e(this, `savedRemote`, null), e(this, `opts`, {
                autoWin: !0,
                showSuper: !0,
                blocked: !1
            }), this.host = t;
            try {
                Object.assign(this.opts, JSON.parse(sessionStorage.getItem(d) ?? `{}`))
            } catch {}
            this.root.id = `test-lab`, this.root.innerHTML = `<style>${h}</style>`;
            let n = document.createElement(`button`);
            n.className = `lab-toggle`, n.type = `button`, n.title = `Test lab (local testing only)`, n.textContent = `🧪`, n.addEventListener(`click`, () => this.open(!this.panel.classList.contains(`open`))), this.panel.className = `lab-panel`, this.bar.className = `lab-bar`, this.root.append(n, this.panel, this.bar), document.body.append(this.root), this.render()
        }
        open(e) {
            this.panel.classList.toggle(`open`, e), e && this.render()
        }
        render() {
            let e = sessionStorage.getItem(u) !== null,
                t = e => {
                    let t = r[e];
                    return `<button type="button" data-super="${e}" style="--a:${i(e)?s[e].accent:t.accent}"><b>${t.name}</b><small>${t.superName}</small></button>`
                };
            this.panel.innerHTML = `
      <header><span>🧪 TEST LAB</span><button type="button" data-close aria-label="Close">✕</button></header>
      <p class="lab-note">Local testing only. Never shown on the live site.</p>
      <h3>Supers <small>tap one to watch it straight away</small></h3>
      <label><input type="checkbox" data-opt="blocked" ${this.opts.blocked?`checked`:``}> Opponent is blocking (the super should do nothing)</label>
      <div class="lab-sub">Chapter 2 bosses</div>
      <div class="lab-grid">${n.map(t).join(``)}</div>
      <button type="button" class="lab-wide" data-all="bosses">▶ Watch all 5 boss supers in a row</button>
      <div class="lab-sub">Chapter 1</div>
      <div class="lab-grid">${p.filter(e=>!i(e)).map(t).join(``)}</div>
      <button type="button" class="lab-wide" data-all="everyone">▶ Watch every super in a row</button>
      ${l.length?`<h3>Super Styles <small>other looks, same damage</small></h3>
      <div class="lab-grid">${l.map(e=>`<button type="button" data-style="${e.id}" style="--a:${r[e.char].accent}"><b>${r[e.char].name}</b><small>${e.name}</small></button>`).join(``)}</div>
      ${l.map(e=>`<label><input type="checkbox" data-equip="${e.id}" ${c(e.char)===e.id?`checked`:``}> Use ${e.name} in my own ${r[e.char].name} matches</label>`).join(``)}`:``}
      <h3>Story &amp; cutscenes</h3>
      <label><input type="checkbox" data-opt="autoWin" ${this.opts.autoWin?`checked`:``}> Skip the fights (win each one automatically)</label>
      <label><input type="checkbox" data-opt="showSuper" ${this.opts.showSuper?`checked`:``}> …after the boss shows their super</label>
      <button type="button" class="lab-wide gold" data-story="full">▶ Operation Kohinoor: the full story (intro → finale)</button>
      <div class="lab-sub">Start at</div>
      <div class="lab-row">${n.map(e=>`<button type="button" data-story="${e}" style="--a:${s[e].accent}">${s[e].stage}. ${e===`queen_elizabeth`?`RANI + FINALE`:s[e].nameplate}</button>`).join(``)}</div>
      <button type="button" class="lab-wide" data-portal>▶ Chapter 1 ending: beat Mbapu</button>
      ${e?`<button type="button" class="lab-wide restore" data-restore>↩ Restore my real progress (saved before the story test)</button>`:``}
    `, this.panel.querySelector(`[data-close]`).addEventListener(`click`, () => this.open(!1)), this.panel.querySelectorAll(`[data-super]`).forEach(e => e.addEventListener(`click`, () => this.watch(e.dataset.super, null))), this.panel.querySelectorAll(`[data-style]`).forEach(e => e.addEventListener(`click`, () => {
                let t = l.find(t => t.id === e.dataset.style);
                t && this.watch(t.char, null, t.id)
            })), this.panel.querySelectorAll(`[data-equip]`).forEach(e => e.addEventListener(`change`, () => {
                let t = l.find(t => t.id === e.dataset.equip);
                t && (o(t.char, e.checked ? t.id : null), a(e.checked ? `${t.name} equipped for ${r[t.char].name}` : `${r[t.char].name} back to ${r[t.char].superName}`, `info`, 1800))
            })), this.panel.querySelectorAll(`[data-all]`).forEach(e => e.addEventListener(`click`, () => {
                let t = e.dataset.all === `bosses` ? [...n] : [...p];
                this.watch(t[0], t)
            })), this.panel.querySelectorAll(`[data-opt]`).forEach(e => e.addEventListener(`change`, () => {
                this.opts[e.dataset.opt] = e.checked, sessionStorage.setItem(d, JSON.stringify(this.opts))
            })), this.panel.querySelectorAll(`[data-story]`).forEach(e => e.addEventListener(`click`, () => this.story(e.dataset.story))), this.panel.querySelector(`[data-portal]`)?.addEventListener(`click`, () => this.portal()), this.panel.querySelector(`[data-restore]`)?.addEventListener(`click`, () => this.restore())
        }
        busy() {
            return this.host.online() ? (a(`Leave online play to use the test lab.`, `info`, 2600), !0) : !1
        }
        watch(e, t, n = null) {
            if (this.busy()) return;
            this.open(!1), this.winJob = null;
            let r = e === `modi` ? `rahul` : `modi`,
                a = i(e) ? s[e].arena : f[e] ?? `sansad`;
            this.job = {
                caster: e,
                playAll: t,
                step: `load`,
                t: 0,
                sawSuper: !1,
                style: n
            }, this.showBar();
            let o = this.job;
            Promise.all([this.host.versus(r, e, a), this.host.clipReady(l.find(e => e.id === n)?.clip), this.host.styleReady(n)]).then(() => {
                this.job === o && (o.step = `wait`)
            })
        }
        replay() {
            let e = this.host.battle();
            this.job && e && e.phase === `fight` && (this.job.step = `arm`, this.job.t = 0, this.job.sawSuper = !1, this.showBar())
        }
        next(e) {
            if (!this.job) return;
            let t = this.job.playAll ?? p,
                n = t[(t.indexOf(this.job.caster) + e + t.length) % t.length];
            this.watch(n, this.job.playAll)
        }
        stopAll() {
            this.job = null, this.winJob = null, this.storyTest = !1;
            let e = this.host.battle();
            e && (e.labHold = !1), this.bar.classList.remove(`show`)
        }
        exit() {
            this.stopAll(), this.host.exit()
        }
        showBar() {
            let e = this.job;
            if (!e) {
                this.bar.classList.remove(`show`);
                return
            }
            let t = r[e.caster],
                n = e.playAll ?? p,
                i = `${n.indexOf(e.caster)+1}/${n.length}`,
                a = e.step === `load` || e.step === `wait` ? `getting ready…` : e.step === `done` ? e.playAll ? `next one coming…` : `done` : `playing`;
            this.bar.innerHTML = `
      <span class="lab-what">🧪 <b>${t.name}</b> · ${l.find(t=>t.id===e.style)?.name??t.superName} <small>${i} · ${a}</small></span>
      <button type="button" data-b="prev" title="Previous">◀</button>
      <button type="button" data-b="replay" title="Replay">↻ Replay</button>
      <button type="button" data-b="next" title="Next">Next ▶</button>
      <button type="button" data-b="exit" title="Exit">✕</button>`, this.bar.classList.add(`show`), this.bar.querySelectorAll(`[data-b]`).forEach(e => e.addEventListener(`click`, () => {
                let t = e.dataset.b;
                t === `prev` ? this.next(-1) : t === `next` ? this.next(1) : t === `replay` ? this.replay() : this.exit()
            }))
        }
        ready(e, t = 2.8) {
            let [n, r] = e.fighters;
            for (let e of [n, r]) e.hp = e.maxHp, e.attack = null, e.vx = 0, e.vy = 0, e.y = 0, e.grounded = !0, e.forceState(`idle`);
            n.x = -t / 2, r.x = t / 2, n.facing = 1, r.facing = -1
        }
        stepJob(e) {
            let t = this.job,
                n = this.host.battle();
            if (t && n && t.step !== `load`) {
                if (n.labHold = !0, t.t += e, t.step === `wait`) {
                    if (n.phase !== `fight`) return;
                    t.step = `arm`, t.t = 0, this.showBar()
                }
                if (t.step === `arm`) {
                    if (n.phase !== `fight` || (t.t < .15 && this.ready(n), t.t < .6)) return;
                    let e = n.fighters.findIndex(e => e.char.id === t.caster);
                    if (e < 0) return;
                    if (n.styles[e] = t.style, this.opts.blocked) {
                        let i = n.fighters[+(e === 0)];
                        i.holdingBack = !0;
                        let o = i.hp;
                        if (n.fireSuper(e) === `blocked`) {
                            let e = i.hp === o && n.phase === `fight`;
                            a(`${r[t.caster].name}: ${e?`SUPER BLOCKED ✓`:`super still hurt ✗`}`, e ? `info` : `lock`, 1600), t.step = `done`, t.t = 0, this.showBar();
                            return
                        }
                    } else n.triggerSuper(e);
                    t.step = `play`, t.t = 0, t.sawSuper = !1, this.showBar()
                } else if (t.step === `play`) n.phase === `super` ? t.sawSuper = !0 : t.sawSuper && n.phase === `fight` ? (t.step = `done`, t.t = 0, this.showBar()) : !t.sawSuper && t.t > 2 && (t.step = `arm`, t.t = 0);
                else if (t.step === `done` && t.playAll && t.t > 1.4) {
                    let e = t.playAll.indexOf(t.caster);
                    e < t.playAll.length - 1 ? this.watch(t.playAll[e + 1], t.playAll) : (t.playAll = null, this.showBar(), a(`All supers played!`, `gold`, 2400))
                }
            }
        }
        backup() {
            sessionStorage.getItem(u) === null && sessionStorage.setItem(u, JSON.stringify({
                saved: this.host.progress.snapshot()
            })), this.host.progress.remote && (this.savedRemote = this.host.progress.remote, this.host.progress.remote = null)
        }
        restore() {
            let e = sessionStorage.getItem(u);
            if (e !== null) {
                this.stopAll(), this.host.story.active && this.host.story.quit();
                try {
                    this.host.progress.restoreSnapshot(JSON.parse(e).saved)
                } catch {
                    return
                }
                sessionStorage.removeItem(u), this.savedRemote && (this.host.progress.remote = this.savedRemote), this.savedRemote = null, this.host.exit(), this.render(), a(`Your real progress is back.`, `gold`, 2600)
            }
        }
        story(e) {
            if (this.busy()) return;
            this.open(!1), this.stopAll(), this.backup();
            let t = this.host.progress;
            if (e === `full`) this.host.startStory(!0);
            else {
                t.replayJourney();
                for (let r of n) {
                    if (r === e) break;
                    t.recordWin(r)
                }
                this.host.startStory(!1)
            }
            this.storyTest = !0, this.render(), a(this.opts.autoWin ? `Story test: fights are skipped. SKIP still speeds up a cutscene.` : `Story test: you play the fights.`, `info`, 3200)
        }
        stepStory(e) {
            let t = this.host.story,
                n = this.host.battle();
            t.state === `IDLE` && (this.storyTest = !1), this.storyTest && this.opts.autoWin && n && t.state === `FIGHTING` && this.autoWin(n, e, this.opts.showSuper)
        }
        portal() {
            if (this.busy()) return;
            this.open(!1), this.stopAll(), this.winJob = {
                stage: `load`
            };
            let e = this.winJob;
            this.host.versus(`modi`, `mbapu`, `sansad`).then(() => {
                this.winJob === e && (e.stage = `run`)
            }), a(`Chapter 1 ending: Mbapu goes down.`, `info`, 3e3)
        }
        stepWin(e) {
            let t = this.host.battle();
            this.winJob && this.winJob.stage === `run` && t && (t.phase === `matchOver` || t.phase === `done` ? t.labHold = !1 : this.autoWin(t, e, !1))
        }
        autoWin(e, t, n) {
            let r = this.fights.get(e);
            if (r || (r = {
                    t: 0,
                    superStarted: !1,
                    sawSuper: !1,
                    wait: 0
                }, this.fights.set(e, r)), e.phase === `super`) {
                r.sawSuper = !0;
                return
            }
            if (e.phase !== `fight`) {
                r.wait = 0;
                return
            }
            e.labHold = !0, r.t += t;
            let i = +(e.playerSide === 0);
            if (n && !r.superStarted) {
                if (r.t < .15 && this.ready(e), r.t < .9) return;
                r.superStarted = !0, e.triggerSuper(i);
                return
            }
            if (n && !r.sawSuper && r.t < 3 || (r.wait += t, r.wait < (n ? .7 : 1))) return;
            let a = e.fighters[i],
                o = e.fighters[e.playerSide];
            a.hp <= 0 || (a.knockOut(Math.sign(a.x - o.x) || 1, 3.4, 6.5), r.wait = 0)
        }
        update(e) {
            this.stepJob(e), this.stepStory(e), this.stepWin(e);
            let t = this.host.battle();
            this.job && this.job.step !== `load` && !t && this.stopAll()
        }
    },
    h = `
#test-lab { position: fixed; z-index: 2147483000; font: 13px/1.35 system-ui, -apple-system, Segoe UI, sans-serif; color: #f4ecff; }
#test-lab button { font: inherit; color: inherit; cursor: pointer; }
#test-lab .lab-toggle { position: fixed; left: 8px; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; border-radius: 50%;
  border: 2px solid #b48cff; background: rgba(28, 12, 52, 0.88); font-size: 20px; box-shadow: 0 0 14px rgba(160, 100, 255, 0.55); }
#test-lab .lab-panel { position: fixed; left: 56px; top: 50%; transform: translateY(-50%); width: min(420px, calc(100vw - 72px)); max-height: 90vh;
  overflow: auto; display: none; padding: 10px 12px 12px; border-radius: 14px; background: rgba(20, 10, 38, 0.96); border: 1px solid #6f4bb8;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6); }
#test-lab .lab-panel.open { display: block; }
#test-lab header { display: flex; justify-content: space-between; align-items: center; font-weight: 800; letter-spacing: 1.5px; }
#test-lab header button { background: none; border: 0; font-size: 16px; }
#test-lab .lab-note { margin: 2px 0 6px; opacity: 0.6; font-size: 11px; }
#test-lab h3 { margin: 10px 0 4px; font-size: 13px; letter-spacing: 1px; text-transform: uppercase; color: #ffd166; }
#test-lab h3 small { text-transform: none; letter-spacing: 0; color: #cdbbe8; font-weight: 400; margin-left: 6px; }
#test-lab .lab-sub { margin: 6px 0 4px; font-size: 11px; opacity: 0.7; text-transform: uppercase; letter-spacing: 1px; }
#test-lab .lab-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 6px; }
#test-lab .lab-grid button, #test-lab .lab-row button { text-align: left; padding: 6px 8px; border-radius: 8px; background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--a, #8a6bd6); border-left-width: 4px; }
#test-lab .lab-grid button:hover, #test-lab .lab-row button:hover, #test-lab .lab-wide:hover { background: rgba(255, 255, 255, 0.14); }
#test-lab .lab-grid b { display: block; font-size: 12px; letter-spacing: 0.5px; }
#test-lab .lab-grid small { display: block; font-size: 10px; opacity: 0.75; }
#test-lab .lab-row { display: flex; flex-wrap: wrap; gap: 6px; }
#test-lab .lab-row button { font-size: 11px; font-weight: 700; }
#test-lab .lab-wide { display: block; width: 100%; margin-top: 6px; padding: 8px; border-radius: 8px; background: rgba(140, 90, 230, 0.25); border: 1px solid #8a6bd6; font-weight: 700; text-align: center; }
#test-lab .lab-wide.gold { background: rgba(255, 190, 60, 0.2); border-color: #ffc93a; }
#test-lab .lab-wide.restore { background: rgba(60, 200, 120, 0.2); border-color: #39d27a; }
#test-lab label { display: block; margin: 4px 0; cursor: pointer; }
#test-lab .lab-bar { position: fixed; left: 50%; top: 92px; transform: translateX(-50%); display: none; align-items: center; gap: 6px; padding: 6px 8px;
  border-radius: 12px; background: rgba(20, 10, 38, 0.92); border: 1px solid #6f4bb8; white-space: nowrap; max-width: calc(100vw - 20px); }
#test-lab .lab-bar.show { display: flex; }
#test-lab .lab-bar .lab-what small { opacity: 0.7; margin-left: 4px; }
#test-lab .lab-bar button { padding: 4px 9px; border-radius: 8px; background: rgba(255, 255, 255, 0.1); border: 1px solid #8a6bd6; font-weight: 700; }
html.touch #test-lab { font-size: 11px; }
html.touch #test-lab .lab-bar { top: 56px; }
`;
export {
    m as TestLab
};