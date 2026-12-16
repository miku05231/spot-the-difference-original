# spot-the-difference-original

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/miku05231/spot-the-difference-original/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/miku05231/spot-the-difference-original/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twinscape** is a spot-the-difference game for the desktop browser, played with mouse and keyboard. Every picture is painted by the game's own code on a canvas: there are no image files. Each hunt is painted fresh from a seed, so the layout and the hidden differences change every time you play.

- **Five scenes, rising difficulty.** Lighthouse Cove at sunset, Lantern Market at night, Coral Reef, Alpine Village in the snow and a lamplit Reading Nook. Each level has more differences, subtler kinds of change and less time per find than the one before. An expert tour opens once you finish the first tour.
- **A difference engine.** Each scene is a list of props, and a difference changes one of them in one picture: it is removed, added, recoloured, swapped for a variant (a lit or dark window, a flag shape, the hands of a clock), resized, mirrored, nudged or turned. Differences are kept apart so each one is fair, and later levels hide them in smaller props.
- **Feel.** Each find draws a gold ring with a number badge on both pictures, throws off sparks and plays a chime that climbs with your combo. A miss shakes the picture, shows a red cross and costs 4 seconds. A hint closes a ring around one unfound difference without pointing at it exactly; hints are limited, cost points and cool down. In the last 15 seconds the frame turns red and the clock ticks. When time runs out, the differences you missed are circled in red.
- **Tools.** A linked crosshair shows where you are pointing in the other picture, and a loupe (Z) magnifies the spot in both pictures at once.
- **Keyboard play.** Arrows or WASD move the crosshair (hold Shift to move faster), Space or Enter checks the spot, H gives a hint, Z toggles the loupe, P pauses, M mutes. Every card has its own keys.
- **Sound.** Every sound is synthesised with WebAudio, including a quiet ambient pad for each scene.
- Title screen, scene select with best stars, results with a time and accuracy bonus, a tour finale, and saved progress.

## Run it

```sh
# play: serve game/ with any static web server and open it in desktop Chrome
python -m http.server 8080 --directory game    # then open http://localhost:8080
# optional address-bar settings: ?seed=42 repaints the same puzzles

# hand it in: copies game/ and screenshots/ and writes dossier.json
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=w0503p97&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
