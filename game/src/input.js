// input.js — pointer and keyboard for The Last Broadcast. Translates clicks on
// the room, panels, HUD and inventory into state.js actions; owns hover and
// the dial drag. Drawing modules publish the rects, this module hit-tests them.

import {
  G, LAYOUT, say, emit, resetGame, useHint, tryCabinetCode, takeKnob,
  installKnob, setFreq, moveCard, pressDigit, backspaceKey, clearKey,
  pressMotif, collectKeepsake, KEEPSAKES,
} from './state.js';
import { PROP_RECTS } from './props.js';
import { panelButtons, PANEL_RECTS, DIAL_PANEL } from './panels.js';
import { hudButtons, slotRects, startButton, winButton } from './hud.js';
import { unlockAudio } from './audio.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Room hotspots in click priority order. Rects come from LAYOUT so the
// clickable thing is the drawn thing.
function hotspots() {
  const list = [
    { id: 'tapeArchive', rect: PROP_RECTS.tapeArchive },
    { id: 'clueBoard', rect: PROP_RECTS.clueBoard },
    { id: 'fuseBox', rect: PROP_RECTS.fuseBox },
    { id: 'microphone', rect: PROP_RECTS.microphone },
    { id: 'wallClock', rect: PROP_RECTS.wallClock },
    { id: 'door', rect: LAYOUT.door },
    { id: 'keypad', rect: LAYOUT.keypadOnDoor },
    { id: 'grid', rect: { x: LAYOUT.grid.x - 6, y: LAYOUT.grid.y - 34, w: LAYOUT.grid.w + 12, h: LAYOUT.grid.h + 46 } },
    { id: 'console', rect: LAYOUT.console },
    { id: 'cabinet', rect: LAYOUT.cabinet },
    { id: 'onair', rect: LAYOUT.onAir },
    { id: 'window', rect: LAYOUT.window },
  ];
  LAYOUT.posters.forEach((p, i) => list.push({ id: `poster${i}`, rect: p }));
  return list;
}

export function hoverRect() {
  if (G.screen !== 'play' || G.panel) return null;
  const spot = hotspots().find((s) => s.id === G.hover);
  return spot ? spot.rect : null;
}

function clickHud(id) {
  if (id === 'hint') useHint();
  else if (id === 'restart') { resetGame(); emit('select'); }
  else if (id === 'mute') {
    G.muted = !G.muted;
    say(G.muted ? 'Sound off. The static keeps its secrets.' : 'Sound on.');
    if (!G.muted) emit('select');
  }
}

function clickPanelButton(id) {
  if (id === 'close') { G.panel = null; emit('click'); return; }
  if (id.startsWith('wheel+')) {
    const i = Number(id.slice(6));
    G.wheels[i] = (G.wheels[i] + 1) % 10;
    emit('tick');
  } else if (id.startsWith('wheel-')) {
    const i = Number(id.slice(6));
    G.wheels[i] = (G.wheels[i] + 9) % 10;
    emit('tick');
  } else if (/^wheel\d$/.test(id)) {
    const i = Number(id.slice(5));
    G.wheels[i] = (G.wheels[i] + 1) % 10;
    emit('tick');
  } else if (id === 'openCabinet') {
    tryCabinetCode();
  } else if (id.startsWith('tx-')) {
    pressMotif(id.slice(3));
  } else if (id.startsWith('card')) {
    moveCard(id.slice(4).toLowerCase());
  } else if (id.startsWith('freq')) {
    setFreq(G.freq + Number(id.slice(4)));
  } else if (id.startsWith('key')) {
    const label = id.slice(3);
    if (label === 'C') clearKey();
    else if (label === '⌫') backspaceKey();
    else pressDigit(label);
  }
}

function clickRoom(id) {
  if (id.startsWith('poster')) {
    const p = LAYOUT.posters[Number(id.slice(6))];
    say(`A framed poster of ${p.label.toLowerCase()} in amber ink. Count them — someone did.`);
    emit('click');
    return;
  }
  switch (id) {
    case 'cabinet':
      if (!G.cabinetOpen) {
        G.panel = 'cabinet';
        emit('panel');
        say('A combination lock. The engraving above it reads Moon → Sun → Star.');
      } else if (!G.knobTaken) {
        takeKnob();
      } else {
        say('Rows of Night Service recordings. The knob was the only loose thing here.');
        emit('click');
      }
      break;
    case 'console':
      if (G.selected === 'knob' && !G.knobInstalled) {
        installKnob();
      } else if (G.knobInstalled) {
        G.panel = 'dial';
        emit('panel');
        say(G.tuned
          ? 'The Night Service, loud and clear at 96.4.'
          : 'The dial turns freely now. The plaque names the frequency.');
      } else if (G.knobTaken) {
        say('The bare spindle waits. Select the brass knob, then click here.');
        emit('click');
      } else {
        say('A beautiful console with its tuning knob missing. The spindle is bare.');
        emit('click');
      }
      break;
    case 'grid':
      if (G.cardUsed) {
        G.panel = 'decoder';
        emit('panel');
        say('The card lies flat. Through the cutouts, in arrow order: the door code.');
      } else if (G.selected === 'card') {
        G.panel = 'decoder';
        emit('panel');
        say('The punched card hovers over the grid, turned sideways. Align it flat.');
      } else if (G.cardTaken) {
        say('A grid of numbers. Select the decoder card, then click the grid.');
        emit('click');
      } else {
        say('A decorative number grid beside the door. It must pair with something.');
        emit('click');
      }
      break;
    case 'door':
    case 'keypad':
      if (G.doorOpen) {
        say('Open sky and cloud. Freedom smells like ozone and sunset.');
      } else if (G.keypadOk) {
        G.panel = 'transmit';
        emit('panel');
        say('The seal hums, waiting for the sign-off. Five motif keys, live.');
      } else {
        G.panel = 'keypad';
        emit('panel');
        say(G.cardUsed
          ? 'The keypad waits. Four digits, in cutout order.'
          : 'Reinforced, and keypad-locked. Four digits stand between you and the sky.');
      }
      break;
    case 'tapeArchive':
      if (collectKeepsake('vinyl')) break;
      say(G.tuned
        ? 'Reels turning again. A century of Night Service broadcasts, safe.'
        : 'Reel-to-reel tapes, labelled by sunset. One shelf holds a vinyl record.');
      emit('click');
      break;
    case 'clueBoard':
      if (collectKeepsake('log')) break;
      G.panel = 'journal';
      emit('panel');
      say('Your clue journal: every deduction, lock by lock.');
      break;
    case 'fuseBox':
      if (collectKeepsake('fuse')) break;
      say(G.tuned
        ? 'Three fuses glowing amber. Power hums through the studio again.'
        : 'A fuse box. One spare copper fuse glints behind the glass.');
      emit('click');
      break;
    case 'microphone':
      if (G.keypadOk && !G.transmitted) {
        G.panel = 'transmit';
        emit('panel');
        say('Live mic. The seal is listening for the sign-off sequence.');
      } else {
        say(G.tuned
          ? 'The microphone tally lamp burns red. You are live, Night Service.'
          : 'A broadcast microphone, dead air. It wants a signal behind it.');
        emit('click');
      }
      break;
    case 'wallClock':
      say('The studio clock froze at 19:43 — the minute the signal died. 7, 4, 3…');
      emit('click');
      break;
    case 'onair':
      say(G.tuned ? 'ON AIR — the Night Service lives again.' : 'The ON AIR sign blinks weakly. No signal, no sign.');
      emit('click');
      break;
    case 'window':
      say('A sea of clouds at sunset, the antenna mast beyond. Beautiful — and no way down.');
      emit('click');
      break;
    default:
      break;
  }
}

export function attachInput(canvas) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 720,
    };
  };

  let draggingDial = false;
  const dialFromPointer = (x, y) => {
    const a = Math.atan2(y - DIAL_PANEL.cy, x - DIAL_PANEL.cx);
    // position within the dial's 270-degree sweep starting at lower-left;
    // the 90-degree dead zone at the bottom clamps to its nearer end
    const rel = (a - Math.PI * 0.75 + Math.PI * 2) % (Math.PI * 2);
    let frac;
    if (rel <= Math.PI * 1.5) frac = rel / (Math.PI * 1.5);
    else frac = rel < Math.PI * 1.75 ? 1 : 0;
    setFreq(88 + frac * 20);
  };

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = toGame(e);
    if (draggingDial) {
      dialFromPointer(x, y);
      return;
    }
    let hover = null;
    if (G.screen === 'start') {
      if (inRect(x, y, startButton())) hover = 'start';
    } else if (G.screen === 'win') {
      if (inRect(x, y, winButton())) hover = 'again';
    } else if (G.panel) {
      const b = panelButtons().find((btn) => inRect(x, y, btn));
      hover = b ? b.id : null;
    } else {
      const hb = hudButtons().find((b) => inRect(x, y, b));
      const slot = slotRects().find((s) => s.item && inRect(x, y, s));
      const spot = hotspots().find((s) => inRect(x, y, s.rect));
      hover = hb ? hb.id : slot ? slot.id : spot ? spot.id : null;
    }
    G.hover = hover;
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const { x, y } = toGame(e);
    if (G.screen === 'start') {
      if (inRect(x, y, startButton())) { resetGame(); emit('chime'); }
      return;
    }
    if (G.screen === 'win') {
      if (inRect(x, y, winButton())) { resetGame(); emit('select'); }
      return;
    }
    // HUD buttons work even with a panel open
    const hb = hudButtons().find((b) => inRect(x, y, b));
    if (hb) { clickHud(hb.id); return; }

    if (G.panel) {
      const b = panelButtons().find((btn) => inRect(x, y, btn));
      if (b) { clickPanelButton(b.id); return; }
      if (G.panel === 'dial') {
        const dx = x - DIAL_PANEL.cx;
        const dy = y - DIAL_PANEL.cy;
        if (dx * dx + dy * dy < (DIAL_PANEL.r + 26) ** 2) {
          draggingDial = true;
          dialFromPointer(x, y);
          return;
        }
      }
      if (!inRect(x, y, PANEL_RECTS[G.panel])) {
        G.panel = null; // click outside the panel to step back
        emit('click');
      }
      return;
    }

    const slot = slotRects().find((s) => s.item && inRect(x, y, s));
    if (slot) {
      if (slot.item.id === 'log') {
        G.panel = 'journal';
        emit('panel');
        say('Your clue journal: every deduction, lock by lock.');
        return;
      }
      if (KEEPSAKES[slot.item.id]) {
        emit('select');
        say(KEEPSAKES[slot.item.id].examine);
        return;
      }
      G.selected = G.selected === slot.item.id ? null : slot.item.id;
      emit('select');
      say(G.selected
        ? `${slot.item.label} selected. Click where it belongs.`
        : `${slot.item.label} put away.`);
      return;
    }
    const spot = hotspots().find((s) => inRect(x, y, s.rect));
    if (spot) clickRoom(spot.id);
  });

  window.addEventListener('pointerup', () => { draggingDial = false; });

  window.addEventListener('keydown', (e) => {
    unlockAudio();
    const key = e.key;
    if (G.screen === 'start') {
      if (key === 'Enter' || key === ' ') { resetGame(); emit('chime'); }
      return;
    }
    if (G.screen === 'win') {
      if (key === 'Enter' || key === 'r' || key === 'R') { resetGame(); emit('select'); }
      return;
    }
    if (key === 'Escape') {
      if (G.panel) { G.panel = null; emit('click'); }
      else if (G.selected) { G.selected = null; emit('click'); }
    } else if (key === 'j' || key === 'J') {
      G.panel = G.panel === 'journal' ? null : 'journal';
      emit('panel');
      if (G.panel) say('Your clue journal: every deduction, lock by lock.');
    } else if (key === 'h' || key === 'H' || key === '?') {
      useHint();
    } else if (key === 'r' || key === 'R') {
      resetGame();
      emit('select');
    } else if (key === 'm' || key === 'M') {
      clickHud('mute');
    } else if (G.panel === 'decoder' && (key === 'q' || key === 'Q')) {
      moveCard('rot');
    } else if (G.panel === 'decoder' && key.startsWith('Arrow')) {
      e.preventDefault();
      moveCard(key.slice(5).toLowerCase());
    } else if (G.panel === 'dial' && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      e.preventDefault();
      setFreq(G.freq + (key === 'ArrowRight' ? 0.1 : -0.1));
    } else if (G.panel === 'transmit' && /^[1-4]$/.test(key)) {
      pressMotif(['moon', 'star', 'sun', 'wave'][Number(key) - 1]);
    } else if (G.panel === 'keypad' && /^[0-9]$/.test(key)) {
      pressDigit(key);
    } else if (G.panel === 'keypad' && key === 'Backspace') {
      backspaceKey();
    } else if (G.panel === 'cabinet' && key === 'Enter') {
      tryCabinetCode();
    }
  });
}
