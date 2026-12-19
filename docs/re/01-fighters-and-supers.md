# 01 — Fighters, Bosses, Default Supers, Super Styles & 3D Assets

All data below is extracted directly from [fighters.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/fighters.json), [glb-inspection.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/site-mirror/glb-inspection.json), and the 16 Super Style chunks in [reference/beautified/](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/beautified/).

## 1. Roster Composition
- **15 Base Fighters (`so`)**: 13 standard roster netas + `mbapu` (unlockable / boss) + `samay`.
- **5 Chapter 2 Operation Kohinoor Bosses (`Oa`)**: `kim_jong_un`, `melodi`, `putin`, `hitler`, `queen_elizabeth` (mapped into fighter configs via `co()`).
- **20 Total Playable Fighters in `NC`**, all with dedicated GLBs (desktop + `/models/mobile/`), 2D face portraits (`/faces/*.webp`), procedural voice/SFX bindings (`ih`, `Ba`, `Ha`), victory dances, and 7–11 named moves.
- **Non-Roster Props & Event Characters (`glb` / `webp`)**:
  - `bull1.glb` (`1024 KB`, desktop / `751 KB` mobile, 0 anims) — wandering Cow/Bull stage NPC (`pg`).
  - `shepherd.glb` (`837 KB` / `471 KB`, 4 anims, 55 joints) — German Shepherd model (Dhruv's reel / stage prop).
  - `s400.glb` (`524 KB` / `218 KB`, 0 anims) — Putin's S-400 air-defense interceptor launcher (`tD`/`pD`/`gD`).
  - `/art/nirmala.webp` & `/art/mobile/nirmala.webp` — 2D portrait cut-in for Nirmala's Budget 2026 event (`Nu`).

## 2. Base Roster (`so` — 15 Fighters)
| ID | Nameplate | Party | Color | Speed (Fwd/Back) | Jump (`V`/`Vx`) | Default Super (`NC`) | Class / Lines in `main-CCWTWGpF.js` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `modi` | MITRAMAN | Team Vaada | `#ff9933` | `2.2 / 1.7` | `7.6 / 2.5` | MITRA CHAKRA | `hu` (`L7000–7165`) |
| `rahul` | YATRA BOY | Team Yatra | `#2e9bff` | `2.35 / 1.8` | `7.6 / 2.5` | ALOO SE SONA | `k_` (`L16297–16590`) |
| `didi` | DEEDEE | Team Dharna | `#22b35e` | `2.4 / 1.85` | `7.6 / 2.5` | JADU HOBE | `Fg` (`L13258–13763`) |
| `trump` | TARIFF TAAU | Team Tariff | `#e0262f` | `2.1 / 1.65` | `7.6 / 2.5` | TARIFF TSUNAMI | `J_` (`L16770–17312`) |
| `yogi` | DOZER DADA | Team Dozer | `#f05a00` | `2.2 / 1.7` | `7.6 / 2.5` | DOZER KA DHAMAKA | `uv` (`L17398–17897`) |
| `nitin` | TOLL MAN | Team Highway | `#ff9a1f` | `2.2 / 1.7` | `7.6 / 2.5` | GADDHA BLAST | `pv` (`L17915–18330`) |
| `ravi` | SUTTI BABU | Team Viral | `#8b5cf6` | `2.25 / 1.75` | `7.6 / 2.5` | TIME IS MONEY | `xv` (`L18354–18690`) |
| `lalu` | RAIL RAJA | Team Kulhad | `#16a34a` | `2.15 / 1.65` | `7.6 / 2.5` | RAIL RAJA EXPRESS | `Fv` (`L18888–19296`) |
| `mbapu` | MBAPU | Shanti Akhada | `#ffd700` | `2.3 / 1.8` | `8.0 / 2.6` | MANCH CHHODO | `MC` (`L26439–26631`) |
| `amit` | GHAR MANTRI | Team Booth | `#cbd5e1` | `2.1 / 1.65` | `7.6 / 2.5` | SHAH-MAAT | `jy` (`L19685–20288`) |
| `dhruv` | FACT BHAI | Team Doston | `#22d3ee` | `2.35 / 1.8` | `7.6 / 2.5` | DOOMSCROLL | `$y` (`L20379–20991`) |
| `akhilesh` | CYCLE BHAIYA | Team Cycle | `#ef4444` | `2.3 / 1.75` | `7.6 / 2.5` | CYCLE RALLY | `$b` (`L21164–21884`) |
| `vijay` | MASS ANNA | Team Whistle | `#facc15` | `2.35 / 1.8` | `7.6 / 2.5` | MASS ENTRY | `Ox` (`L22154–22737`) |
| `amitabh` | CROREPATI CHACHA | Team Hot Seat | `#d4a72c` | `2.25 / 1.7` | `7.6 / 2.5` | CRORE KA SAWAAL | `iS` (`L22879–23517`) |
| `samay` | CHECKMATE KID | Team Ghoda | `#a855f7` | `2.35 / 1.8` | `7.6 / 2.5` | NANAJI AA GAYE | `LS` (`L23721–24228`) |

*(All 15 base fighters have `damageMul = 1.0`; `mbapu` deals `40%` Super damage as Final Boss vs `30%` standard.)*

## 3. Chapter 2 Operation Kohinoor Bosses (`Oa` — 5 Fighters)
| Stage | ID | Nameplate | City / Arena | Key | Walk (`Fwd/Back`) | `dmgMul` | Boss AI Overrides | Default Super (`NC`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `kim_jong_un` | MISSILE MAMA | PYONGYANG / `road` | `kim_key` | `2.4 / 2.2` | `1.0` | `easy`, `hp:1`, `pwr:1`, `spd:1` | TEST LAUNCH (`uC` `L25038–25548`) |
| 2 | `melodi` | MELODI | ROME / `sansad` | `melodi_key` | `2.5 / 2.4` | `0.97` | `easy`, `hp:1.1`, `pwr:1.05`, `spd:1.1`, `aggr:0.85` | GOING VIRAL (`CC` `L25610–25979`) |
| 3 | `putin` | TEL TSAR | MOSCOW / `jantar` | `putin_key` | `2.0 / 1.9` | `1.0` | `normal`, `hp:1.15`, `pwr:1.05`, `spd:1.15` | SASTA TEL (`$S` `L24296–24984`) |
| 4 | `hitler` | VAULT GUARDIAN | BERLIN / `jantar` | `guardian_key` | `1.9 / 1.7` | `1.2` | `hard`, `hp:1.3`, `pwr:1.15`, `spd:1.6`, `aggr:1`, `react:0.08`, `blk:0.82`, `pun:0.92` | TOTAL LOCKDOWN (`b_` `L15384–16076`) |
| 5 | `queen_elizabeth` | ANGREZI RANI | LONDON / `sansad` | `null` (Finale) | `1.9 / 1.9` | `1.05` | `hard`, `hp:1.3`, `pwr:1.1`, `spd:1.35`, `aggr:0.95`, `react:0.1`, `blk:0.8`, `pun:0.9` | KOHINOOR RAY (`OC` `L26046–26398`) |

## 4. Super Styles (`$o` — 16 Alternate Cinematic Supers)
Super Styles replace only the visual/audio cinematic of a fighter's Super (same gameplay damage). Standard cost: `1500` coins (`2500` for Ch.2 bosses). `Co = ['dhruv_bell']` disables `BELL ICON DABAO` in the UI (`clip: null`).

| Style ID | Fighter | Name | Lazy Chunk Module | Exported Class | Key Timeline (`s`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `modi_thali` | `modi` | THALI BAJAO | `thali-BqeUNWwe.js` | `ModiThaliSuper` | `CALL=0.75, THROW=4.8, IMPACT=5.5, DIYA=6.85, END=8.3` |
| `rahul_khatakhat` | `rahul` | KHATA-KHAT | `khataKhat-DJ2yaqMF.js` | `RahulKhataKhatSuper` | `CARDS=1.3, BIG=4.2, WIND=4.75, HIT=5, END=8.4` |
| `didi_khela` | `didi` | KHELA HOBE | `khelaHobe-BtMNw0Gp.js` | `DidiKhelaSuper` | `DANCE=0.9, STEP=3.5, KICK=4, HIT=4.3, END=7.6` |
| `trump_visa` | `trump` | VISA REJECTED | `visaRejected-BwZG2Y_z.js` | `TrumpVisaSuper` | `READ=1, STAMP=2.4, WIND=3.3, HIT=3.55, END=6.4` |
| `yogi_naam` | `yogi` | NAAM BADLO | `naamBadlo-BGAfLS4w.js` | `YogiNaamSuper` | `NEW=1.3, CRACK=2.85, HIT=3.2, END=5.85` |
| `nitin_toll` | `nitin` | TOLL NAKA | `tollNaka-DqYZtUAZ.js` | `NitinTollSuper` | `SCAN=1, ERR=2.7, CRACK=3.45, HIT=3.9, END=9` |
| `ravi_dhishoom` | `ravi` | LIGHTS CAMERA DHISHOOM | `dhishoom-BSQTzARn.js` | `RaviDhishoomSuper` | `CLAP=1.2, THROW=3.1, HIT=3.4, CUT=7.55, END=8.2` |
| `lalu_samosa` | `lalu` | SAMOSE MEIN AALOO | `samosa-Dir9sPkF.js` | `LaluSamosaSuper` | `OIL=0.55, DOUGH=1.3, HIT=2.3, END=5.8` |
| `mbapu_bandar` | `mbapu` | TEEN BANDAR | `teenBandar-DfmkiNg0.js` | `MbapuBandarSuper` | `FIRST=0.6, GRAB=2.55, HIT=2.9, END=6.8` |
| `amit_chronology` | `amit` | CHRONOLOGY SAMJHIYE | `chronology-CSnWMPwV.js` | `AmitChronologySuper` | `ONE=1, TWO=1.8, THREE=2.6, STOP=3.3, HIT=4.7, END=7.3` |
| `dhruv_bell` | `dhruv` | BELL ICON DABAO *(Disabled via `Co`)* | `bellIcon-BJZ1Lx8F.js` | `DhruvBellSuper` | `LIKE=0.9, SHARE=1.4, SUB=1.9, BELL=2.7, HIT=4.6, END=8.6` |
| `kim_rocket` | `kim_jong_un` | RIDE THE ROCKET | `rideRocket-UEqRUu9Y.js` | `KimRocketSuper` | `PRESS=0.8, RISE=1.1, COUNT=1.9, HIT=3, END=8.3` |
| `melodi_vesuvio` | `melodi` | VESUVIO | `vesuvio-go4xrG5A.js` | `MelodiVesuvioSuper` | `SELFIE=0.5, RUMBLE=1.5, CONE=2, HIT=3.3, END=8` |
| `putin_frozen` | `putin` | FROZEN ASSET | `frozenAsset-CufyEvrV.js` | `PutinFrozenSuper` | `WIND=0.3, KICK=1.3, HIT=2.5, CHOP=3.2, END=7.3` |
| `hitler_safe` | `hitler` | SAFE DEPOSIT | `safeDeposit-DP-dBmrW.js` | `GuardianSafeSuper` | `ALARM=0.3, LASER=0.9, VAULT=1.7, HIT=3.2, END=8.4` |
| `queen_salute` | `queen_elizabeth` | ROYAL SALUTE | `royalSalute-DdJ8CFk_.js` | `QueenSaluteSuper` | `WAVE=0.3, ROLL=1, AIM=2, FIRE=2.92, HIT=3.1, END=8.3` |

## 5. GLB Skeletal & Asset Pipeline Metrics
From [glb-inspection.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/site-mirror/glb-inspection.json) (`46` mirrored GLBs):
- **Desktop GLBs** (`614 KB` Putin .. `1,813 KB` Queen Elizabeth): `KHR_draco_mesh_compression` + `EXT_texture_webp`, `20–36` embedded animations (`walk_fwd`, `walk_back`, `crouch`, `jump`, `hit`, `block`, `knockdown`, `getup`, `jab_m`, `longhook`, `frontkick`, `elbowupper`, `mmaround`, `shackle`, etc.).
- **Mobile GLBs** (`/models/mobile/*.glb`, `218 KB` `s400` .. `1,334 KB` `mbapu`): Optimized via `glTF-Transform v4.5.1` (`KHR_draco_mesh_compression`, `EXT_texture_webp`, `KHR_texture_transform`) with reduced WebP buffer sizes (e.g. ~29KB–116KB vs ~201KB–322KB desktop).
- **Joint Rig Diversity**: Models fall into 3 bone-count families (`22` joints, `28` joints, and `66–74` Mixamo/extended joints), bridged uniformly at runtime by the `Il`/`Oh` 35-DOF skeletal pose controller (`main-CCWTWGpF.js` `L12061`).
