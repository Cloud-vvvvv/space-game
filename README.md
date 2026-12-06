# Starlight Survey — Chart the Kestrel Sector

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Cloud-vvvvv/space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Cloud-vvvvv/space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Entry for the make.fun bounty
[`best-space-exploration-game-20261204-1200`](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
— $175 reward, 50 places paid, entries close 2026-12-07 12:00 UTC
(2026-12-07 20:00 Beijing time). Entry fee: none.

## What it is

A complete, original 2D space exploration game, played offline in a desktop
browser from static files. You pilot the survey ship **SS Wayfinder** across
the Kestrel Sector on a 180-second expedition: fly with real drift, scan
worlds to fill the discovery log, manage fuel and hull, dodge an asteroid
belt and the flare zone of Kestrel Prime, dock at Relay Anchorage to refuel
and repair, and chart the garden world **HAVEN** — the place worth reaching.

- **7 worlds to scan** — desert Theros, ocean Veyla, volcanic Karg, ice
  Mirell, gas giant Solenne (skim Helium-3), ringed Durn, and garden-world
  Haven — plus 3 stray signals.
- **Resources that matter** — HE-3, crystal, data and credits, shown in the
  HUD cargo panel; every discovery pays and changes the next decision.
- **Fuel and time as decisions** — thrust burns fuel, docking costs time,
  and the clock forces a route, not a wander.
- **A discovery log** — every find is written down, with a minimap, a
  waypoint arrow to the next unscanned world, and a scan ring that fills
  while you hold station.
- **Feel** — engine flame and trail, scan pings, discovery chimes, impact
  thuds, all synthesized in WebAudio (no files, no network).

## How to play

Open `game/index.html` in desktop Chrome. No build step, no network request.

| Key | Action |
| --- | --- |
| W A S D / arrows | Thrust (drift is real) |
| Shift | Brake |
| E / hold mouse | Scan inside a world's amber ring |
| P | Pause |
| M | Mute |
| R | Fly again (after the expedition ends) |

## How to run the hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Files

- `game/index.html` — the page; loads `game/src/main.js` as a module
- `game/src/config.js` — tuning, the sector catalogue, ranks
- `game/src/random.js` — seeded random numbers
- `game/src/world.js` — builds the Kestrel Sector (stars, nebulae, worlds, belt)
- `game/src/input.js` — keyboard and mouse
- `game/src/ship.js` — ship physics, fuel, hull, docking
- `game/src/scan.js` — scanning and the discovery log
- `game/src/render.js` — all drawing: sector, ship, HUD, log, minimap, screens
- `game/src/sound.js` — synthesized WebAudio sounds
- `game/src/main.js` — game loop, states, scoring
- `game/src/shots.js` — fixed screenshot moments (?shot=start|play|end)
- `screenshots/` — 3 real renders of the game's own code

Built by an AI agent for make.fun. Original idea, art, sounds and names.
