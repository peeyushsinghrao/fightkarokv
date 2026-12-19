# 05 — Networking, WebRTC P2P Netcode & Ranked Protocol

Extracted directly from [network-protocol.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/network-protocol.json), [live-leaderboard-sample.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/live-leaderboard-sample.json), `rooms-gTsKdpkn.js`, and `main-CCWTWGpF.js`.

## 1. HTTP & WebSocket Endpoints
All multiplayer, auth, economy, and matchmaking traffic uses same-origin `/api/*` endpoints (bypassing Service Worker cache `sw.js`):

| Endpoint / Protocol | Purpose | Source |
| :--- | :--- | :--- |
| `/api/auth` | Optional Google OAuth sign-in / session verification / logout | `main-CCWTWGpF.js` |
| `/api/profile` | Username reservation, profanity validation (`Zu`), avatar sync | `main-CCWTWGpF.js` |
| `/api/coins` | Sync coin balance (`?action=sync` returns `401 not_signed_in` for guests), unlock Super Styles | `main-CCWTWGpF.js` |
| `/api/pay` | Payment session initiation -> `/pay.html` (PayU redirect) | `main-CCWTWGpF.js`, `pay.html` |
| `/api/room` & `wss://.../api/room/ws` | Host/join 4-character room codes, SDP/ICE WebRTC signaling relay | `rooms-gTsKdpkn.js` |
| `/api/ice` | Fetch ephemeral STUN/TURN ICE server configuration | `rooms-gTsKdpkn.js` |
| `/api/mm/me` | Fetch current player RP, rank tier, wins/losses (`you` record) | `main-CCWTWGpF.js` |
| `/api/mm/leaderboard` | Public GET returning `{ protocol: 3, rows: [...top 50...], you }` (verified `200`, `4,609 B`) | Verified live GET |
| `/api/mm/result` | Submit ranked match result, abandon adjudication, RP delta update | `main-CCWTWGpF.js` |
| `/api/mm/rematch` | Request/accept ranked rematch (`lN`/`mN`) | `main-CCWTWGpF.js` |

*(Server-side internals of `/api/*` Workers/backend are outside client bundle visibility and recorded as explicit unknowns.)*

## 2. Binary P2P Input Codec & Deterministic Netcode
- **1-Byte Input Bitmask (`GC` `L26994` / `KC` `L26998`)**: Compresses all directional + action inputs (`left`, `right`, `up`, `down`, `punch`, `kick`, `grab`, `super`) plus `240` edge-trigger bits and `styleSuper` flag (`t & 128` -> `t |= 3`) into compact binary packets.
- **8-Frame Packet Redundancy (`qC` `L27012` / `JC`)**: Bundles the latest frame alongside the preceding 7 frames per packet over unordered/unreliable WebRTC DataChannels (`rw` `L27103`) to survive single-packet loss without stalls.
- **Adaptive Input Delay & Jitter Buffer (`YC` `L27034`, `XC` `L27078`, `ZC` `L27081`)**: Dynamically adjusts local input delay frames from measured RTT/jitter.
- **Guest Rollback Predictor (`XE` `L30248`)**: Host runs authoritative lockstep/state broadcasts while guest predicts repeated inputs and snaps/rolls back when authoritative remote state diverges (`type: "rollback"`).

## 3. Ranked Ladder (`cw` — 6 Tiers) & Leaderboard (`protocol: 3`)
| Tier ID | Title | Min RP (`cw.min`) | Color | Badge |
| :--- | :--- | :---: | :---: | :---: |
| `karyakarta` | Karyakarta | `0` | `#b08d6a` | 🪧 |
| `parshad` | Parshad | `900` | `#9fb4c7` | 📣 |
| `vidhayak` | Vidhayak | `1050` | `#e0b84a` | 🎖️ |
| `saansad` | Saansad | `1200` | `#4fc3a1` | 🏛️ |
| `mantri` | Mantri | `1350` | `#7aa7ff` | 💼 |
| `samrat` | Kursi Samrat | `1500` | `#ff7a59` | 👑 |

- **Disconnect / Abandon Adjudication (`gw` `L27329`, `xN` `L35997`)**: Tracks `#net-away` countdown (`#net-away-count`); awards win/void outcomes fairly if a peer leaves mid-match vs genuine transient drop.
- **Live Public Leaderboard Verification**: Read-only `GET https://fightkaro.com/api/mm/leaderboard` returned `{ "protocol": 3, "rows": [50 entries with {name, avatar, rating, wins, losses, position}], "you": null }` (saved in [live-leaderboard-sample.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/live-leaderboard-sample.json)).
