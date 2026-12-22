// state.js — The Last Broadcast: all progression state, puzzle data and rules.
// One radio room, five locks in a chain: cabinet combination -> tuning dial
// -> decoder-card alignment -> door keypad -> the final transmission sign-off
// sequence, plus three collectible keepsakes and a clue journal that records
// every deduction. This module owns the truth; room/props/panels/hud only
// draw it, input only pokes it.

export const W = 1280;
export const H = 720;

// Fixed room geometry (canvas pixels). Every hotspot and drawing shares these rects,
// so what the player sees is exactly what the player can click.
export const LAYOUT = {
  hud: { x: 0, y: 0, w: W, h: 64 },
  posters: [
    { x: 36, y: 88, w: 96, h: 128, motif: 'star', count: 3, label: 'STARS' },
    { x: 140, y: 88, w: 96, h: 128, motif: 'moon', count: 7, label: 'MOONS' },
    { x: 244, y: 88, w: 96, h: 128, motif: 'sun', count: 4, label: 'SUNS' },
  ],
  cabinet: { x: 44, y: 236, w: 272, h: 336 },
  window: { x: 350, y: 84, w: 500, h: 288 },
  onAir: { x: 545, y: 98, w: 190, h: 44 },
  console: { x: 372, y: 392, w: 456, h: 180 },
  screen: { x: 396, y: 408, w: 248, h: 76 },
  dial: { cx: 736, cy: 462, r: 58 },
  plaque: { x: 392, y: 524, w: 416, h: 40 },
  grid: { x: 848, y: 140, w: 112, h: 180 },
  door: { x: 972, y: 92, w: 276, h: 480 },
  keypadOnDoor: { x: 1140, y: 316, w: 88, h: 128 },
  messageBar: { x: 0, y: 600, w: W, h: 32 },
  inventory: { x: 0, y: 632, w: W, h: 88 },
};

// The decorative number grid beside the door, and where the decoder card's
// four cutouts land on it (in reading order of the card's numbered arrows).
export const GRID = [
  [4, 8, 3, 9],
  [7, 1, 0, 2],
  [6, 5, 4, 3],
  [9, 3, 5, 7],
];
export const CUTOUTS = [
  { c: 1, r: 0 }, // 8
  { c: 3, r: 1 }, // 2
  { c: 0, r: 2 }, // 6
  { c: 2, r: 3 }, // 5
];

export const CABINET_CODE = '743'; // moons, suns, stars — the engraved order
export const TARGET_FREQ = 96.4; // the Night Service, per the station plaque
export const DOOR_CODE = CUTOUTS.map(({ c, r }) => GRID[r][c]).join(''); // 8265
export const FREQ_MIN = 88.0;
export const FREQ_MAX = 108.0;

const HINTS = [
  [ // cabinet
    'The three posters each repeat one motif. Count them.',
    'The engraving on the cabinet gives the order: Moon, then Sun, then Star.',
    'Seven moons, four suns, three stars — set the wheels to 7 · 4 · 3.',
  ],
  [ // knob
    'Something inside the cabinet belongs on the console.',
    'Select the brass knob in your inventory, then click the console dial.',
    'Knob selected + click the console = knob installed.',
  ],
  [ // tuning
    "The station's own advertising names its frequency.",
    'The plaque reads 96.4 — home of the Night Service.',
    'Drag the dial, or tap ← →, until it sits on exactly 96.4 MHz.',
  ],
  [ // decoder card
    'The punched card matches something mounted beside the door.',
    'Select the decoder card, click the number grid, then rotate and nudge the card until its corner notch meets the grid frame mark.',
    'Aligned flat, the four cutouts reveal four digits, in numbered-arrow order.',
  ],
  [ // keypad
    "Read the digits through the card's cutouts, in order.",
    'Follow the numbered arrows on the card, first cutout to last.',
    'The door code is 8 · 2 · 6 · 5.',
  ],
  [ // final transmission
    'The seal wants the station sign-off, sent live. The clue board keeps the programme card.',
    'Five motif keys, in the order the Night Service always signed off.',
    'Moon → Star → Sun → Moon → Wave. A wrong key restarts the sequence.',
  ],
  ['You are out. Restart and beat your time.'],
];

export const G = {
  screen: 'start', // 'start' | 'play' | 'win'
  panel: null, // null | 'cabinet' | 'dial' | 'keypad'
  t: 0, // seconds since load, drives animation
  elapsed: 0, // seconds on the clock for this run
  frozen: false, // screenshot staging pins the clock
  muted: false,
  hover: null, // hotspot id under the pointer
  events: [], // sound cues queued for audio.js

  wheels: [0, 0, 0],
  cabinetOpen: false,
  knobTaken: false,
  knobInstalled: false,
  freq: 91.7,
  tuned: false,
  cardTaken: false,
  cardUsed: false, // decoder card aligned flat on the grid (lock 3)
  cardRot: 1, // quarter-turns the card starts rotated away from true
  cardDx: 1, // grid cells the card starts shifted right
  cardDy: -1, // grid cells the card starts shifted up
  keyEntry: '',
  keyState: 'idle', // 'idle' | 'ok' | 'bad'
  keypadOk: false, // door code accepted (lock 4); the seal still wants lock 5
  transmitStep: 0, // motifs of the sign-off sequence sent so far
  transmitted: false, // final transmission sent (lock 5)
  doorOpen: false,
  doorT: 0, // 0 shut .. 1 fully open, animated by main.js
  finished: false,
  winAt: Infinity,

  keepsakes: { vinyl: false, log: false, fuse: false }, // optional collectibles
  selected: null, // inventory item id
  hintsUsed: 0,
  wrongAttempts: 0, // rejected codes, small score penalty
  hintIdx: [0, 0, 0, 0, 0, 0, 0],
  message: '',
  messageTone: 'info', // 'info' | 'good' | 'bad'
  shakeUntil: -1,
  lastProgressAt: 0,
};

export function emit(name) {
  G.events.push(name);
}

export function say(text, tone = 'info') {
  G.message = text;
  G.messageTone = tone;
}

export function resetGame() {
  G.screen = 'play';
  G.panel = null;
  G.elapsed = 0;
  G.wheels = [0, 0, 0];
  G.cabinetOpen = false;
  G.knobTaken = false;
  G.knobInstalled = false;
  G.freq = 91.7;
  G.tuned = false;
  G.cardTaken = false;
  G.cardUsed = false;
  G.cardRot = 1;
  G.cardDx = 1;
  G.cardDy = -1;
  G.keepsakes = { vinyl: false, log: false, fuse: false };
  G.keyEntry = '';
  G.keyState = 'idle';
  G.keypadOk = false;
  G.transmitStep = 0;
  G.transmitted = false;
  G.doorOpen = false;
  G.doorT = 0;
  G.finished = false;
  G.winAt = Infinity;
  G.selected = null;
  G.hintsUsed = 0;
  G.wrongAttempts = 0;
  G.hintIdx = [0, 0, 0, 0, 0, 0, 0];
  G.shakeUntil = -1;
  G.lastProgressAt = G.t;
  say('The last broadcast ended at sunset. The door will not open until the signal returns.');
}

// Which link of the chain the player is on: 0 cabinet, 1 knob, 2 tuning,
// 3 decoder card, 4 keypad, 5 final transmission, 6 escaped.
export function stage() {
  if (G.transmitted) return 6;
  if (G.keypadOk) return 5;
  if (G.cardUsed) return 4;
  if (G.tuned) return 3;
  if (G.knobInstalled) return 2;
  if (G.cabinetOpen) return 1;
  return 0;
}

export function locksSolved() {
  return (G.cabinetOpen ? 1 : 0) + (G.tuned ? 1 : 0)
    + (G.cardUsed ? 1 : 0) + (G.keypadOk ? 1 : 0) + (G.transmitted ? 1 : 0);
}

export function objective() {
  switch (stage()) {
    case 0: return 'Objective: open the record cabinet — the posters know the combination.';
    case 1:
      return G.knobTaken
        ? 'Objective: fit the brass knob onto the console dial.'
        : 'Objective: take the brass tuning knob from the cabinet.';
    case 2: return 'Objective: tune the console to the Night Service frequency.';
    case 3: return 'Objective: align the decoder card flat over the number grid by the door.';
    case 4: return 'Objective: enter the revealed code on the door keypad.';
    case 5: return 'Objective: send the final transmission — the sign-off sequence, live.';
    default: return 'Objective complete: the broadcast is restored. Step into the clouds.';
  }
}

export const KEEPSAKES = {
  vinyl: {
    label: 'Sunset Vinyl',
    found: 'Taken: the Sunset Vinyl, the last record the Night Service ever played. (+150)',
    examine: 'The Sunset Vinyl: one side only, etched "play me at 96.4". A keepsake.',
  },
  log: {
    label: 'Station Log',
    found: 'Taken: the Station Log. Press J any time to reread your clue journal. (+150)',
    examine: 'The Station Log holds your clue journal — press J to open it.',
  },
  fuse: {
    label: 'Copper Fuse',
    found: 'Taken: a spare copper fuse from the fuse box, still warm. (+150)',
    examine: 'A copper fuse, stamped 19:43. The station died the minute it blew.',
  },
};

export function keepsakesFound() {
  return Object.values(G.keepsakes).filter(Boolean).length;
}

export function collectKeepsake(id) {
  if (G.keepsakes[id]) return false;
  G.keepsakes[id] = true;
  progress();
  emit('chime');
  say(KEEPSAKES[id].found, 'good');
  return true;
}

// The clue journal (J key / Station Log): every deduction the player has
// earned so far, in lock order, with the not-yet-known ones still sealed.
export function journalEntries() {
  return [
    { lock: 'LOCK 1 · RECORD CABINET', known: true,
      text: 'Three posters repeat stars, moons, suns. Count each motif; the engraving gives the order.' },
    { lock: 'LOCK 1 · COMBINATION', known: G.cabinetOpen,
      text: G.cabinetOpen ? 'Wheels set to 7 · 4 · 3 — cabinet open, brass knob inside.'
        : 'Set the three wheels in the engraved order.' },
    { lock: 'LOCK 2 · TUNING DIAL', known: G.knobInstalled,
      text: G.knobInstalled ? 'Brass knob fitted. The plaque names the frequency: 96.4.'
        : 'The console is missing its tuning knob.' },
    { lock: 'LOCK 2 · ON AIR', known: G.tuned,
      text: G.tuned ? '96.4 MHz locked. The console released a punched decoder card.'
        : 'Tune to the Night Service frequency to bring the signal back.' },
    { lock: 'LOCK 3 · DECODER CARD', known: G.cardUsed,
      text: G.cardUsed ? 'Card rotated and nudged flat: cutouts read 8 → 2 → 6 → 5.'
        : 'The punched card matches the number grid — rotate and nudge it flat.' },
    { lock: 'LOCK 4 · EXIT KEYPAD', known: G.keypadOk,
      text: G.keypadOk ? 'Code accepted. The seal now wants one last sign-off, live.'
        : 'Four digits, in cutout-arrow order, open the exit.' },
    { lock: 'LOCK 5 · FINAL TRANSMISSION', known: G.transmitted,
      text: G.transmitted ? 'Moon → Star → Sun → Moon → Wave. The listeners answered. Door open.'
        : 'The programme card on the clue board keeps the sign-off order.' },
  ];
}

export function items() {
  const list = [];
  if (G.knobTaken && !G.knobInstalled) list.push({ id: 'knob', label: 'Brass Knob' });
  if (G.cardTaken) list.push({ id: 'card', label: 'Decoder Card' });
  for (const id of ['vinyl', 'log', 'fuse']) {
    if (G.keepsakes[id]) list.push({ id, label: KEEPSAKES[id].label });
  }
  return list;
}

// How close the dial is to the Night Service: 0 lost in static, 1 locked on.
export function signal() {
  if (!G.knobInstalled) return 0;
  return Math.max(0, 1 - Math.abs(G.freq - TARGET_FREQ) / 6);
}

export function useHint() {
  const s = stage();
  const lines = HINTS[s];
  const idx = Math.min(G.hintIdx[s], lines.length - 1);
  if (G.hintIdx[s] < lines.length) {
    G.hintIdx[s] += 1;
    G.hintsUsed += 1; // only fresh hints cost score; repeats are free
  }
  say(`Hint: ${lines[idx]}`);
  emit('select');
}

export function hintUrgent() {
  return G.screen === 'play' && !G.finished && G.t - G.lastProgressAt > 40;
}

export function score() {
  return Math.max(100, 1200 - Math.floor(G.elapsed) * 2 - G.hintsUsed * 80
    - G.wrongAttempts * 25 + keepsakesFound() * 150 + (G.transmitted ? 200 : 0));
}

// Three endings by how complete the escape was: bare escape, keepsake
// collector, or the full Night Service restoration.
export function endingTitle() {
  if (keepsakesFound() === 3 && G.hintsUsed === 0) return 'The Full Restoration';
  if (keepsakesFound() >= 2) return 'Keeper of the Last Broadcast';
  return 'Out Over the Clouds';
}

export function rank() {
  const s = score();
  if (s >= 1200) return 'Chief Engineer of the Night Service';
  if (s >= 900) return 'Senior Signal Keeper';
  if (s >= 550) return 'Night Operator';
  return 'Static Survivor';
}

export function fmtTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function progress() {
  G.lastProgressAt = G.t;
}

// ---- the five locks -------------------------------------------------------

export function tryCabinetCode() {
  if (G.wheels.join('') === CABINET_CODE) {
    G.cabinetOpen = true;
    G.panel = null;
    progress();
    emit('unlock');
    say('The cabinet clicks open. Among the records: a brass tuning knob.', 'good');
  } else {
    G.wrongAttempts += 1;
    G.shakeUntil = G.t + 0.45;
    emit('buzz');
    say('The wheels grind and refuse. Wrong combination.', 'bad');
  }
}

export function takeKnob() {
  G.knobTaken = true;
  G.selected = 'knob';
  progress();
  emit('select');
  say('Taken: brass tuning knob. It is already selected — click the console dial.', 'good');
}

export function installKnob() {
  G.knobInstalled = true;
  G.selected = null;
  progress();
  emit('unlock');
  say('The knob seats onto the spindle with a brass clunk. Now tune the dial.', 'good');
}

export function setFreq(f) {
  const next = Math.round(Math.min(FREQ_MAX, Math.max(FREQ_MIN, f)) * 10) / 10;
  if (next === G.freq) return;
  G.freq = next;
  emit('tick');
  if (!G.tuned && G.knobInstalled && next === TARGET_FREQ) {
    G.tuned = true;
    G.cardTaken = true;
    G.selected = 'card';
    progress();
    emit('static');
    emit('chime');
    say('96.4 MHz — the Night Service sings. The console releases a punched decoder card.', 'good');
  }
}

// Lock 3: the decoder card starts rotated a quarter-turn and shifted a cell
// off the grid. Rotate (⟳) and nudge (arrows) it until the corner notch meets
// the frame mark — only then do the cutouts sit over their digits.
export function cardAligned() {
  return G.cardRot % 4 === 0 && G.cardDx === 0 && G.cardDy === 0;
}

export function moveCard(action) {
  if (G.cardUsed) return;
  if (action === 'rot') G.cardRot = (G.cardRot + 1) % 4;
  else if (action === 'left') G.cardDx = Math.max(-2, G.cardDx - 1);
  else if (action === 'right') G.cardDx = Math.min(2, G.cardDx + 1);
  else if (action === 'up') G.cardDy = Math.max(-2, G.cardDy - 1);
  else if (action === 'down') G.cardDy = Math.min(2, G.cardDy + 1);
  else return;
  emit('tick');
  if (cardAligned()) {
    G.cardUsed = true;
    G.selected = null;
    progress();
    emit('chime');
    say('The card settles flat. Four cutouts, four digits — in numbered-arrow order.', 'good');
  } else {
    const off = Math.abs(G.cardDx) + Math.abs(G.cardDy);
    say(G.cardRot % 4 !== 0
      ? 'The card is turned sideways — its corner notch misses the frame mark.'
      : off === 1
        ? 'So close: one cell off. Nudge the card flat onto the grid.'
        : 'The cutouts hover over the wrong numbers. Rotate and nudge the card.');
  }
}

export function pressDigit(d) {
  if (G.keypadOk) return;
  if (G.keyEntry.length >= 4) G.keyEntry = '';
  G.keyState = 'idle';
  G.keyEntry += d;
  emit('click');
  if (G.keyEntry.length < 4) return;
  if (G.keyEntry === DOOR_CODE) {
    G.keyState = 'ok';
    G.keypadOk = true;
    G.panel = 'transmit'; // the seal hands you straight to the transmitter
    progress();
    emit('unlock');
    emit('chime');
    say('Code accepted — but the seal holds. One last sign-off, live, and it lets go.', 'good');
  } else {
    G.keyState = 'bad';
    G.wrongAttempts += 1;
    G.shakeUntil = G.t + 0.45;
    emit('buzz');
    say('The keypad flashes red and rejects the code.', 'bad');
  }
}

// Lock 5: the final transmission. The door seal is a broadcast interlock —
// it only releases for a station that signs off properly, live, in the
// programme-card order pinned on the clue board. A wrong motif key drops
// the carrier and the sequence starts over.
export const TRANSMIT_SEQ = ['moon', 'star', 'sun', 'moon', 'wave'];
export const TRANSMIT_REPLIES = [
  '…copy that, Night Service. We hear you.',
  '…the harbour lights just came back on.',
  '…playing it loud on the night ferry.',
  '…one more song, for whoever is listening.',
  'SIGNAL RESTORED — every receiver on the coast answers at once.',
];

export function pressMotif(motif) {
  if (!G.keypadOk || G.transmitted) return;
  if (motif !== TRANSMIT_SEQ[G.transmitStep]) {
    G.transmitStep = 0;
    G.wrongAttempts += 1;
    G.shakeUntil = G.t + 0.45;
    emit('buzz');
    say('Wrong key — the carrier drops. The sign-off starts over.', 'bad');
    return;
  }
  G.transmitStep += 1;
  progress();
  if (G.transmitStep >= TRANSMIT_SEQ.length) {
    G.transmitted = true;
    G.doorOpen = true;
    G.finished = true;
    G.winAt = G.t + 2.4;
    G.panel = null;
    emit('door');
    emit('chime');
    say('FINAL TRANSMISSION SENT — the seal releases and the door opens over the clouds!', 'good');
  } else {
    emit('chime');
    say(TRANSMIT_REPLIES[G.transmitStep - 1], 'good');
  }
}

export function backspaceKey() {
  if (G.keypadOk) return;
  G.keyEntry = G.keyEntry.slice(0, -1);
  G.keyState = 'idle';
  emit('click');
}

export function clearKey() {
  if (G.keypadOk) return;
  G.keyEntry = '';
  G.keyState = 'idle';
  emit('click');
}
