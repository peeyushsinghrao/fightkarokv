# 04 — Game Modes, Economy, Story Mode, Daily Challenge & Newsdesk

Extracted directly from [modes-economy-daily.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/modes-economy-daily.json), [pages-and-sw.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/pages-and-sw.json), and `main-CCWTWGpF.js`.

## 1. Game Modes
1. **Quick Match (`VS CPU`)**: Pick `PLAY AS` (P1) and `FIGHT AGAINST` (CPU), stage (`sansad` / `jantar` / `road`), difficulty (`easy` / `normal` / `hard`), best-of-3 rounds (`LE`).
2. **Operation Kohinoor (Chapter 2 Story Campaign, `up`/`qm`/`Xm`/`Rm`)**:
   - Persistent local/account save key: `bapu-v1`.
   - Interactive globe/world map (`Rm`) spanning 4 progression keys + finale:
     - Stage 1: Pyongyang (`kim_jong_un`, unlocks `kim_key`, `road`).
     - Stage 2: Rome (`melodi`, unlocks `melodi_key`, `sansad`).
     - Stage 3: Moscow (`putin`, unlocks `putin_key`, `jantar`).
     - Stage 4: Berlin (`hitler` / Vault Guardian, unlocks `guardian_key`, `jantar`).
     - Stage 5 Finale: London (`queen_elizabeth` / Angrezi Rani, Royal Vault, `sansad`) -> India Gate finale!
   - **Pinky Auntie WhatsApp Cutscenes (`Ym`)**: Inter-stage comedic family texts (`kim_jong_un`, `melodi`, `putin`, `hitler`), plus polaroid selfie moments and 4-key Royal Vault unlock sequence.
   - *(Note: `fighters.html` also teases "Chapter 3: Agla Neta Kaun?" with `samay` & community fighters.)*
3. **Aaj ka Mudda (`Daily Challenge`, `eE` / `iE`, `#daily-btn` -> `#daily-panel`)**:
   - Daily deterministic matchup & twist ruleset synced to countdown clock (`HT(n()) - n()`), tracked per day via `mudda:<date>:<twist>` and `mudda-twists:<date>` streak (`✓ 🔥N`).
   - Result feeds into **Daily Jumla** newspaper card (`Jj`) with procedural masthead, headline, caption, subline, and excuse generator.
4. **Play with a Friend (`#online` / `#online-btn`)**: 4-character room code hosting/joining, WhatsApp share (`#on-wa`), copy link (`#on-copy`), WebSocket room signaling + WebRTC P2P (`rooms-gTsKdpkn.js`).
5. **Find Match (`Ranked`, `#ranked-btn` / `Aw`)**: Online Glicko-style rating ladder (`Karyakarta` .. `Kursi Samrat`), rematch voting (`lN`/`mN`), match history (`Nw`).
6. **TestLab (`testLab--59-ktmF.js`, gated by `bP()`)**: Enabled strictly on `localhost` / `127.0.0.1` / LAN hosts; adds purple vial toggle button to test all 20 Supers, unlock all bosses (`bosses`), toggle `autoWin`, replay Supers (`prev`/`replay`/`next`), and backup/restore story save (`ss-lab:story-backup`).

## 2. Economy, Coin Packs & Feature Flags
- **Coin Packs (`Eo`, INR via `/api/pay` -> `pay.html` PayU or signed-in `/api/coins`)**:

| Pack ID | Price (`INR`) | Coins | Notes |
| :--- | :---: | :---: | :--- |
| `t11` | `₹11` | `500` | `topup: true` |
| `p31` | `₹31` | `1,500` | Matches standard Super Style cost (`1,500`) |
| `p79` | `₹79` | `4,200` | Mid bundle |
| `p159` | `₹159` | `9,000` | Largest pack |

- **Super Styles (`$o`)**: Purely cosmetic alternate Super cinematics (`1,500` base fighters / `2,500` Ch.2 bosses). Earned via gameplay coins or coin packs. `dhruv_bell` is present in code (`bellIcon-BJZ1Lx8F.js`) but explicitly disabled (`Co = ['dhruv_bell']`).
- **Remote Feature Flags**: Fetched from `https://sansad-flags.shivam-builds.workers.dev/fightkaro.json`.
- **Optional Ads & Tip Jar**: Non-personalized ads (`FightKaroAds` native bridge when running inside `FightKaroApp/...` WebView) + optional `"☕ Buy me a chai"` support modal (`#support-btn`).

## 3. Newsdesk Ticker (`Ah`, `jh`, `Vh`, `Nh`, `qh`, `Xh`, `#newsdesk`) & Chat
- Live satirical breaking-news lower-third ticker switches between **Godi-style** (`modi` -> `"MASTERSTROKE! {M} — nation is proud!"`, `"Opposition is SPEECHLESS!"`) and **Troll-style** (`rahul` -> `"#{M} trending No. 1 worldwide!"`, `"{D} got ratio'd in real life!"`), plus fighter-specific headline/reaction pools (`Nh`, `qh`, `Xh` covering all 15 base fighters).
- **Quick Chat (`Qu` — 14 Phrases)** & Profanity/Link Filter (`Zu`):
  - `Namaste 🙏`, `GG 🤝`, `Well played!`, `Nice super! 🔥`, `😂😂😂`, `Rematch? ⚔️`, `Nahi hora kya?`, `Ghee khatam?`, `Chl be nooob`, `All the best! 👊`, `Spam mat kar 😤`, `Bach gaya! 😅`, `Okay`, `Net slow hai 📶`.

## 4. Legal, Auth, Privacy & Auxiliary Pages
- **8 Mirrored HTML Pages (`pages-and-sw.json`)**: `index.html` (`27,597 B`), `fighters.html` (`12,840 B`), `privacy.html` (`10,661 B`), `how-to-play.html` (`9,541 B`), `faq.html` (`8,833 B`), `about.html` (`6,268 B`), `pay.html` (`3,881 B`), `contact.html` (`3,518 B`).
- **Google OAuth (`/api/auth`)**: Optional sign-in; stores hashed/keyed account ID + first name + default `<FirstName><4digits>` username (`privacy.html`). Guests use device cookie/ID (auto-cleaned after 90 days idle). In-game account self-deletion supported (`/delete-account.html` / `#account-btn` modal).
