# 🔍 Cari Bedanya: Pasar Malam

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/febry10/spot-difference-night-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/febry10/spot-difference-night-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a cozy Indonesian night market at dusk.
Two near-identical pictures side by side — find every difference before the
time runs out. Built for the [make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## How to play

- **Mouse:** click a difference on either panel to mark it.
- **Keyboard:** arrow keys move the cursor, Enter/Space marks, `H` hint, `R` restart level, `M` mute.
- A wrong click costs 5 seconds and 10 points. A hint costs 25 points.
- Finish a level before the timer runs out to earn a time bonus.

## Levels

1. **Warung Sate Senja** — 7 differences, 3:00
2. **Gerobak Bakso Pakde** — 10 differences, 4:00
3. **Pasar Malam Ramai** — 12 differences, 5:00

29 differences in total, from a sun that turns into a crescent moon to a
missing bowl of sambal and a bakso price that quietly goes up.

## Tech

- Vanilla JavaScript + Canvas 2D, no libraries, no network requests, no
  external assets. Every scene is drawn procedurally by code; every sound is
  a WebAudio oscillator made at runtime.
- `game/src/config.js` — constants & level metadata
- `game/src/scenes.js` — procedural night-market art
- `game/src/differences.js` — what differs between the two panels
- `game/src/render.js` — panels, HUD, markers, overlays
- `game/src/input.js` — mouse + keyboard input
- `game/src/audio.js` — WebAudio sound effects
- `game/src/main.js` — state machine, timer, scoring

## Run it

Serve `game/` with any static server and open `index.html`, e.g.:

```sh
cd game && python3 -m http.server 8321
# open http://127.0.0.1:8321/index.html
```

Screenshot staging (real renders of the game, for the entry's screenshots):

```sh
# ?shot=title | start | mid | complete | win, with &level=1..3 &found=N
http://127.0.0.1:8321/index.html?shot=mid&level=1&found=3
```

## Hand-in

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=xttqesbf&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
