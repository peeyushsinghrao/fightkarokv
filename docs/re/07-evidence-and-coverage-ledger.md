# 07 — REA Evidence Registry, Asset Digests & Coverage Ledger

## 1. Recorded REA Evidence IDs
All Evidence IDs below were produced directly by REA (`reverse-engineer-anything`) tools during Stage 1 extraction:

| Scope / Operation | Evidence ID | Completeness / Notes | Artifact |
| :--- | :--- | :--- | :--- |
| Static JS App Graph (`20` modular ES chunks) | `ev_17b345ec7a3f05c81170670dd4e59fd41b03053a67401e602d7a38ee1ea23bb4` | `partial` (`68,247` AST nodes, `20` parsed files, `0` parse failures, `3` large bundles excluded) | [js-modules-evidence.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/js-modules-evidence.json) |
| Exported REA Session Bundle | Same (`3` records, `0` unknowns) | Complete deterministic bundle (`61,914,985 B`) | [rea-session-bundle.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/rea-session-bundle.json) |
| REA View Projection (`summary` of `ev_17b345...`) | `ev_09f77c403d2f610929507130fdc7ffbf7b7974d000541c34512c6462844f885a` | `complete-within-view` (`452` findings, `21,840` data-flow, `513` call-flow) | Session MCP output |
| REA View Projection (`modules` page `0..63`) | `ev_afcfa3c4e5469eea6a06d6badab186123462a0cc7f3130a42e2d8bdb2d8a21a3` | `page` (`64 / 79` module nodes, exact `jag_node_*` + SHA-256) | Session MCP output |
| REA View Projection (`modules` page `64..78`) | `ev_51f8d204a2e9282a432d0855ade8847d989856daff3114d420f1cd9b7d6399df` | `page` (`15 / 79`, `exhausted: true`) | Session MCP output |
| Static JS `types-BcWGTVRW.js` | `ev_7f57c1627b055fbe1238f2f4d28840bbd79a3c7779a4ee4a63be7c4f906ce56e` | Complete module analysis | Early REA run |
| Static JS `main-CCWTWGpF.js` | `ev_79be2a877b7c92abfcb680611a57e2bfb85c765d90a38b6a9c2a5ea84ee574fc` | `partial_observation` (hit 240s REA AST timeout; supplemented 100% by beautified + AST/VM extraction) | [js-main-evidence.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/js-main-evidence.json) |
| Initial Live Recon (`https://fightkaro.com/`) | `ev_cf9e9504786401d7766fbbdae899aa7cd063bcc018a76c2f7da393a50005e51c` | Passive web recon | Early REA run |
| Local Mirror Auxiliary Pages Capture | `ev_7986a32478de44c3f1ae2e7a7c609dfe2822460b310a45a09e9c02fb0131f00d` | All 4 HTML pages (`fighters`, `how-to-play`, `about`, `faq`) rendered & screenshotted | [pages-local.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/pages-local.json) |
| Local Mirror Boot Capture (Headless) | `ev_beddd100ea4a13ee2556dec560ab2ae735cecda35da4bc47c691615ecb96542a` | `incomplete` (`scenario_start` ok; `wait_title` hit Playwright WebGL `ReadPixels` Context Lost) | `screenshots/lobby-local/01-wait_title.png` |
| Local Mirror VS-CPU Boot Capture | `ev_a94be188b0dce253319ceb327c2dc2d19c10ad560a37abc47a51f6d550dacd18` | `incomplete` (`300` HTTP network events captured; `200` on all GLBs/MP3s/faces/WASM) | [vs-cpu-local.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/vs-cpu-local.json) |

## 2. Asset Mirror & SHA-256 Inventory
From [asset-manifest.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/asset-manifest.json):
- **292 Total URL Checks**: **288 OK (`status 200`)** mirrored with verified SHA-256 digests (`23` JS files, CSS, `draco_decoder-C32yEggz.wasm`, `46` GLB files, faces, `/art/nirmala.webp` & `/art/mobile/nirmala.webp`, audio MP3s, MP4, fonts, `8` HTML pages, `sw.js`, icons, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`).
- **4 Expected Non-File 404 Probes**: `/assets/sfx`, `/assets/style-clips`, `/assets/voice` (base path prefix strings in code, not actual files) and `/faces/nirmala.webp?v=20261104` (mis-referenced portrait fallback; actual asset lives at `/art/nirmala.webp` & `/art/mobile/nirmala.webp`, both mirrored).
- **GLB Binary Inspection**: `46 / 46` `.glb` binaries parsed in [glb-inspection.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/site-mirror/glb-inspection.json).

## 3. Explicit Unknowns, Limitations & Non-Goals (Stage 1)
1. **Server-Side Logic (External Unknowns)**: Backend Cloudflare Workers / API handlers (`/api/auth`, `/api/coins`, `/api/pay`, `/api/mm/*`, `/api/room/*`, `/api/ice`) are server-only; only request URLs, guest `401` responses, and public `GET /api/mm/leaderboard` (`protocol: 3`, 50 rows) were observed.
2. **Playwright WebGL SwiftShader Bottleneck**: Automated headless Playwright captures of `#game` trigger `GL_CLOSE_PATH_NV: GPU stall due to ReadPixels` -> `CONTEXT_LOST_WEBGL` inside Three.js startup (`readRenderTargetPixels` in `Wk` / shadow setup), stalling JS execution past `Zp = 12000ms` so `#select` / active `#hud` combat steps could not advance past `#title` under automated Playwright without hardware D3D11 or patching out `Zp`. All in-match UI, frame data, AI, and Super state transitions were instead 100% deterministically extracted via static AST/VM evaluation from `main-CCWTWGpF.js` and the 18 modular chunks.
3. **Production Deployment Rotation**: `https://fightkaro.com/` updated from `main-CCWTWGpF.js` / `main-C1yGrHVi.css` to `main-Dh77U_d1.js` / `main-B55QNa6d.css` mid-capture. The local mirror & `exported-scripts/all/` are 100% internally consistent on the `CCWTWGpF` build.
4. **REA Semantic Graph `main-CCWTWGpF.js` Timeout**: REA's generic JS semantic analyzer timed out at 240s on the 1.15MB monolithic `main-CCWTWGpF.js`; compensated completely by beautifying all `36,440` lines and running deterministic AST/VM extraction (`reference/extracted-data/*.json`).
