# 06 — UI DOM Hierarchy, Controls, Touch Customizer & Runtime Visuals

Extracted from [index.html](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/site-mirror/pages/index.html), [pages-and-sw.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/pages-and-sw.json), and captured screenshots.

## 1. Screen Architecture (`index.html`)
Every screen and overlay lives in a single-page DOM shell stacked over `<canvas id="game">`:
- **FX Layers**: `#vignette`, `#flash`, `#popups` (floating move callouts like `LAMBA BHASHAN COMBO!`).
- **Title & Boot**: `#loading` (`#load-fill`), `#title` (`#title-signin`, `#settings-btn`, `#legal` satire notice `#legal-ok`).
- **Character Select (`#select`)**:
  - `#plate-p1` (`PLAY AS`) vs `#plate-p2` (`FIGHT AGAINST`), `#vs-line`, `#stage-sub`, `#cs-roster`.
  - Economy & utility pills: `#coin-btn` (Super Styles modal), `#daily-btn` (`📰 AAJ KA MUDDA` -> `#daily-panel`), `#cs-help-btn` (`#cs-help` / `#cs-help-close`), `#settings-btn`, `#account-btn`, `#support-btn`, `#bapu-quest` (Operation Kohinoor map trigger).
  - Match launch actions: `#fight-btn` (VS CPU), `#ranked-btn` (Find Match), `#online-btn` (Play with a Friend -> `#online` room modal with `#on-host`, `#on-join-form`, `#on-code`, `#on-wa`, `#on-copy`), plus `#neta-download` (`#dl-pct`, `#dl-fill`).
- **Active Combat HUD (`#hud`)**:
  - Health bars, `SHAKTI` / `SHAKTI II` meters, `#timer` (`60`s round clock), `#daily-tag`, `#pause-btn`.
  - `#newsdesk` (`● LIVE` breaking satire banner), `#announce` (ROUND / KO banners), `#budget-meter` (`B` key / tap for Nirmala's Budget 2026).
  - `#cinema` (`#cine-fade`, `#cine-caption`, `#cine-title`, `#cine-stamps`, `#cine-skip`) & `#super-banner` during Super cinematics.
- **Touch & Orientation Overlays**: `#touch` (`GRAB`, `SUPER`, `SUPER 2`, `PUNCH`, `KICK`, `#touch-budget`, NippleJS stick `VO`), `#rotate` ("ROTATE YOUR PHONE"), `#ios-swipe` ("SWIPE UP FOR FULL SCREEN").
- **Online Resilience & Pause**: `#net-away` (`#net-away-count`, `#net-away-leave`), `#net-badge`, `#match-wait`, `#pause` (`#resume-btn`, `#pause-sound-btn`, `#pause-music-btn`, `#pause-gfx-btn`, `#quit-btn`).
- **Result Card (`#result` — Daily Jumla)**: `#paper-masthead`, `#paper-date`, `#paper-byline`, `#paper-headline`, `#paper-photo`, `#paper-caption`, `#paper-sub`, `#paper-excuse`, `#result-title`, `#rank-result`, `#daily-result`, `#bapu-stats`, `#rematch-btn`, `#select-btn`.

## 2. Controls (`how-to-play.html` & `ZO` Input Manager)
| Action | Keyboard Binding | Touch Control |
| :--- | :--- | :--- |
| Move Left / Right | `A` / `D` or `←` / `→` | Left virtual stick (`NippleJS` `VO`) |
| Jump / Crouch | `W` / `↑` and `S` / `↓` | Stick Up / Down |
| Block | Hold **Back** (away from opponent) | Stick away from opponent |
| Punch / Kick | `J` (Punch), `K` (Kick) | `PUNCH` / `KICK` buttons |
| Grab | `I` or `J + K` | `GRAB` button |
| Super / Super Style | `L` or `Space` (Default Super) / `O` (Super Style) | `SUPER` / `SUPER 2` buttons |
| Nirmala Budget 2026 | `B` | `#touch-budget` (`📕 BUDGET`) |
| Pause / Audio | `Esc` (Pause), `M` (Music), `N` (Mute all) | `#pause-btn` |
| Character Select | `←/→` P1, `↑/↓` CPU, `T` Stage, `1/2/3` CPU Diff, `Enter` Fight | Tap cards/buttons |

- **Touch Customizer (`CT` / `xT`, Settings -> Controls -> Customise)**: Allows dragging, scaling, and opacity adjustment of joystick, PUNCH, KICK, GRAB, SUPER, and BUDGET widgets, saved to `localStorage`.

## 3. Observed Visual Captures
- **Live Game Boot (`fightkaro.com`)**: [01-goto_game.png](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/screenshots/lobby-fast/01-goto_game.png) — Verified 3D Sansad Bhavan columns, Indian tricolour flags, rangoli arena floor, bored spectators holding signs, `SANSAD SHOWDOWN` gradient title, `"Loading neta assets..."`, `Sign in`, and Settings gear.
- **Local Mirror Boot (`127.0.0.1:4173`)**: [01-wait_title.png](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/screenshots/lobby-local/01-wait_title.png) — Verified identical 3D scene rendering + `TestLab` vial button enabled at top-left on localhost.
- **Mirrored Static Pages (`pages-local`)**: Visually verified dark gold-on-obsidian editorial theme on [01-fighters_wait.png](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/screenshots/pages-local/01-fighters_wait.png) and [02-goto_howto.png](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/captures/screenshots/pages-local/02-goto_howto.png).
