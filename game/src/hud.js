// hud.js — the frame around the room: top HUD (title, objective, timer, locks,
// hint/restart/mute), the contextual message bar, the inventory strip, and the
// start / win screens. Publishes button and slot rects for input.js.

import {
  G, LAYOUT, objective, locksSolved, items, fmtTime, score, rank, hintUrgent,
  keepsakesFound, endingTitle,
} from './state.js';
import { PAL, rr, txt, drawKnob, SANS, MONO } from './room.js';

export function hudButtons() {
  return [
    { id: 'hint', x: 974, y: 12, w: 92, h: 40 },
    { id: 'restart', x: 1076, y: 12, w: 118, h: 40 },
    { id: 'mute', x: 1204, y: 12, w: 52, h: 40 },
  ];
}

function hudButton(ctx, b, label, urgent = false) {
  const hover = G.hover === b.id;
  rr(ctx, b.x, b.y, b.w, b.h, 9);
  ctx.fillStyle = urgent ? '#5c3d10' : '#0d303e';
  ctx.fill();
  ctx.strokeStyle = urgent || hover ? PAL.amberHot : PAL.brassDark;
  ctx.lineWidth = urgent || hover ? 3 : 2;
  ctx.stroke();
  txt(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, urgent ? PAL.amberHot : PAL.ivory, 'center', SANS);
}

export function drawHud(ctx, t) {
  const bar = ctx.createLinearGradient(0, 0, 0, 64);
  bar.addColorStop(0, '#0d303e');
  bar.addColorStop(1, '#061e29');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = PAL.brass;
  ctx.fillRect(0, 62, 1280, 2);
  txt(ctx, 'THE LAST BROADCAST', 24, 24, 26, PAL.amberHot, 'left');
  txt(ctx, objective(), 24, 50, 17, PAL.ivory, 'left', SANS, 'normal');
  // timer
  txt(ctx, 'TIME', 806, 18, 12, PAL.ivoryDim, 'center', SANS);
  txt(ctx, fmtTime(G.elapsed), 806, 42, 26, PAL.ivory, 'center', MONO);
  // locks with five pips
  txt(ctx, `LOCKS ${locksSolved()}/5`, 902, 18, 12, PAL.ivoryDim, 'center', SANS);
  for (let i = 0; i < 5; i++) {
    const cx = 858 + i * 24;
    ctx.beginPath();
    ctx.arc(cx, 42, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < locksSolved() ? PAL.green : '#12303e';
    ctx.fill();
    ctx.strokeStyle = i < locksSolved() ? PAL.green : PAL.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(ctx, i < locksSolved() ? '✓' : '·', cx, 43, 14, i < locksSolved() ? PAL.ink : PAL.ivoryDim, 'center', SANS);
  }
  const urgent = hintUrgent() && Math.sin(t * 5) > -0.2;
  for (const b of hudButtons()) {
    if (b.id === 'hint') hudButton(ctx, b, 'HINT', urgent);
    else if (b.id === 'restart') hudButton(ctx, b, 'RESTART');
    else hudButton(ctx, b, G.muted ? '✕♪' : '♪');
  }
}

export function drawMessageBar(ctx) {
  const m = LAYOUT.messageBar;
  ctx.fillStyle = '#04161f';
  ctx.fillRect(m.x, m.y, m.w, m.h);
  ctx.fillStyle = 'rgba(201,151,63,0.5)';
  ctx.fillRect(m.x, m.y, m.w, 1.5);
  const color = G.messageTone === 'good' ? PAL.green
    : G.messageTone === 'bad' ? '#ff9a8a' : PAL.ivory;
  txt(ctx, G.message, 640, m.y + m.h / 2 + 1, 19, color, 'center', SANS, 'normal');
}

export function slotRects() {
  const list = items();
  return [0, 1, 2, 3].map((i) => ({
    id: list[i] ? `item:${list[i].id}` : `slot${i}`,
    item: list[i] || null,
    x: 168 + i * 104,
    y: 642,
    w: 92,
    h: 68,
  }));
}

function drawItemIcon(ctx, id, cx, cy) {
  if (id === 'knob') {
    drawKnob(ctx, cx, cy, 21);
  } else if (id === 'vinyl') {
    // black record with an amber sunset label and groove rings
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#14100c';
    ctx.fill();
    ctx.strokeStyle = PAL.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242,231,207,0.35)';
    ctx.lineWidth = 1;
    for (const r of [16, 12.5]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#e07a4a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = PAL.ivory;
    ctx.fill();
  } else if (id === 'log') {
    // bound station logbook with a brass clasp
    rr(ctx, cx - 16, cy - 20, 32, 40, 4);
    ctx.fillStyle = '#5c3d22';
    ctx.fill();
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PAL.ivory;
    ctx.fillRect(cx + 10, cy - 17, 4, 34);
    txt(ctx, 'LOG', cx - 2, cy - 6, 11, PAL.amberHot, 'center', SANS);
    txt(ctx, '19:43', cx - 2, cy + 8, 9, PAL.ivoryDim, 'center', MONO);
    ctx.fillStyle = PAL.brass;
    ctx.fillRect(cx + 8, cy - 4, 9, 8);
  } else if (id === 'fuse') {
    // glass copper fuse with end caps and a glowing filament
    rr(ctx, cx - 24, cy - 9, 48, 18, 8);
    ctx.fillStyle = 'rgba(126,180,200,0.4)';
    ctx.fill();
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = PAL.amberHot;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy);
    ctx.lineTo(cx - 6, cy - 4);
    ctx.lineTo(cx + 2, cy + 4);
    ctx.lineTo(cx + 16, cy);
    ctx.stroke();
    ctx.fillStyle = PAL.brass;
    ctx.fillRect(cx - 27, cy - 10, 7, 20);
    ctx.fillRect(cx + 20, cy - 10, 7, 20);
  } else {
    // punched decoder card
    rr(ctx, cx - 26, cy - 19, 52, 38, 5);
    ctx.fillStyle = PAL.ivory;
    ctx.fill();
    ctx.strokeStyle = PAL.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#3a2408';
    for (const [dx, dy] of [[-14, -8], [12, -8], [-14, 8], [12, 8]]) {
      rr(ctx, cx + dx - 6, cy + dy - 5, 12, 10, 3);
      ctx.fill();
    }
    ctx.fillStyle = '#c46a1e';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawInventory(ctx) {
  const inv = LAYOUT.inventory;
  const grad = ctx.createLinearGradient(0, inv.y, 0, inv.y + inv.h);
  grad.addColorStop(0, '#0a2836');
  grad.addColorStop(1, '#051a24');
  ctx.fillStyle = grad;
  ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
  ctx.fillStyle = PAL.brass;
  ctx.fillRect(0, inv.y, 1280, 2);
  txt(ctx, 'INVENTORY', 24, inv.y + 30, 16, PAL.amberHot, 'left', SANS);
  txt(ctx, G.selected ? 'item selected' : 'click to select',
    24, inv.y + 56, 13, PAL.ivoryDim, 'left', SANS, 'normal');
  for (const slot of slotRects()) {
    const selected = slot.item && G.selected === slot.item.id;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fillStyle = selected ? '#3d2c10' : '#0d303e';
    ctx.fill();
    ctx.strokeStyle = selected ? PAL.amberHot : G.hover === slot.id && slot.item ? PAL.amber : PAL.brassDark;
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.stroke();
    if (slot.item) {
      drawItemIcon(ctx, slot.item.id, slot.x + slot.w / 2, slot.y + 26);
      txt(ctx, slot.item.label, slot.x + slot.w / 2, slot.y + 56, 13,
        selected ? PAL.amberHot : PAL.ivory, 'center', SANS);
    } else {
      txt(ctx, '·', slot.x + slot.w / 2, slot.y + slot.h / 2, 22, 'rgba(203,189,156,0.35)', 'center', SANS);
    }
  }
  const found = keepsakesFound();
  txt(ctx, `KEEPSAKES ${'★'.repeat(found)}${'☆'.repeat(3 - found)} ${found}/3 · J clue journal`,
    1256, inv.y + 24, 16, found === 3 ? PAL.green : PAL.amberHot, 'right', SANS);
  txt(ctx, 'H hint · R restart · M mute · Esc close panel', 1256, inv.y + 48, 14, PAL.ivoryDim, 'right', SANS, 'normal');
  txt(ctx, G.hintsUsed > 0 ? `hints used: ${G.hintsUsed} (score penalty)` : 'no hints used yet',
    1256, inv.y + 68, 13, PAL.ivoryDim, 'right', SANS, 'normal');
}

// ---- start / win screens (room stays visible, dimmed, behind them) ----------

export function startButton() {
  return { id: 'start', x: 540, y: 492, w: 200, h: 54 };
}

export function winButton() {
  return { id: 'again', x: 540, y: 488, w: 200, h: 54 };
}

function screenShell(ctx, rect) {
  ctx.fillStyle = 'rgba(3,12,17,0.62)';
  ctx.fillRect(0, 64, 1280, 536);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 10;
  const body = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  body.addColorStop(0, '#12404f');
  body.addColorStop(1, '#071c27');
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 18);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 3;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 18);
  ctx.stroke();
}

function bigButton(ctx, b, label) {
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = G.hover === b.id ? '#7a5214' : '#5c3d10';
  ctx.fill();
  ctx.strokeStyle = PAL.amberHot;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 22, PAL.amberHot, 'center', SANS);
}

export function drawStart(ctx) {
  const rect = { x: 330, y: 118, w: 620, h: 452 };
  screenShell(ctx, rect);
  txt(ctx, 'THE LAST BROADCAST', 640, rect.y + 58, 44, PAL.amberHot, 'center');
  txt(ctx, 'a cloud-top radio station · one final transmission', 640, rect.y + 96, 18, PAL.ivoryDim, 'center', 'Georgia, serif', 'italic');
  txt(ctx, 'Sunset. The Night Service signed off mid-song, the studio door', 640, rect.y + 142, 19, PAL.ivory, 'center', SANS, 'normal');
  txt(ctx, 'sealed itself, and the signal died. Restore the broadcast —', 640, rect.y + 170, 19, PAL.ivory, 'center', SANS, 'normal');
  txt(ctx, 'the door only opens for a station that is back on air.', 640, rect.y + 198, 19, PAL.ivory, 'center', SANS, 'normal');
  const lines = [
    '•  Click the room to investigate. Clues hide in plain sight.',
    '•  Five locks: combination, dial, decoder card, door code, sign-off.',
    '•  Select an inventory item, then click where it belongs.',
    '•  Find 3 keepsakes ★ · J opens the clue journal · H hint.',
  ];
  lines.forEach((line, i) => {
    txt(ctx, line, rect.x + 78, rect.y + 252 + i * 34, 18, PAL.ivory, 'left', SANS, 'normal');
  });
  bigButton(ctx, startButton(), '▶  START');
  txt(ctx, 'or press Enter', 640, rect.y + 440, 14, PAL.ivoryDim, 'center', SANS, 'normal');
}

export function drawWin(ctx) {
  const rect = { x: 380, y: 132, w: 520, h: 424 };
  screenShell(ctx, rect);
  txt(ctx, 'SIGNAL RESTORED', 640, rect.y + 56, 42, PAL.green, 'center');
  txt(ctx, 'The Night Service is back on air — and so are you,', 640, rect.y + 98, 18, PAL.ivory, 'center', SANS, 'normal');
  txt(ctx, 'stepping out over a sea of clouds at sunset.', 640, rect.y + 124, 18, PAL.ivory, 'center', SANS, 'normal');
  const rows = [
    ['Escape time', fmtTime(G.elapsed)],
    ['Final transmission', 'sent ✓ +200'],
    ['Keepsakes found', `${keepsakesFound()} / 3 ★`],
    ['Hints used', String(G.hintsUsed)],
    ['Score', String(score())],
  ];
  rows.forEach(([label, value], i) => {
    const y = rect.y + 156 + i * 30;
    txt(ctx, label, rect.x + 110, y, 19, PAL.ivoryDim, 'left', SANS, 'normal');
    txt(ctx, value, rect.x + rect.w - 110, y, 22, PAL.amberHot, 'right', MONO);
  });
  txt(ctx, `Ending: ${endingTitle()}`, 640, rect.y + 314, 21, PAL.amberHot, 'center');
  txt(ctx, `Rank: ${rank()}`, 640, rect.y + 340, 18, PAL.ivory, 'center', SANS, 'normal');
  bigButton(ctx, winButton(), '↻  PLAY AGAIN');
}
