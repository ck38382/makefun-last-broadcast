// panels.js — the zoom panels of The Last Broadcast: cabinet combination
// wheels, the big tuning dial, the decoder-card alignment, the door keypad,
// the final-transmission sign-off keys, and the clue journal that records
// every deduction lock by lock. Each panel floats over the room (the room
// stays visible around it) and publishes its button rects so input.js clicks
// exactly what is drawn here.

import {
  G, signal, TARGET_FREQ, journalEntries, keepsakesFound, GRID, CUTOUTS, cardAligned,
  TRANSMIT_SEQ, TRANSMIT_REPLIES,
} from './state.js';
import { PAL, rr, txt, icon, drawWave, drawKnob, freqAngle, SANS, MONO } from './room.js';

export const PANEL_RECTS = {
  cabinet: { x: 330, y: 138, w: 620, h: 428 },
  dial: { x: 330, y: 138, w: 620, h: 428 },
  decoder: { x: 300, y: 104, w: 680, h: 476 },
  keypad: { x: 896, y: 338, w: 356, h: 260 },
  transmit: { x: 300, y: 104, w: 680, h: 476 },
  journal: { x: 300, y: 104, w: 680, h: 476 },
};

export const DIAL_PANEL = { cx: 640, cy: 356, r: 108 };

function panelShell(ctx, rect, title, dim = 0.4) {
  // a light dim only: the room (and its clues) stays readable around the panel
  ctx.fillStyle = `rgba(3,12,17,${dim})`;
  ctx.fillRect(0, 64, 1280, 536);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 8;
  const body = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  body.addColorStop(0, '#12404f');
  body.addColorStop(1, '#081f2a');
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 3;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.stroke();
  txt(ctx, title, rect.x + rect.w / 2, rect.y + 34, 27, PAL.amberHot, 'center', SANS);
  // close button
  const c = closeRect(rect);
  rr(ctx, c.x, c.y, c.w, c.h, 8);
  ctx.fillStyle = '#3d1410';
  ctx.fill();
  ctx.strokeStyle = PAL.red;
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(ctx, '✕', c.x + c.w / 2, c.y + c.h / 2 + 1, 20, '#ffb0a6', 'center', SANS);
}

function closeRect(rect) {
  return { x: rect.x + rect.w - 52, y: rect.y + 14, w: 38, h: 38 };
}

function button(ctx, b, label, { fill = '#174b5c', color = PAL.ivory, size = 20, font = SANS } = {}) {
  rr(ctx, b.x, b.y, b.w, b.h, 9);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = G.hover === b.id ? PAL.amberHot : PAL.brassDark;
  ctx.lineWidth = G.hover === b.id ? 3 : 2;
  ctx.stroke();
  txt(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, color, 'center', font);
}

// ---- cabinet combination ---------------------------------------------------

function cabinetButtons(rect) {
  const list = [{ id: 'close', ...closeRect(rect) }];
  for (let i = 0; i < 3; i++) {
    const wx = rect.x + rect.w / 2 + (i - 1) * 150;
    list.push({ id: `wheel+${i}`, x: wx - 46, y: rect.y + 168, w: 92, h: 44 });
    list.push({ id: `wheel-${i}`, x: wx - 46, y: rect.y + 336, w: 92, h: 44 });
    list.push({ id: `wheel${i}`, x: wx - 52, y: rect.y + 220, w: 104, h: 108 });
  }
  list.push({ id: 'openCabinet', x: rect.x + rect.w / 2 - 110, y: rect.y + rect.h - 58, w: 220, h: 44 });
  return list;
}

function drawCabinetPanel(ctx, rect) {
  panelShell(ctx, rect, 'RECORD CABINET');
  txt(ctx, 'Three wheels. The engraving remembers the order:', rect.x + rect.w / 2, rect.y + 74, 18, PAL.ivoryDim, 'center', SANS, 'normal');
  const order = [['moon', 'MOON'], ['sun', 'SUN'], ['star', 'STAR']];
  order.forEach(([motif, label], i) => {
    const ix = rect.x + rect.w / 2 + (i - 1) * 150;
    icon(ctx, motif, ix, rect.y + 116, 20, PAL.amberHot);
    txt(ctx, label, ix, rect.y + 148, 15, PAL.ivoryDim, 'center', SANS);
    if (i < 2) txt(ctx, '→', ix + 75, rect.y + 116, 26, PAL.amber, 'center', SANS);
  });
  const btns = cabinetButtons(rect);
  for (const b of btns) {
    if (b.id.startsWith('wheel+')) button(ctx, b, '▲', { size: 22 });
    else if (b.id.startsWith('wheel-')) button(ctx, b, '▼', { size: 22 });
    else if (b.id === 'openCabinet') {
      button(ctx, b, 'OPEN', { fill: '#5c3d10', color: PAL.amberHot, size: 23 });
    }
  }
  G.wheels.forEach((d, i) => {
    const wx = rect.x + rect.w / 2 + (i - 1) * 150;
    rr(ctx, wx - 52, rect.y + 220, 104, 108, 12);
    ctx.fillStyle = PAL.ivory;
    ctx.fill();
    ctx.strokeStyle = G.hover === `wheel${i}` ? PAL.amberHot : PAL.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    // neighbouring digits ghosted above and below, like a real wheel
    txt(ctx, String((d + 9) % 10), wx, rect.y + 242, 26, 'rgba(10,26,32,0.3)', 'center', MONO);
    txt(ctx, String(d), wx, rect.y + 275, 64, PAL.ink, 'center', MONO);
    txt(ctx, String((d + 1) % 10), wx, rect.y + 310, 26, 'rgba(10,26,32,0.3)', 'center', MONO);
  });
}

// ---- tuning dial -------------------------------------------------------------

function dialButtons(rect) {
  return [
    { id: 'close', ...closeRect(rect) },
    { id: 'freq-1', x: rect.x + 36, y: rect.y + rect.h - 64, w: 84, h: 46 },
    { id: 'freq-0.1', x: rect.x + 132, y: rect.y + rect.h - 64, w: 84, h: 46 },
    { id: 'freq+0.1', x: rect.x + rect.w - 216, y: rect.y + rect.h - 64, w: 84, h: 46 },
    { id: 'freq+1', x: rect.x + rect.w - 120, y: rect.y + rect.h - 64, w: 84, h: 46 },
  ];
}

function drawDialPanel(ctx, rect, t) {
  panelShell(ctx, rect, 'TUNING DIAL');
  const { cx, cy, r } = DIAL_PANEL;
  // dial face
  ctx.beginPath();
  ctx.arc(cx, cy, r + 26, 0, Math.PI * 2);
  ctx.fillStyle = '#08222e';
  ctx.fill();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  for (let f = 88; f <= 108; f += 1) {
    const a = freqAngle(f);
    const major = f % 4 === 0;
    const hot = Math.abs(f - TARGET_FREQ) < 0.6;
    ctx.strokeStyle = hot ? PAL.amber : major ? PAL.ivory : 'rgba(203,189,156,0.55)';
    ctx.lineWidth = hot ? 4 : major ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - (major ? 16 : 8)), cy + Math.sin(a) * (r - (major ? 16 : 8)));
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
    if (major) {
      txt(ctx, String(f), cx + Math.cos(a) * (r - 36), cy + Math.sin(a) * (r - 36), 19,
        hot ? PAL.amberHot : PAL.ivoryDim, 'center', MONO);
    }
  }
  txt(ctx, 'MHz', cx, cy + r - 34, 16, PAL.ivoryDim, 'center', SANS);
  // needle + knob
  const a = freqAngle(G.freq);
  ctx.strokeStyle = PAL.red;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22));
  ctx.stroke();
  drawKnob(ctx, cx, cy, 44);
  // big readout, top-left of the panel, clear of the dial face
  rr(ctx, rect.x + 24, rect.y + 72, 158, 56, 10);
  ctx.fillStyle = '#04141c';
  ctx.fill();
  ctx.strokeStyle = G.tuned ? PAL.green : PAL.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, `${G.freq.toFixed(1)}`, rect.x + 88, rect.y + 101, 40,
    G.tuned ? PAL.green : PAL.amberHot, 'center', MONO);
  txt(ctx, 'MHz', rect.x + 156, rect.y + 108, 16, PAL.ivoryDim, 'center', SANS);
  // signal meter, top-right, also clear of the dial face
  const mx = rect.x + rect.w - 188;
  txt(ctx, 'SIGNAL', mx + 82, rect.y + 84, 14, PAL.ivoryDim, 'center', SANS);
  rr(ctx, mx, rect.y + 98, 164, 22, 7);
  ctx.fillStyle = '#04141c';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  const sig = signal();
  if (sig > 0.02) {
    rr(ctx, mx + 3, rect.y + 101, 158 * sig, 16, 5);
    ctx.fillStyle = G.tuned ? PAL.green : PAL.amber;
    ctx.fill();
  }
  txt(ctx, G.tuned ? 'LOCKED — NIGHT SERVICE' : sig > 0.6 ? 'almost there…' : 'static…',
    mx + 164, rect.y + 140, 15, G.tuned ? PAL.green : PAL.ivoryDim, 'right', SANS);
  // waveform strip along the bottom, between the step buttons
  drawWave(ctx, rect.x + 232, rect.y + rect.h - 72, rect.w - 464, 58, t);
  for (const b of dialButtons(rect)) {
    if (b.id === 'close') continue;
    button(ctx, b, b.id.replace('freq', ''), { size: 21, font: MONO });
  }
  txt(ctx, 'drag the dial · ← → fine-tune · Esc closes', cx, rect.y + 66, 15, PAL.ivoryDim, 'center', SANS, 'normal');
}

// ---- door keypad ---------------------------------------------------------------

function keypadButtons(rect) {
  const list = [{ id: 'close', ...closeRect(rect) }];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  labels.forEach((label, i) => {
    list.push({
      id: `key${label}`,
      x: rect.x + 28 + (i % 3) * 104,
      y: rect.y + 92 + Math.floor(i / 3) * 42,
      w: 92,
      h: 36,
    });
  });
  return list;
}

function drawKeypadPanel(ctx, rect) {
  // anchored over the door, so barely dim: the open doorway stays luminous
  panelShell(ctx, rect, 'EXIT KEYPAD', 0.18);
  // display
  const disp = { x: rect.x + 28, y: rect.y + 56, w: rect.w - 116, h: 30 };
  rr(ctx, disp.x, disp.y, disp.w, disp.h, 7);
  ctx.fillStyle = G.keyState === 'ok' ? '#123d1e' : G.keyState === 'bad' ? '#4a1410' : '#04141c';
  ctx.fill();
  ctx.strokeStyle = G.keyState === 'ok' ? PAL.green : G.keyState === 'bad' ? PAL.red : PAL.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const shown = G.keyEntry.padEnd(4, '·').split('').join(' ');
  txt(ctx, shown, disp.x + disp.w / 2, disp.y + disp.h / 2 + 1, 26,
    G.keyState === 'ok' ? PAL.green : G.keyState === 'bad' ? PAL.red : PAL.amberHot, 'center', MONO);
  if (G.cardUsed && !G.keypadOk) {
    txt(ctx, 'cutouts: 8 → 2 → 6 → 5', rect.x + rect.w - 28, rect.y + 71, 15, PAL.ivoryDim, 'right', SANS, 'normal');
  }
  for (const b of keypadButtons(rect)) {
    if (b.id === 'close') continue;
    const label = b.id.slice(3);
    button(ctx, b, label, {
      size: 21,
      font: MONO,
      fill: label === 'C' || label === '⌫' ? '#3d2c10' : '#174b5c',
    });
  }
}

// ---- decoder card alignment (lock 3) ------------------------------------------
// The punched card floats over a big copy of the signal grid, rotated and
// shifted off true. Rotate and nudge it until the corner notch meets the
// frame mark; the cutouts then reveal the door code in arrow order.

const DEC_CELL = 62;
const DEC_GRID = { x: 424, y: 214 }; // top-left of the 4x4 grid in the panel

function decoderButtons(rect) {
  const bx = rect.x + rect.w - 196;
  const by = rect.y + 176;
  return [
    { id: 'close', ...closeRect(rect) },
    { id: 'cardRot', x: bx, y: by, w: 156, h: 48 },
    { id: 'cardUp', x: bx + 52, y: by + 68, w: 52, h: 44 },
    { id: 'cardLeft', x: bx, y: by + 116, w: 52, h: 44 },
    { id: 'cardRight', x: bx + 104, y: by + 116, w: 52, h: 44 },
    { id: 'cardDown', x: bx + 52, y: by + 164, w: 52, h: 44 },
  ];
}

function drawDecoderPanel(ctx, rect) {
  panelShell(ctx, rect, 'DECODER CARD — SIGNAL GRID', 0.34);
  txt(ctx, G.cardUsed
    ? 'flat and true — read the digits in numbered-arrow order'
    : 'rotate and nudge the card until its notch meets the frame mark',
  rect.x + rect.w / 2, rect.y + 66, 16, PAL.ivoryDim, 'center', SANS, 'normal');
  const gx = DEC_GRID.x;
  const gy = DEC_GRID.y;
  const gs = DEC_CELL * 4;
  // grid frame with its alignment mark at the top-left corner
  rr(ctx, gx - 14, gy - 14, gs + 28, gs + 28, 10);
  ctx.fillStyle = '#0d303e';
  ctx.fill();
  ctx.strokeStyle = G.cardUsed ? PAL.green : PAL.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gx - 14, gy - 14);
  ctx.lineTo(gx + 16, gy - 14);
  ctx.lineTo(gx - 14, gy + 16);
  ctx.closePath();
  ctx.fillStyle = PAL.amberHot;
  ctx.fill();
  txt(ctx, 'SIGNAL GRID', gx + gs / 2, gy - 30, 14, PAL.amberHot, 'center', SANS);
  // the numbers themselves
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cx = gx + c * DEC_CELL;
      const cy = gy + r * DEC_CELL;
      rr(ctx, cx + 3, cy + 3, DEC_CELL - 6, DEC_CELL - 6, 8);
      ctx.fillStyle = '#123a4a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(138,100,37,0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      txt(ctx, String(GRID[r][c]), cx + DEC_CELL / 2, cy + DEC_CELL / 2 + 1, 34,
        PAL.ivoryDim, 'center', MONO);
    }
  }
  // the punched card, in its current rotated/shifted pose, with real holes
  const ccx = gx + gs / 2 + G.cardDx * DEC_CELL;
  const ccy = gy + gs / 2 + G.cardDy * DEC_CELL;
  ctx.save();
  ctx.translate(ccx, ccy);
  ctx.rotate(G.cardRot * Math.PI / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  const half = gs / 2 + 10;
  ctx.beginPath();
  ctx.rect(-half, -half, half * 2, half * 2);
  for (const { c, r } of CUTOUTS) {
    const hx = -gs / 2 + c * DEC_CELL + 7;
    const hy = -gs / 2 + r * DEC_CELL + 7;
    ctx.rect(hx, hy, DEC_CELL - 14, DEC_CELL - 14);
  }
  ctx.fillStyle = 'rgba(242,231,207,0.96)';
  ctx.fill('evenodd');
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(-half, -half, half * 2, half * 2);
  // corner notch that must meet the frame mark
  ctx.beginPath();
  ctx.moveTo(-half, -half);
  ctx.lineTo(-half + 30, -half);
  ctx.lineTo(-half, -half + 30);
  ctx.closePath();
  ctx.fillStyle = '#c46a1e';
  ctx.fill();
  // numbered arrows beside each cutout, in reading order
  CUTOUTS.forEach(({ c, r }, i) => {
    const hx = -gs / 2 + c * DEC_CELL + DEC_CELL / 2;
    const hy = -gs / 2 + r * DEC_CELL + 2;
    ctx.beginPath();
    ctx.arc(hx + 22, hy, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#c46a1e';
    ctx.fill();
    ctx.strokeStyle = PAL.ivory;
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(ctx, String(i + 1), hx + 22, hy + 1, 15, PAL.ivory, 'center', SANS);
    txt(ctx, '→', hx + 6, hy + 1, 15, '#c46a1e', 'center', SANS);
  });
  // printed card furniture: inner rule, punched-dot lattice, station seal —
  // a real punched card is dense with print, not a blank slab
  ctx.strokeStyle = 'rgba(138,100,37,0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-half + 8, -half + 8, half * 2 - 16, half * 2 - 16);
  ctx.fillStyle = 'rgba(138,100,37,0.4)';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (CUTOUTS.some((k) => k.c === c && k.r === r)) continue;
      const px = -gs / 2 + c * DEC_CELL + DEC_CELL / 2;
      const py = -gs / 2 + r * DEC_CELL + DEC_CELL / 2;
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px - 14, py + 14, 2, 0, Math.PI * 2);
      ctx.arc(px + 14, py - 14, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.arc(half - 36, half - 36, 22, 0, Math.PI * 2);
  ctx.strokeStyle = '#c46a1e';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, '96.4', half - 36, half - 41, 13, '#c46a1e', 'center', MONO);
  txt(ctx, 'NIGHT SVC', half - 36, half - 26, 8.5, '#c46a1e', 'center', SANS);
  txt(ctx, 'NIGHT SERVICE · DECODER', -half + 14, half - 14, 13, PAL.brassDark, 'left', SANS);
  ctx.restore();
  // revealed digits, lit through the cutouts once aligned
  if (G.cardUsed || cardAligned()) {
    CUTOUTS.forEach(({ c, r }, i) => {
      const cx = gx + c * DEC_CELL + DEC_CELL / 2;
      const cy = gy + r * DEC_CELL + DEC_CELL / 2;
      ctx.save();
      ctx.shadowColor = 'rgba(126,231,135,0.9)';
      ctx.shadowBlur = 14;
      txt(ctx, String(GRID[r][c]), cx, cy + 1, 38, PAL.green, 'center', MONO);
      ctx.restore();
      if (i < 3) {
        const n = CUTOUTS[i + 1];
        ctx.strokeStyle = 'rgba(126,231,135,0.65)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(gx + n.c * DEC_CELL + DEC_CELL / 2, gy + n.r * DEC_CELL + DEC_CELL / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }
  // controls
  const labels = {
    cardRot: '⟳ ROTATE', cardUp: '▲', cardLeft: '◀', cardRight: '▶', cardDown: '▼',
  };
  for (const b of decoderButtons(rect)) {
    if (b.id === 'close') continue;
    button(ctx, b, labels[b.id], {
      size: b.id === 'cardRot' ? 19 : 22,
      fill: G.cardUsed ? '#123d1e' : '#174b5c',
      color: G.cardUsed ? PAL.green : PAL.ivory,
    });
  }
  txt(ctx, G.cardUsed ? 'LOCK 3 OPEN ✓' : 'Q rotate · arrows nudge',
    rect.x + rect.w - 118, rect.y + 420, 15,
    G.cardUsed ? PAL.green : PAL.ivoryDim, 'center', SANS);
  txt(ctx, 'Esc steps back to the room', rect.x + rect.w / 2, rect.y + rect.h - 18,
    14, PAL.ivoryDim, 'center', SANS, 'normal');
}

// ---- final transmission (lock 5) ---------------------------------------------
// The broadcast interlock: five motif keys, sent live in the programme-card
// order. Each correct key lights its slot on the sign-off strip and a
// listener answers; a wrong key drops the carrier back to the start.

const MOTIF_KEYS = [
  ['moon', 'MOON', '1'],
  ['star', 'STAR', '2'],
  ['sun', 'SUN', '3'],
  ['wave', 'WAVE', '4'],
];

function transmitButtons(rect) {
  const list = [{ id: 'close', ...closeRect(rect) }];
  MOTIF_KEYS.forEach(([motif], i) => {
    list.push({
      id: `tx-${motif}`,
      x: rect.x + 56 + i * 148,
      y: rect.y + 264,
      w: 128,
      h: 112,
    });
  });
  return list;
}

function drawTransmitPanel(ctx, rect, t) {
  panelShell(ctx, rect, 'FINAL TRANSMISSION', 0.3);
  txt(ctx, 'the seal releases only for a proper sign-off — send it live, in programme-card order',
    rect.x + rect.w / 2, rect.y + 66, 16, PAL.ivoryDim, 'center', SANS, 'normal');
  // sign-off strip: the five slots, lit as they are sent
  TRANSMIT_SEQ.forEach((motif, i) => {
    const cx = rect.x + rect.w / 2 + (i - 2) * 92;
    const cy = rect.y + 128;
    const sent = i < G.transmitStep || G.transmitted;
    const next = i === G.transmitStep && !G.transmitted;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = sent ? '#123d1e' : '#04141c';
    ctx.fill();
    ctx.strokeStyle = sent ? PAL.green : next ? PAL.amberHot : PAL.brassDark;
    ctx.lineWidth = next ? 3.5 : 2.5;
    ctx.stroke();
    icon(ctx, motif, cx, cy, 19, sent ? PAL.green : next ? PAL.amberHot : PAL.ivoryDim);
    txt(ctx, String(i + 1), cx + 26, cy - 26, 14, PAL.ivoryDim, 'center', MONO);
    if (i < TRANSMIT_SEQ.length - 1) {
      txt(ctx, '→', cx + 46, cy, 22, PAL.amber, 'center', SANS);
    }
  });
  // live waveform + the last listener who answered
  drawWave(ctx, rect.x + 120, rect.y + 178, rect.w - 240, 52, t);
  const reply = G.transmitted
    ? TRANSMIT_REPLIES[TRANSMIT_REPLIES.length - 1]
    : G.transmitStep > 0
      ? TRANSMIT_REPLIES[G.transmitStep - 1]
      : 'the coast is listening…';
  txt(ctx, reply, rect.x + rect.w / 2, rect.y + 246, 16,
    G.transmitStep > 0 || G.transmitted ? PAL.green : PAL.ivoryDim, 'center', SANS, 'normal');
  // the four motif keys
  for (const b of transmitButtons(rect)) {
    if (b.id === 'close') continue;
    const [motif, label, digit] = MOTIF_KEYS.find(([m]) => `tx-${m}` === b.id);
    rr(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.fillStyle = G.hover === b.id ? '#1d5a6e' : '#174b5c';
    ctx.fill();
    ctx.strokeStyle = G.hover === b.id ? PAL.amberHot : PAL.brassDark;
    ctx.lineWidth = G.hover === b.id ? 3.5 : 2.5;
    ctx.stroke();
    icon(ctx, motif, b.x + b.w / 2, b.y + 44, 27, PAL.amberHot);
    txt(ctx, label, b.x + b.w / 2, b.y + 88, 19, PAL.ivory, 'center', SANS);
    txt(ctx, digit, b.x + b.w - 16, b.y + 18, 14, PAL.ivoryDim, 'center', MONO);
  }
  txt(ctx, G.transmitted ? 'LOCK 5 OPEN ✓ — the door is yours' : `sent ${G.transmitStep}/5 · a wrong key restarts the sign-off`,
    rect.x + rect.w / 2, rect.y + rect.h - 40, 16,
    G.transmitted ? PAL.green : PAL.ivoryDim, 'center', SANS);
  txt(ctx, 'click the motif keys, or press 1–4 · Esc steps back to the room',
    rect.x + rect.w / 2, rect.y + rect.h - 16, 14, PAL.ivoryDim, 'center', SANS, 'normal');
}

// ---- clue journal --------------------------------------------------------------

function journalButtons(rect) {
  return [{ id: 'close', ...closeRect(rect) }];
}

// The Station Log opened flat: one ruled page per lock, deductions checked
// off as they are earned, sealed entries still blank. J toggles it.
function drawJournalPanel(ctx, rect) {
  panelShell(ctx, rect, 'CLUE JOURNAL — STATION LOG', 0.3);
  txt(ctx, `five locks · every clue hidden in plain sight · keepsakes ${keepsakesFound()}/3 ★`,
    rect.x + rect.w / 2, rect.y + 62, 16, PAL.ivoryDim, 'center', SANS, 'normal');
  journalEntries().forEach((entry, i) => {
    const ey = rect.y + 80 + i * 52;
    rr(ctx, rect.x + 36, ey, rect.w - 72, 44, 8);
    ctx.fillStyle = entry.known ? 'rgba(255,233,184,0.13)' : 'rgba(4,20,28,0.55)';
    ctx.fill();
    ctx.strokeStyle = entry.known ? PAL.brass : 'rgba(138,100,37,0.45)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    txt(ctx, entry.known ? '✓' : '🔒', rect.x + 62, ey + 23, 20,
      entry.known ? PAL.green : PAL.ivoryDim, 'center', SANS);
    txt(ctx, entry.lock, rect.x + 92, ey + 14, 15,
      entry.known ? PAL.amberHot : PAL.ivoryDim, 'left', SANS);
    txt(ctx, entry.text, rect.x + 92, ey + 33, 15.5,
      entry.known ? PAL.ivory : 'rgba(203,189,156,0.75)', 'left', SANS, 'normal');
  });
  txt(ctx, 'J or Esc closes the journal', rect.x + rect.w / 2, rect.y + rect.h - 18,
    14, PAL.ivoryDim, 'center', SANS, 'normal');
}

// ---- dispatch ------------------------------------------------------------------

export function panelButtons() {
  if (!G.panel) return [];
  const rect = PANEL_RECTS[G.panel];
  if (G.panel === 'cabinet') return cabinetButtons(rect);
  if (G.panel === 'dial') return dialButtons(rect);
  if (G.panel === 'decoder') return decoderButtons(rect);
  if (G.panel === 'transmit') return transmitButtons(rect);
  if (G.panel === 'journal') return journalButtons(rect);
  return keypadButtons(rect);
}

export function drawPanel(ctx, t) {
  if (!G.panel) return;
  const rect = PANEL_RECTS[G.panel];
  ctx.save();
  if (G.t < G.shakeUntil) {
    ctx.translate(Math.sin(G.t * 90) * 6, 0); // wrong-code shake
  }
  if (G.panel === 'cabinet') drawCabinetPanel(ctx, rect);
  else if (G.panel === 'dial') drawDialPanel(ctx, rect, t);
  else if (G.panel === 'decoder') drawDecoderPanel(ctx, rect);
  else if (G.panel === 'transmit') drawTransmitPanel(ctx, rect, t);
  else if (G.panel === 'journal') drawJournalPanel(ctx, rect);
  else drawKeypadPanel(ctx, rect);
  ctx.restore();
}
