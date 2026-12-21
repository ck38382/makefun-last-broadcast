// shots.js — deterministic screenshot staging for The Last Broadcast.
// ?shot=cover|cabinet|dial|escape puts the real game into a real mid-escape
// state (no mockups: same state, same renderer, clock pinned) so the four
// screenshots in shots.json show exactly what a player sees: the whole room,
// then each of the three locks up close.

import { G, resetGame, say } from './state.js';

// Two locks down: cabinet open, knob fitted, signal locked, decoder card in
// hand, all three keepsakes collected. The cover shows the whole room
// mid-escape with a full inventory, clues and lock plates legible.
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
  } else if (name === 'cabinet') {
    // lock 1 up close: wheels already turned to the poster-count combination
    resetGame();
    G.wheels = [7, 4, 3];
    G.keepsakes = { vinyl: false, log: true, fuse: false };
    G.elapsed = 48;
    G.panel = 'cabinet';
    say('Seven moons, four suns, three stars — Moon → Sun → Star. Turn the wheels.', 'good');
  } else if (name === 'dial') {
    stageTwoLocksDown();
    G.elapsed = 96;
    G.panel = 'dial';
    say('96.4 MHz — signal locked. The console releases a punched decoder card.', 'good');
  } else if (name === 'escape') {
    stageTwoLocksDown();
    G.elapsed = 222;
    G.hintsUsed = 2;
    G.selected = null;
    G.cardUsed = true;
    G.keyEntry = '8265';
    G.keyState = 'ok';
    G.doorOpen = true;
    G.doorT = 1;
    G.finished = true;
    G.winAt = Infinity; // hold the moment of escape, before the win screen
    G.panel = 'keypad';
    say('SIGNAL RESTORED — the door opens onto a sea of clouds. You escaped!', 'good');
  } else {
    return false;
  }
  G.screen = 'play';
  G.lastProgressAt = G.t;
  return true;
}
