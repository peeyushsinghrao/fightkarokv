# Staff Room — Character Anatomy (Phase 0 recon)

Source: `reference/beautified/main-CCWTWGpF.js` (pinned build), `reference/site-mirror/glb-inspection.json`.
Status: read-only recon. No game files modified.

## 1. A fighter is data + a 3D model + a super module
| Piece | Where | Notes |
|---|---|---|
| Base fighter record | `so` (L3138) | 15 hand-written records: name, `look`, walk/jump/damage, 7 `moveNames`, super text, intro/win lines, face, dance |
| Boss record | `Oa` (L1986) | Data-driven record. `ka(fn)` (L2344) maps every id in `Ca` through `fn`, auto-filling many tables |
| Boss -> fighter | `co()` (L3916) | Converts an `Oa` record into the `so` shape, merged into `so` via `...co()` |
| Models | `kp`/`Ap` (L8626/8644) | `id -> <modelPath>.glb`; boss ids added by `...ka(e => e.modelPath)`; mobile uses `/models/mobile/` |
| Super implementation | `NC` (L26633) | `id -> Super class`. Boss/styled supers are lazy modules (`thali-*.js`, ...) |
| Super audio | `Ba` (L2477), `Ha` (L2495) | `id -> [sfx names]` (bed/release + cinematic) |
| Intro/BGM-like map | `Yn` (L1674) | `id -> audio url` |
| Combat tuning | `rh` (L10780), `ih` (L11519) | per-id stance/strikes and jab/cross/kick tuning |
| Text tables | `Nh`, `Ph`, `qh`, `Jh`, `Xh` + headline objects (L12276-12557) | nameplate, nick, super commentary, excuses, headlines, taunts |
| UI face photo | `iA` (L34208) | `faces/<id>.webp` (about 6-8 KB, small) |

Total: 16 id-keyed tables. Boss ids fill most of them automatically through `ka()`.

## 2. Boss record = the complete character spec (fields)
`id, stage, nameplate, fullName, party, accent, modelPath, tint, tintStrength, aura[2], scale,
fighter{walkFwd,walkBack,jumpV,jumpVx,damageMul}, facePhoto, icon, city{}, key, requires,
lockedMessage, unlockToast, callout, arena, ai{minDifficulty,hp,power,attackSpeed}, superSfx[],
superName, superDesc, introLine, winLine, moveNames{special1,special2,finisher,sweep,uppercut,grab,roundhouse},
dance{label,colors}, nick, superLines{hype,spin,ticker}, excuses[3], headlines{big,close}, taunts[3]`

Story-only fields (`stage, city, key, requires, lockedMessage, unlockToast, callout, ai`) belong to Operation Kohinoor.
A staff fighter must NOT be added to `Ca`/story, or it gets locked behind a boss chain. See open question Q1.

## 3. GLB structure (all models)
- 1 skinned mesh, Draco-compressed, `EXT_texture_webp`; 1-2 materials; 2 WebP textures (head and body).
- Standard humanoid skeleton (Hips/Spine/Neck/Head/arms/legs/fingers: 23 animated channels per clip).
- 20 animation clips per model (walk_fwd, walk_back, crouch, jump, hit, block, knockdown, getup, guardbounce,
  q_jab, k_jabcross, ...). Staff models must carry all of them or the state machine breaks.
- `nitin.glb` has separately named `nitin_head` / `nitin_body` materials, the cleanest base for a head swap.
- Face in 3D = pixels in the head texture atlas (UV mapped). `faces/*.webp` is UI only.

## 4. Strategy
1. Add staff fighters via the boss-record mechanism (data-driven), but in a separate id list (`staffIds`) so they bypass story/lock logic.
2. Never edit the mirror. A build script patches a COPY of the bundle into `app/public/` (overlay), bumps `sw.js` cache.
3. Model: copy a base GLB (humanoid, slim), repaint head texture with the teacher's face and body texture with the outfit, re-encode (Draco + WebP) with glTF-Transform. Desktop and mobile variants.
4. Super: new lazy module from a subject template (chalkboard / book / tables), registered in `NC`.

## 5. Open questions (to settle in Phase 1)
- Q1: Exactly which code paths enumerate `Ca` (story, select grid, ranked, AI random pick)? `staffIds` must be wired into the select grid and random pick but not story.
- Q2: Super base-class contract (what `NC` entries must implement: timeline, camera, damage hook).
- Q3: How face/hair texture UVs are laid out in the chosen base GLB (extract and view the head atlas first).
- Q4: Whether `tint`/`aura` can recolour a base model enough to avoid editing the body texture.
