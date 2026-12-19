# 02 — Combat Engine, Frame Data, Physics, Special Systems & AI

Extracted directly from [mechanics.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/mechanics.json) and [ai-behavior.json](file:///e:/PROJECT/games/SANSAD-SHOWDOWN/reference/extracted-data/ai-behavior.json) (`main-CCWTWGpF.js`).

## 1. Core Simulation Constants
- **Fixed Timestep (`lt`)**: `1 / 60` s (`0.0166667 s`, 60Hz deterministic step).
- **Arena Half-Width (`A`)**: `6.5` world units (`[-6.5, +6.5]` X bounds).
- **Fighter Minimum Separation (`ut`)**: `0.72` world units (pushbox collision threshold).
- **Combo Limit / Constant (`Ch`)**: `45` (`L12045`).

## 2. Frame Data Table (`Qm` — 14 Core Moves)
*(Frames measured at 60Hz)*

| Move ID | Startup | Active | Recovery | Damage | Height | Hitstun | Blockstun | Knockdown | Launch | Push | Lunge | Chains |
| :--- | :---: | :---: | :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `jab` | 5 | 3 | 10 | 5 | `high` | 16 | 10 | `false` | 0 | 1.6 | 1.6 | `punch → cross`, `kick → kick` |
| `cross` | 6 | 3 | 12 | 6 | `high` | 18 | 11 | `false` | 0 | 1.8 | 2.0 | `punch → uppercut`, `kick → finisher` |
| `kick` | 9 | 4 | 15 | 9 | `mid` | 22 | 13 | `false` | 0 | 2.0 | 1.4 | `kick → roundhouse` |
| `uppercut` | 9 | 4 | 20 | 11 | `mid` | 24 | 15 | `true` | 8.0 | 1.4 | 1.8 | — |
| `roundhouse` | 11 | 5 | 22 | 13 | `high` | 26 | 16 | `true` | 5.0 | 4.5 | 1.6 | — |
| `finisher` | 10 | 4 | 20 | 12 | `mid` | 24 | 15 | `true` | 5.5 | 3.5 | 2.2 | — |
| `lowJab` | 6 | 3 | 11 | 4 | `low` | 18 | 9 | `false` | 0 | 1.2 | 1.0 | `punch → uppercut`, `kick → sweep` |
| `sweep` | 11 | 4 | 24 | 8 | `low` | 22 | 14 | `true` | 3.2 | 1.6 | 1.0 | — |
| `special1` | 13 | 4 | 22 | 13 | `mid` | 26 | 16 | `true` | 7.5 | 2.2 | 3.0 | — |
| `special2` | 15 | 5 | 20 | 14 | `mid` | 26 | 16 | `true` | 4.5 | 5.2 | 2.6 | — |
| `airPunch` | 4 | 10 | 0 | 6 | `mid` | 14 | 11 | `false` | 0 | 2.0 | 0 | — |
| `airKick` | 7 | 12 | 0 | 8 | `mid` | 16 | 12 | `false` | 0 | 2.2 | 0 | — |
| `grab` | 6 | 3 | 24 | 0 | `high` | 0 | 0 | `false` | 0 | 0 | 0.6 | Unblockable close throw → `hg` LUT |
| `landing` | 0 | 0 | 14 | 0 | `mid` | 0 | 0 | `false` | 0 | 0 | 0 | Post-jump landing recovery |

## 3. Combat Systems & Special Mechanics
- **Combo Strings**:
  - `J, J, J` (`jab → cross → uppercut`)
  - `J, J, K` (`jab → cross → finisher`)
  - `J, K, K` (`jab → kick → roundhouse`)
  - `K, K` (`kick → roundhouse`)
  - `↓J, J` (`lowJab → uppercut`)
  - `↓J, K` (`lowJab → sweep`)
  - `→J` (`special1`), `→K` (`special2`)
- **Resolution Helpers (`main-CCWTWGpF.js`)**:
  - `kE` (`L29562`): Hit resolution (hitboxes, hitstop, damage, knockback, launch, SHAKTI meter gain).
  - `AE` (`L29567`): Block & Parry evaluation (holding back blocks `high`/`mid`; crouch blocks `low` & ducks `high`; exact-window parry reflects momentum).
  - `jE` (`L29642`): Combo damage scaling & pushback decay.
  - `NE` (`L29661`): Grab resolution & tech/throw branching into the 5 `hg` grapple pose LUTs (`shackle`, `slammer`, `takedown`, `upper`, `gnp`, `L12886`).
  - `IE` / `LE`: Best-of-three round evaluator & match victory controller inside `rO` (`L31400+`).
- **SHAKTI Super Meter**: Fills on landed/blocked strikes; at 100%, triggers `FC()` -> default `NC[char.id]` or equipped `$o` Super Style (`30%` health damage on hit; blockable; `40%` for Mbapu final boss).
- **Nirmala's Budget 2026 (`Nu`, `L7271–7970`)**:
  - Triggerable event meter (`#budget-meter` / `B` key / tap budget button).
  - Timeline phases: `ARRIVE=0.8, OPEN=1.3, SLABS=1.8, COLLECT=3.4, SLAM=4.6, END=6.2`.
  - Applies GST tax slabs (`5%`, `12%`, `18%`, `28%`) + bulldozer coins/pages storm with caption `"Sabka hissa banta hai, Bapu!"` and `"BUDGET PASSED!"`.
- **S-400 Interceptor (`tD`/`pD`/`gD`)**: Putin boss / special radar defense prop (`s400.glb`) targeting aerial trajectories.

## 4. CPU AI Behavior (`FE` & `PE`)
AI decision loop `FE` (`L29704–29970`) samples state with `reaction` delay and chooses among `approach`, `retreat`, `block`, `lowBlock`, `jumpIn`, `punish`, `breakChance`, and `super` using `PE` presets:

| Preset | `reaction` (s) | `aggression` | `blockChance` | `punishChance` | `breakChance` | `superChance` | `bossRead` | `bossReaction` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `easy` | `0.42` | `0.45` | `0.18` | `0.20` | `0.08` | `0.35` | `0.20` | — |
| `normal` | `0.26` | `0.65` | `0.45` | `0.50` | `0.30` | `0.70` | `0.35` | — |
| `hard` | `0.14` | `0.80` | `0.75` | `0.85` | `0.60` | `1.00` | `0.80` | `0.06` |

- **Mbapu Boss Buffs (`oh`, `L11804`)**: `hp: 2.0×`, `power: 1.15×`, `super: 0.4`, `regen: 2/s` after `regenDelay: 3s`, `budgetShare: 0.25`, `budgetSeconds: 15`.
- **Chapter 2 Boss Overrides (`Oa`)**: Escalate from Kim (`hp 1.0`, `easy`) up to Hitler (`hp 1.3`, `power 1.15`, `attackSpeed 1.6`, `reaction 0.08`, `blockChance 0.82`, `punishChance 0.92`, `aggression 1.0`) and Queen Elizabeth (`hp 1.3`, `power 1.1`, `attackSpeed 1.35`, `reaction 0.1`, `blockChance 0.8`, `punishChance 0.9`).
