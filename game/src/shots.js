// shots.js — deterministic screenshot staging for The Last Broadcast.
// ?shot=cover|dial|decoder|transmit puts the real game into a real mid-escape
// state (no mockups: same state, same renderer, clock pinned) so the four
// screenshots in shots.json show exactly what a player sees: the whole room,
// then the dial, the decoder alignment and the final transmission up close.

import { G, resetGame, say } from './state.js';

// Two locks down: cabinet open, knob fitted, signal locked, decoder card in
// hand, all three keepsakes collected. The cover shows the whole room
// mid-escape with a full inventory, clues and five lock plates legible.
function stageTwoLocksDown() {
  resetGame();
  G.cabinetOpen = true;
  G.wheels = [7, 4, 3];
  G.knobTaken = true;
  G.knobInstalled = true;
  G.freq = 96.4;
  G.tuned = true;
  G.cardTaken = true;
  G.keepsakes = { vinyl: true, log: true, fuse: true };
  G.selected = 'card';
  G.hintsUsed = 1;
  G.wrongAttempts = 1; // one fumbled combination on the way here
}

export function applyShot(name) {
  if (!name) return false;
  G.frozen = true;
  G.t = 12.5; // a fixed animation phase: clouds drifted, beacon lit
  if (name === 'cover') {
    stageTwoLocksDown();
    G.elapsed = 127;
    say('The Night Service is back on air — a punched decoder card slid from the console.', 'good');
  } else if (name === 'dial') {
    stageTwoLocksDown();
    G.elapsed = 96;
    G.panel = 'dial';
    say('Signal locked. The console releases a punched decoder card.', 'good');
  } else if (name === 'decoder') {
    // lock 3 up close: card rotated and nudged flat, cutouts revealing the code
    stageTwoLocksDown();
    G.elapsed = 168;
    G.selected = null;
    G.cardRot = 0;
    G.cardDx = 0;
    G.cardDy = 0;
    G.cardUsed = true;
    G.panel = 'decoder';
    say('The card settles flat. Four cutouts, four digits — in numbered-arrow order.', 'good');
  } else if (name === 'transmit') {
    // lock 5 up close: code accepted, sign-off three motifs in, listeners
    // answering, the seal about to release
    stageTwoLocksDown();
    G.elapsed = 222;
    G.hintsUsed = 2;
    G.selected = null;
    G.cardRot = 0;
    G.cardDx = 0;
    G.cardDy = 0;
    G.cardUsed = true;
    G.keyEntry = '8265';
    G.keyState = 'ok';
    G.keypadOk = true;
    G.transmitStep = 3;
    G.panel = 'transmit';
    say('…playing it loud on the night ferry.', 'good');
  } else {
    return false;
  }
  G.screen = 'play';
  G.lastProgressAt = G.t;
  return true;
}
