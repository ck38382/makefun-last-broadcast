// main.js — The Last Broadcast entry point: canvas, game loop, event draining.
// State lives in state.js, drawing in room/panels/hud, input in input.js,
// synthesized sound in audio.js, screenshot staging in shots.js.

import { G, objective } from './state.js';
import { drawRoom, drawHover } from './room.js';
import { drawPanel } from './panels.js';
import { drawHud, drawMessageBar, drawInventory, drawStart, drawWin } from './hud.js';
import { attachInput, hoverRect } from './input.js';
import { play } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
applyShot(params.get('shot'));
attachInput(canvas);
canvas.focus(); // keyboard controls work without a first click

let last = performance.now();
let lastObjective = '';

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.frozen) {
    G.t += dt;
    if (G.screen === 'play' && !G.finished) G.elapsed += dt;
    // the door slab slides into the wall over about two seconds
    const target = G.doorOpen ? 1 : 0;
    if (G.doorT !== target) {
      G.doorT = Math.min(1, Math.max(0, G.doorT + Math.sign(target - G.doorT) * dt * 0.55));
    }
    if (G.finished && G.screen === 'play' && G.t >= G.winAt) {
      G.screen = 'win';
      G.events.push('win');
    }
  }
  // sound cues queued by state actions
  while (G.events.length > 0) play(G.events.shift(), G.muted);
  // keep the screen-reader status line in sync with the objective
  const obj = objective();
  if (obj !== lastObjective) {
    lastObjective = obj;
    status.textContent = obj;
  }

  drawRoom(ctx, G.t);
  drawHover(ctx, hoverRect());
  drawHud(ctx, G.t);
  drawMessageBar(ctx);
  drawInventory(ctx);
  drawPanel(ctx, G.t);
  if (G.screen === 'start') drawStart(ctx);
  else if (G.screen === 'win') drawWin(ctx);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
