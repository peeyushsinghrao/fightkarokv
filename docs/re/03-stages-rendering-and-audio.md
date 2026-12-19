# 03 — Stages, 3D Rendering Pipeline & Audio Architecture

Extracted from [stages.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/stages.json), [modes-economy-daily.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/modes-economy-daily.json), and `main-CCWTWGpF.js`.

## 1. Arenas (`Jt` & `Zt` — 3 Stages)
All matches play within the shared horizontal fighter corridor `A = 6.5` half-width (`13.0` world units total) rendered inside `hn` (`L1081+`) with procedural sky dome gradients, distance fog, rotating sun disc, 3D flags, rangoli/platform trim, and reactive spectator crowds waving placards (`VOTE!`, `BADLAV`, etc.) or taking bored selfies / eating samosas.

| ID | Display Name (`Jt.name`) | Subtitle (`Jt.subtitle`) | `fogNear` / `fogFar` | `sunIntensity` / `hemiIntensity` | `exposure` | `floorRoughness` |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `sansad` | SANSAD BHAVAN | Parliament at sunset | `28 / 75` | `2.60 / 1.25` | `1.05` | `0.62` |
| `jantar` | JANTAR MANTAR | Protest ground, New Delhi | `35 / 110` | `2.80 / 1.30` | `0.95` | `0.90` |
| `road` | DESI SADAK | Gali, thela aur traffic | `22 / 70` | `2.50 / 1.30` | `1.00` | `0.95` |

### Dynamic Stage Props & NPCs
- **Chaiwala (`cg`, `L12638`)**: Roaming tea vendor carrying a cup tray that reacts/spills on knockdowns with callouts (`Qh`: `"Chai! Chai!"`, `"Garam chai!"`, `"Cutting chai, ₹10!"`, `"Chai le lo, chai!"`) + `chai_ting` / `cup_break` SFX.
- **Cow / Bull (`pg`, `L12849`)**: Uses `bull1.glb` (`1024 KB` desktop / `751 KB` mobile); traverses stage with mid-moo pause and `moo` / `cow_bell` SFX.
- **Sabzi Wala Cart (`qE`, `L30070+`)**: Pushcart hazard/prop on `road` (*Desi Sadak*).

## 2. Three.js Rendering & VFX Systems
- **Renderer (`pk`) & Portrait Baker (`Wk`, `L34171`)**:
  - Uses Three.js (`three-JO4bes34.js`) with ACES-style tone-mapped exposure per stage (`Zt`), optional `PCFSoftShadowMap` shadows + `UnrealBloomPass` post-processing on desktop (`!M`), and `Pl` (`Cinematic` ink-flash / inverted impact frames on Super hits).
  - `Wk` renders fighter face snapshots into an offscreen `WebGLRenderTarget` and calls `pk.readRenderTargetPixels(...)` -> `toDataURL('image/png')` when `/faces/*.webp` needs procedural fallback/snapshot baking. *(Note: On software OpenGL/SwiftShader headless hosts, this `readRenderTargetPixels` call triggers `GL_CLOSE_PATH_NV: GPU stall due to ReadPixels` -> `CONTEXT_LOST_WEBGL`.)*
- **Particle Pool (`Dt`)**: Pre-allocated `3,000`-particle buffer for sparks, dust, confetti, shockwaves, and aura trails (`At` FX emitter).
- **Dynamic Lighting Balancer (`IC`, `L26658`)**: On desktop (`!M`), pre-allocates `4` spare invisible `PointLight`s (`userData.spare = true`) swapped on/off cleanly during Supers without shader recompilation hitches; on mobile (`M`), `this.total = 0`.
- **Shader/Asset Prewarmer (`BC`)**: Warms materials, grapple rigs, and super props before match start to avoid first-hit frame drops.
- **Graphics Quality (`WC`, `HC = ['auto', 'smooth', 'saver']`, `sansad-showdown:gfx`)**:
  - `smooth`: Target `60 fps`.
  - `saver`: Clamps to `30 fps` and lowers DPR (`sP`) to keep phones cool.
  - `auto`: Dynamically cools down (`this.cooled = true`) to `30 fps` if sustained frame drops occur.

## 3. Audio Architecture (`to`, `Ba`, `Ha`, `ih`)
- **BGM & Global Toggles**: Keyboard `M` toggles music (`pause-music-btn`), `N` mutes all SFX+music (`pause-sound-btn`). AudioContext unlocks on first user gesture (Chromium autoplay compliance).
- **Mirrored Audio Bundles (`reference/site-mirror/assets/*.mp3`)**: Dedicated MP3 cues for `ui_select`, `ui_confirm`, `jingle_win`, `jingle_lose`, `boom`, `moo`, `cow_bell`, `chai_ting`, `cup_break`, `news_sting`, `aloolelo`, `charkha`, `akhilesh` etc., plus synthesized/bundled SFX mapped per default Super (`Ba`: 15 fighters) and per Super Style (`Ha`: 16 styles, e.g. `thali_tang`, `upi_ding`, `net_swish`, `stamp_slam`, `choco_splat`, `time_stop`, `klaxon`, `crown_clang`).
- **Voice Maps (`ih`)**: Maps all 20 fighters (`modi..samay` + all 5 bosses) to fighter-specific intro, taunt, hit, KO, and victory voice queues.
