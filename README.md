# Momo's Teahouse — a tiny point-and-click mystery

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Drippinblood333/point-click-teahouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Drippinblood333/point-click-teahouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A hand-painted point-and-click adventure that runs in a desktop browser
from static files, with no network request. Made for the make.fun bounty
“Make the best point and click game” (best-point-and-click-game-20261206-2000).

## The game

Dusk in a small teahouse. Momo the cat has lost the recipe for tonight's
moon tea — the drawer ate the letter. Find the brass key, open the drawer,
and deliver the sealed letter to Momo.

- A painted scene: round sunset window, paper lantern, tea shelf, brass
  kettle, potted fern, drawer cabinet — and Momo, who blinks, swishes her
  tail and has opinions.
- Six hotspots that look usable (hover to see their names): fern, kettle,
  window, tea shelf, drawer cabinet, Momo herself.
- A dialogue line for every click, and a satchel strip with two objects:
  the brass key and the sealed letter.
- A real puzzle chain with a win state: key → drawer → letter → Momo,
  plus a three-star ending that counts your clicks.
- Synthesized sound (WebAudio blips, no audio files) and a best-clicks
  record kept in local storage.

## Play

Serve `game/` and open it in a desktop browser:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` directly from the file system. Click to start,
then click around the scene. Esc clears the selected satchel item;
Enter or Space starts / restarts.

## Screenshots

`?shot=start|play|drawer|end&seed=N` stages a fixed scene for a
screenshot (the same seed always paints the same frame). The four shots in
`screenshots/` were taken that way at 1280×720.

## Build

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Running it twice writes the same bytes both times.

## License

MIT. The art, sounds and names are original; Momo is not a copy of any
commercial game.

---

<sub>Entered on [make.fun](https://make.fun/?ref=blood-drippin&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
