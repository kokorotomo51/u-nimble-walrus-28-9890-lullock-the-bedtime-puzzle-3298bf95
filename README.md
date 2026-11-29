# Lullock — a bedtime puzzle that dims you to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/kokorotomo51/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/kokorotomo51/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

[Bounty page](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is one slow rotating puzzle for winding down. Three concentric
rings carry six firefly stars; drag a ring slowly (or pick one with
1 · 2 · 3 and hold ← →) to turn each star onto its anchor, where it
settles with a soft chime. Every settled star dims the room a little and
quiets the sound a little. When all six have settled, a short breathing
cue — three slow breaths — closes the session. No score, no timer, no
fail state, no fast action.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in
desktop Chrome. No install, no network: every file the app loads lives
under `game/`, and the sound is generated in the browser. For example:

```sh
cd game && python3 -m http.server 8080
```

then open http://localhost:8080 in Chrome. Sound starts on the first
click or key press; M hushes it, R drifts again after goodnight.

## Layout

- `game/index.html`, `game/styles.css` — the page and its frame.
- `game/src/main.js` — boot and the frame loop.
- `game/src/config.js` — tuning: speeds, angles, palette, breath timing.
- `game/src/puzzle.js` — rings, stars, settling, dusk progress.
- `game/src/rotation.js` — gentle turning: eased, capped, damped.
- `game/src/render.js` — the dusk sky, rings, stars, breathing circle.
- `game/src/breath.js` — the closing breathing cue's timing.
- `game/src/input.js` — drag and keyboard play.
- `game/src/sound.js` — generated pad, chimes, breath tone, quieting.
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots.
- `screenshots/` — four real renders of the app: start, settling, dim,
  breathing cue.
- `vendor/makefun-game.ts` — the dossier house's library, unchanged.
- `main.ts` — hands the app in: copies `game/` and `screenshots/` and
  writes `dossier.json`.
