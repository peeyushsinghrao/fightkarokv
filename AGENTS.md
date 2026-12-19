# AGENTS.md — Sansad Showdown (`SANSAD-SHOWDOWN`) Master Context & Knowledge Base

## 1. Mission & Project Stage
- **Workspace**: `e:\PROJECT\games\SANSAD-SHOWDOWN`
- **Target Reversed**: `https://fightkaro.com/` (**Sansad Showdown — Political Satire Fighter**)
- **Current Phase**: **Stage 1 Complete (100% Static & Asset Reverse Engineering + Dossier + Local Mirror)**
- **Stage 2 (approved by user 2026-12-18)**: build a **same-to-same** clone. Reuse ALL original assets from `reference/site-mirror/`. Strategy: run the original pinned client unmodified, served by our own backend (`app/`); then rebuild readable source from `reference/beautified/` piece by piece, checking behaviour against the pinned client.

---

## 2. Canonical Directory Inventory
| Path | Contents |
| :--- | :--- |
| [AGENTS.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/AGENTS.md) | Master operational guide, persistent memory, architectural contracts, and Stage 2 roadmap |
| [docs/re/00-overview-and-architecture.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/00-overview-and-architecture.md) | Architecture, boot pipeline, `sw.js`, mobile (`M`) vs desktop matrix, `localStorage` keys |
| [docs/re/01-fighters-and-supers.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/01-fighters-and-supers.md) | All 15 base fighters (`so`), 5 Ch.2 bosses (`Oa`), `co()`, 20 `NC` Supers, 16 `$o` Super Styles, 46 GLB metrics |
| [docs/re/02-combat-physics-and-ai.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/02-combat-physics-and-ai.md) | 60Hz loop (`lt`), `Qm` frame data (`14` moves), combos, hit/parry/grab/budget (`Nu`), AI `PE`/`FE` |
| [docs/re/03-stages-rendering-and-audio.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/03-stages-rendering-and-audio.md) | 3 stages (`sansad`, `jantar`, `road`), `cg`/`pg`/`qE` NPCs, Three.js pipeline, `WC`/`IC`/`Dt`, audio maps |
| [docs/re/04-modes-economy-story-and-daily.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/04-modes-economy-story-and-daily.md) | Operation Kohinoor (`Rm`, `Ym`), Aaj ka Mudda, Daily Jumla (`Jj`), Coin packs (`Eo`), Newsdesk, Quick Chat (`Qu`) |
| [docs/re/05-networking-multiplayer-and-ranked.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/05-networking-multiplayer-and-ranked.md) | `/api/*`, `/api/room/ws`, WebRTC DataChannels, `GC`/`KC`/`qC`/`JC` 8-frame netcode, Ranked `cw`, `/api/mm/leaderboard` |
| [docs/re/06-ui-dom-and-controls.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/06-ui-dom-and-controls.md) | `index.html` DOM IDs, modals, keyboard + NippleJS touch controls, `CT`/`xT` customizer, screenshots |
| [docs/re/07-evidence-and-coverage-ledger.md](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/docs/re/07-evidence-and-coverage-ledger.md) | Complete REA Evidence IDs, SHA-256 inventory (`288` ok / `4` non-file 404s), explicit unknowns & limitations |
| [reference/site-mirror/](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/site-mirror/) | Full offline mirror (`265+` files: 8 HTML pages, CSS, JS, WASM, 46 GLBs, faces, `/art/*nirmala.webp`, audio, fonts, `sw.js`) |
| [reference/beautified/](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/beautified/) | All 21 first-party JS modules + `main-C1yGrHVi.css` formatted (`main-CCWTWGpF.js` = `36,440` lines) |
| [reference/extracted-data/](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/) | Structured JSON dumps: `fighters.json`, `stages.json`, `mechanics.json`, `ai-behavior.json`, `modes-economy-daily.json`, `network-protocol.json`, `pages-and-sw.json`, `asset-manifest.json`, `live-leaderboard-sample.json` |
| [reference/captures/](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/) | REA Evidence bundles (`rea-session-bundle.json`, `js-modules-evidence.json`, `js-main-evidence.json`, `pages-local.json`, `vs-cpu-local.json`, `lobby-local.json`, screenshots) |

---

## 3. Core Architectural & Protocol Invariants (Do Not Violate in Stage 2)
1. **Deterministic 60Hz Simulation**: Fixed timestep `lt = 1/60`, arena half-width `A = 6.5` (`[-6.5, +6.5]`), min pushbox separation `ut = 0.72`, `Ch = 45`. Keep rendering completely decoupled from fixed-step physics & frame-data counters (`Qm`).
2. **Roster & Super Architecture**:
   - `15` base fighters (`so`) + `5` Ch.2 bosses (`Oa`) mapped via `co()` = `20` playable fighters in `NC`.
   - `16` cosmetic Super Styles (`$o`), `1` currently disabled (`Co = ['dhruv_bell']`). Super damage (`30%`, `40%` for Mbapu Final Boss) is invariant across default and styled Supers.
3. **Asset Separation (`M` Mobile vs Desktop)**:
   - Desktop loads `/models/<id>.glb` + `/art/nirmala.webp` with `PCFSoftShadowMap`, `UnrealBloomPass`, and `IC` spare `PointLight`s.
   - Mobile (`M = true`) loads `glTF-Transform` compressed `/models/mobile/<id>.glb` + `/art/mobile/nirmala.webp` with shadows, bloom, and extra point lights disabled.
4. **Netcode Wire Format**:
   - `/api/room/ws` relays WebRTC offer/answer/ICE from `/api/ice`.
   - Gameplay inputs encode as a 1-byte bitmask (`GC`/`KC`) sent with 8-frame redundancy (`qC`/`JC`) over WebRTC DataChannels, buffered via `YC` + `XC`/`ZC` delay, with guest rollback prediction (`XE`).
5. **Security & Legal Constraints Followed**:
   - Strictly no authenticated/account mutations or live ranked queue joins were performed during Stage 1 RE.
   - Local `TestLab` (`testLab--59-ktmF.js`) must remain gated behind localhost/LAN check `bP()`.

---

## 4. REA Evidence Anchors & Persistent Lessons
- **Pinned Client Build**: `main-CCWTWGpF.js` (SHA-256 `a26b8e883a93f8d1a64bab9b20be1d02ddcaf3cd999daa8a71f63c3689a0a0df`). Live CDN later rotated to `main-Dh77U_d1.js`.
- **REA Evidence IDs**:
  - `ev_17b345ec7a3f05c81170670dd4e59fd41b03053a67401e602d7a38ee1ea23bb4` (`analyze_javascript_application` on 20 modular ESM chunks — 68,247 AST nodes, 0 parse failures)
  - `ev_09f77c40...`, `ev_afcfa3c4...`, `ev_51f8d204...` (`inspect_analysis_view` summary + all 79/79 module nodes)
  - `ev_7f57c162...` (`types-BcWGTVRW.js`), `ev_79be2a87...` (`main-CCWTWGpF.js` `partial_observation`)
  - `ev_7986a32478de44c3f1ae2e7a7c609dfe2822460b310a45a09e9c02fb0131f00d` (local mirror static pages capture: `fighters`, `how-to-play`, `about`, `faq`)
  - `ev_beddd100...` & `ev_a94be188...` (local mirror `#loading` / WebGL boot & 300-event HTTP trace)
  - `ev_cf9e9504...` (initial live browser recon)
- **Windows / Toolchain Pitfalls Solved**:
  - Do NOT pass `--max-heap-mb` to `rea.cmd` on Windows.
  - PowerShell `>` redirection writes UTF-16LE BOM (`Out-File -Encoding utf8` or Node handles cleanly).
  - Headless Playwright SwiftShader stalls on Three.js `Wk` `readRenderTargetPixels` (`GL_CLOSE_PATH_NV: GPU stall due to ReadPixels` -> `CONTEXT_LOST_WEBGL`), tripping the game's `Zp = 12000ms` download stall guard during `#loading`. Use a real hardware-accelerated browser (or patch `Wk`/`Zp` in isolated test fixtures) for Stage 2 E2E WebGL verification.

---

## 5. Known Gaps / Backend Boundaries
- Server internals for `/api/auth`, `/api/coins`, `/api/pay`, `/api/profile`, `/api/ice`, `/api/room`, `/api/room/ws`, `/api/mm/me`, `/api/mm/result`, `/api/mm/rematch` execute on remote Cloudflare/backend infrastructure and were not directly observable (only client callers and public `GET /api/mm/leaderboard` schema `protocol: 3` are documented).

---

## 6. Stage 2 Kickoff Guide
When the user approves Stage 2 (`SANSAD-SHOWDOWN` implementation):
1. Agree on clean-room vs direct-asset rebuild scope, target runtime (Vite + TypeScript + Three.js + optional Node/Worker backend for `/api/room/ws` & `/api/mm/*`), and art/audio ownership.
2. Scaffold core deterministic 60Hz combat engine (`lt = 1/60`, `Qm` frame data, `PE`/`FE` AI, `rO` round/match state) driven by headless deterministic unit/simulation tests first (using `reference/extracted-data/*.json` as oracle specs).
3. Wire `Three.js + Draco` stage & fighter loaders (`mobile` vs `desktop` asset selection) and HUD/touch/keyboard controls (`ZO`/`VO`/`CT`), then implement Super cinematics, Nirmala Budget (`Nu`), Aaj ka Mudda, and P2P WebRTC/Room netcode.


---

## 7. Stage 2 Progress Log
- **2026-12-18 — Backend v0 done & tested** (`app/server.mjs`, run with `start-server.bat` → http://localhost:4173):
  - Serves `reference/site-mirror/` (index + pages/* clean URLs, range requests, wasm/glb/mp3/mp4 MIME).
  - `/api/profile` (start/check/update/DELETE), `/api/auth` (Google nonce → 503 locally; guests are full players), `/api/coins` (sync/start/finish/buy/equip/pass/check; style price 1500, boss 2500; fight win +5 loss +1 daily +20), `/api/pay` (503, no gateway), `/api/ice` (STUN only).
  - Rooms: `/api/room/ws` (host WS: `room`/`offer`/`ready`/`answer`/`resumed`, close codes 4404/4403/4400), `/api/room/join`, `/api/room/answer`, `/api/room/close`, plus HTTP long-poll fallback `/api/room`.
  - Ranked: `/api/mm/ws?v=3` (hello/queued/queue/found/accept/go/room/requeued/cooldown), `/api/mm/me`, `/leaderboard`, `/player`, `/result` (Elo, K=40 first 20 matches), SQLite in `app/data/sansad.db` (gitignored).
  - E2E-tested with two WS clients (found→accept→go→room relay→result→leaderboard) and host/guest room signalling.
- **Known gaps / TODO**: `/api/mm/rematch` always 410 (client shape at main-CCWTWGpF.js ~L35890 not yet implemented); `/api/mm/player` history shape is a guess; quick-chat/other WS payloads untested against real browser; real WebRTC between two browsers untested; no TURN (add coturn config for non-LAN play); rewards/amounts for `ho` table partially mirrored; Google sign-in disabled locally.
- **Next**: verify in real Chrome (hardware GL; see §4 pitfall) → fix any client/server mismatch → implement rematch → then start de-minified client rebuild.

---

## 8. Staff Room (private teacher fighters) — pipeline & status (2026-12-18)
Private, class-only fork. **Never modify `reference/site-mirror`.** Everything lands in `app/public/` (overlay served first by `app/server.mjs`).
- **Spec**: `staff/<id>.json` (moves, super text, lines, victim lines, bake params). Photos live in `staff/photos/` (git-ignored, never uploaded anywhere).
- **Bake** (`tools/bake-staff.mjs`): base scan GLB (Duggu Sir = `dhruv` body) → recolour outfit by colour class, match skin tone, project the photo onto the front of the head through the mesh UVs, re-encode Draco+WebP. Desktop (2048) from `models/dhruv.glb`, mobile (1024) from `models/mobile/dhruv.glb`. Skeleton + 20 animation clips are untouched.
- **Build** (`tools/build-staff.mjs`): acorn-patches a COPY of the pinned minified `main/types/rooms` bundles: inserts `<id>` into every character-keyed table (found by AST: any object literal with a `dhruv` key). Tuning tables (`rh`,`ih`,`Ba`,`kp`,`Ap`,`t_`) copy the base fighter; text/UI tables (`so`,`Ha`,`Nh`,`Ph`,`qh`,`Jh`,`s`,`c`,`Xh`,`iA`,`Yn`,`NC`, 3 victim-line tables) come from the spec. Adds STAFF ROOM row on the select screen (not in story list `Ca`), registers the super via lazy `staff-<id>.js`, bumps the service-worker build id, strips Google Tag Manager.
- **Super**: `staff/super/<id>.js` extends kit base class (`kit-B7mGv6-u.js`); copied to `app/public/assets/staff-<id>.js`. `NC[id]` is a proxy class (`__StaffSuper`) that resolves the lazily imported class, falling back to the base fighter's super.
- **Voice rule**: `Yn` (super voice clip) must NOT copy a real person's voice; the build uses the game's school-bell sfx. No voice cloning.
- **Access**: `start-private.bat` → `SS_GATE=1`: shared password (`app/data/access-password.txt`, generated on first run, or `SS_PASSWORD`), signed cookie, login rate limit, gates pages/assets/API/websockets; `noindex` headers, `robots.txt Disallow: /`. **Nothing has been deployed anywhere.** Public hosting is the user's decision (copyright risk of hosting fightkaro.com's code/assets).
- **Run**: `node tools/bake-staff.mjs ... ` (see header), then `node tools/build-staff.mjs`, restart server.
- **Verification limits**: this PC's GPU (old Intel, 0x8086:0x0106) cannot create the game's WebGL context in hardware mode; SwiftShader is slow and trips the `Zp=12e3` download-stall guard (test harness patches it). `tools/smoke.mjs` (MOBILE=1 PATCH_ZP=1) and `tools/render-glb.mjs` are the checks available here. Real-GPU playtest by the user is still required.

### 8.1 Corrections & findings (2026-12-18, later)
- **Backend v0 bug fixed**: the game requests `/assets/draco_decoder-C32yEggz.wasm` + `/assets/draco_wasm_wrapper-DxJM36Ib.js`; the Stage 1 mirror stored the wasm only under `/wasm/` and never captured the wrapper, so NO GLB could load. Server now maps both (wasm from mirror `wasm/`, wrapper vendored in `app/vendor/` from three@0.186.0 `examples/jsm/libs/draco/draco_wasm_wrapper.js`; the wasm is byte-identical to that release's).
- Stage 1 `asset-manifest.json` therefore has a gap: `draco_wasm_wrapper-DxJM36Ib.js` missing (not recorded as a 404).
- Boot under software GL (SwiftShader) takes ~10 min on this PC; `tools/smoke3.mjs` drives legal -> title -> select -> TestLab super with `Zp` patched in the test only.
- TestLab (`#test-lab`, localhost only) lists every roster id's super; `[data-super="<id>"]` plays it directly.
