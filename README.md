# The Last Broadcast

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ck38382/makefun-last-broadcast/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ck38382/makefun-last-broadcast/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A one-room escape game set in a retro-futurist radio station above a sea of
clouds at sunset. The Night Service signed off mid-song, the studio door
sealed itself, and the signal died. Restore the broadcast — the door only
opens for a station that is back on air.

## The puzzle chain

Four locks, every clue hidden in plain sight, each lock's answer earned from
the room itself — nothing is printed for you:

1. **The record cabinet** is held by a three-wheel combination. Three framed
   posters repeat their motifs a countable number of times (stars, moons,
   suns — count them yourself), and an engraving on the cabinet —
   Moon → Sun → Star — gives the order to read them in. Inside waits a brass
   tuning knob.
2. **The radio console** is missing that knob. Fit it, then drag the big dial
   (or tap ← →) until the waveform clears and the signal meter locks: the
   station's own plaque names its home frequency. The ON AIR sign lights and
   the console releases a punched decoder card.
3. **The decoder card** starts rotated a quarter-turn and shifted a cell off
   the signal grid beside the door. Rotate it (⟳ / Q) and nudge it with the
   arrow buttons until its corner notch meets the grid's frame mark — only
   flat and true do its four cutouts reveal four digits, numbered arrows
   showing the reading order.
4. **The exit door** wants that four-digit code on its keypad. Key it in and
   step out over the clouds.

Wrong codes shake, flash red, buzz, and cost score. A hint button (H) gives
progressive hints per lock at a score penalty, and starts pulsing if you
stall. Your escape is timed and ranked, from Static Survivor to Chief
Engineer of the Night Service. The room itself warms up as each lock falls,
and the ON AIR sign only truly lights once the signal is back.

Beyond the four locks, the studio is full of things to poke: a wall clock
frozen at the 19:43 sign-off, a reel-to-reel tape archive, a cork clue
board, a fuse box, the broadcast microphone and a string of festoon lights.
Three keepsakes hide among them — the Sunset Vinyl, the Station Log and a
copper fuse, +150 score each — and the Station Log doubles as a clue
journal (J) that records every deduction lock by lock. Collecting all
three with no hints earns the Full Restoration ending; a bare escape still
gets you out over the clouds.

## Controls

- **Mouse** — click the room to investigate; click an inventory item to
  select it, then click where it belongs. Drag the tuning dial.
- **← / →** — fine-tune the dial while its panel is open.
- **Q / arrow keys** — rotate and nudge the decoder card while aligning it.
- **0–9 / Backspace** — door keypad while its panel is open.
- **H** hint · **J** clue journal · **R** restart · **M** mute ·
  **Esc** close panel / deselect · **Enter** start / play again.

All sound is synthesized with WebAudio — clicks, static, clunks, chimes —
with no audio files and no network requests. The whole game is static files
under `game/` and runs offline in any desktop browser.

## Run it

```sh
node serve.ts            # serves game/ — then open http://localhost:8080
```

Or open `game/index.html` through any static file server. To rebuild the
make.fun dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically with
`?shot=cover|dial|decoder|escape` (see `shots.json` and
`game/src/shots.js`) — real game states, same renderer: the whole room
mid-escape, then the dial, the decoder alignment and the escape up close.
A full run takes about 3–5 minutes; sound is synthesized and optional (M).

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | Page shell: letterboxed 1280×720 canvas |
| `game/src/main.js` | Entry point, game loop, sound-event draining |
| `game/src/state.js` | Progression state, puzzle data, the four locks' rules |
| `game/src/room.js` | Draws the room: window, posters, cabinet, console, grid, door |
| `game/src/props.js` | Studio props: clock, tape archive, clue board, fuse box, mic, lights |
| `game/src/panels.js` | Zoom panels: combination wheels, tuning dial, decoder alignment, keypad, journal |
| `game/src/hud.js` | HUD, message bar, inventory strip, start/win screens |
| `game/src/input.js` | Pointer/keyboard, hover, dial dragging |
| `game/src/audio.js` | Synthesized WebAudio sound effects |
| `game/src/shots.js` | Deterministic screenshot staging |
| `main.ts` / `serve.ts` | Dossier builder / tiny local static server |
| `vendor/makefun-game.ts` | make.fun's vendored dossier library (unchanged) |

## License

MIT — see [LICENSE](LICENSE).

Built for make.fun — join via https://make.fun/r/zbx5kpnn
