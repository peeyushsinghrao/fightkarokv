# 00 — Overview & Client Architecture (`https://fightkaro.com/`)

> **Pinned Client Build**: `main-CCWTWGpF.js` (`1,151,105 B`, SHA-256 `a26b8e883a93f8d1a64bab9b20be1d02ddcaf3cd999daa8a71f63c3689a0a0df`) + `main-C1yGrHVi.css` (`173,033 B`).  
> *Note*: Live production rotated during extraction to `main-Dh77U_d1.js` (`1,152,204 B`) / `main-B55QNa6d.css`. All line numbers and symbol analyses in `docs/re/` target the mirrored `CCWTWGpF` / `C1yGrHVi` snapshot in [reference/beautified/main-CCWTWGpF.js](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/beautified/main-CCWTWGpF.js).

## 1. Executive Summary
**Sansad Showdown** (`fightkaro.com`, built by *Shivam Builds*) is a browser-first 3D political-satire 1v1 fighting game built with **Three.js + Draco**, **NippleJS**, **Vite ESM chunks**, **Service Worker (`ss-files-v1`)**, **WebSockets + WebRTC DataChannels**, and **Google OAuth + PayU** backend integrations.

It ships:
- **15 base playable fighters** (`so`) + **5 Chapter 2 bosses** (`Oa`, mapped via `co()` into playable fighters when unlocked or in `TestLab`), totaling **20 playable `NC` Supers** plus **16 unlockable/purchasable alternate Super Styles** (`$o`, with `dhruv_bell` disabled client-side via `Co`).
- **3 stages** (`sansad`, `jantar`, `road`) with dynamic NPCs (`cg` Chaiwala, `pg` Cow, `qE` Sabzi Wala Cart), live Newsdesk ticker (`Ah`–`$h`), and Nirmala Budget 2026 event (`Nu`).
- **Modes**: Local VS CPU (`PE` easy/normal/hard), Story Campaign (**Operation Kohinoor**, `up`/`qm`/`Xm`/`Rm`), Daily Challenge (**Aaj ka Mudda**, `eE`/`iE` + **Daily Jumla** newspaper result), **Play with a Friend** (4-char room code over `/api/room/ws` + WebRTC), **Find Match** (Ranked Glicko-style RP ladder `cw`), and a localhost/LAN-gated `TestLab` (`testLab--59-ktmF.js`).

## 2. System Topology

```mermaid
flowchart LR
  Browser["Browser SPA (index.html + main-CCWTWGpF.js)"] --> SW["Service Worker (sw.js / ss-files-v1)"]
  Browser --> Assets["Static Mirror / CDN (/models, /faces, /art, /fonts, /assets, /wasm)"]
  Browser --> Flags["Cloudflare Worker Flags (sansad-flags.shivam-builds.workers.dev/fightkaro.json)"]
  Browser --> AuthAPI["/api/auth, /api/profile, /api/coins, /api/pay"]
  Browser --> MatchAPI["/api/mm/me, /api/mm/leaderboard, /api/mm/result, /api/mm/rematch"]
  Browser --> RoomWS["/api/room & wss://.../api/room/ws + /api/ice"]
  RoomWS --> P2P["WebRTC DataChannel (1-byte bitmask + 8-frame redundant input)"]
```

## 3. Boot Sequence & Asset Pipeline
1. **Cross-domain carry-over (`index.html`)**: If `#carry=` is present in URL hash (`www.fightkaro.com` redirect), decodes JSON keys into `localStorage` before app startup (`window.__ssCarried`).
2. **Early Legal Satire Gate (`sansad-showdown:legal-v1`)**: `index.html` checks `localStorage.getItem('sansad-showdown:legal-v1')`; if unset, shows `#legal` (`SATIRE NOTICE · व्यंग्य सूचना`) before dismissing to title/select.
3. **HTML Link Preloads**: Preloads `main-CCWTWGpF.js`, `main-C1yGrHVi.css`, `types-BcWGTVRW.js`, `rooms-gTsKdpkn.js`, `three-JO4bes34.js`, two `.woff2` fonts (`bebas-neue-latin`, `teko-latin`), and starter GLBs (`/models/modi.glb?v=20261110c_webp`, `/models/rahul.glb?v=20261110c_webp`, plus mobile `?v=20261110c_lean`).
4. **Module Graph (`23` JS files + `1` CSS + `1` WASM)**:
   - Core runtime: `main-CCWTWGpF.js` (`36,440` beautified lines), `three-JO4bes34.js` (`684,965 B`), `types-BcWGTVRW.js` (`1,333 B`), `rooms-gTsKdpkn.js` (`29,955 B`), `kit-B7mGv6-u.js` (`14,521 B`), `draco_wasm_wrapper-DxJM36Ib.js` (`50,159 B`), `draco_decoder-C32yEggz.wasm` (`285,747 B`).
   - **16 Lazy Super Style Chunks**: `thali`, `khataKhat`, `khelaHobe`, `visaRejected`, `naamBadlo`, `tollNaka`, `dhishoom`, `samosa`, `teenBandar`, `chronology`, `bellIcon`, `rideRocket`, `vesuvio`, `frozenAsset`, `safeDeposit`, `royalSalute`.
   - **Dev Tooling Chunk**: `testLab--59-ktmF.js` (`17,702 B`), loaded only when `bP()` detects `localhost` / `127.0.0.1` / LAN hostname.
5. **Download Stall Guard (`Qp`, `Zp = 12e3`)**: Asset streaming aborts and throws `Error: download stalled: <url>` if no progress arrives within `12,000 ms`.
6. **Service Worker (`sw.js`) Contract**:
   - Cache name: `ss-files-v1`, build tag `?b=<build>` stored at `/__build`.
   - Caches same-origin `GET` requests (no `Range`, no `/api/*`, never `index.html`) for `/assets/*` (content-hashed) and `/^(models|faces|art|fonts|video)\//` when `?v=` is present and `?retry` is absent.
   - Evicts stale `?v=` entries on mismatch and wipes `/assets/*` when `__build` changes.

## 4. Mobile (`M`) vs Desktop Rendering Matrix
| Feature | Desktop (`M = false`) | Mobile (`M = true`) | Source Ref |
| :--- | :--- | :--- | :--- |
| GLB Folder | `/models/<id>.glb` | `/models/mobile/<id>.glb` | [index.html](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/site-mirror/pages/index.html) |
| Art Folder | `/art/nirmala.webp` | `/art/mobile/nirmala.webp` | [main-CCWTWGpF.js](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/beautified/main-CCWTWGpF.js) |
| Shadows & Bloom | Enabled (`PCFSoftShadowMap`, `UnrealBloomPass`) | Disabled | [main-CCWTWGpF.js](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/beautified/main-CCWTWGpF.js) |
| PointLights (`IC`) | `total = existing + 4` spare pooled lights | `total = 0` | [main-CCWTWGpF.js](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/beautified/main-CCWTWGpF.js#L26658-L26680) |
| Frame Pacing (`HC`) | `auto` / `smooth` (60fps) / `saver` (30fps) | Same (`sansad-showdown:gfx`, adaptive DPR) | [main-CCWTWGpF.js](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/beautified/main-CCWTWGpF.js#L26950-L26985) |

## 5. Persistence (`localStorage` Keys Observed)
Verified storage keys across `index.html`, `main-CCWTWGpF.js`, and `testLab--59-ktmF.js`:
- `sansad-showdown:legal-v1` — Satire legal notice acknowledgment (`"1"`).
- `sansad-showdown:gfx` — Graphics preset (`"auto"`, `"smooth"`, `"saver"`).
- `bapu-v1` — Operation Kohinoor / local story progression, coins, unlocks, keys (`up`).
- `ss-lab:story-backup`, `ss-lab:options` — Local `TestLab` debug backup & toggle flags.
- Additional profile, daily (`mudda:<date>:...`, `mudda-twists:...`), audio mute, touch customizer layout (`CT`), and online match keys managed via `UT`/`Ka`/`qa`/`Nw` wrappers.
