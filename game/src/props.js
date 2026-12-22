// props.js — the lived-in dressing of the Night Service studio: wall clock,
// tape archive, clue board, fuse box, microphone, headphones, string lights
// and pinned programme notes. Every prop is also a hotspot or a keepsake
// hiding place, so the room's density is playable, not just painted.

import { G } from './state.js';
import { PAL, rr, txt, icon, SANS, MONO } from './room.js';

// Where the clickable props sit. input.js hit-tests exactly these rects.
export const PROP_RECTS = {
  tapeArchive: { x: 848, y: 348, w: 112, h: 104 },
  clueBoard: { x: 848, y: 466, w: 112, h: 106 },
  fuseBox: { x: 328, y: 452, w: 40, h: 104 },
  microphone: { x: 596, y: 300, w: 88, h: 92 },
  wallClock: { x: 878, y: 64, w: 52, h: 52 },
};

// A brass-rimmed studio clock, frozen at the sunset sign-off: 7:43, the
// minute the Night Service died (and a quiet echo of the cabinet wheels).
export function drawWallClock(ctx, t) {
  const { x, y, w } = PROP_RECTS.wallClock;
  const cx = x + w / 2;
  const cy = y + w / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ivory;
  ctx.fill();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17);
    ctx.lineTo(cx + Math.cos(a) * 20.5, cy + Math.sin(a) * 20.5);
    ctx.stroke();
  }
  // hour hand near 8, minute hand on 43 minutes, second hand twitching dead
  const hands = [[(7.72 / 12) * Math.PI * 2, 12, 3.5], [(43 / 60) * Math.PI * 2, 17, 2.5]];
  for (const [a, len, lw] of hands) {
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len);
    ctx.stroke();
  }
  const twitch = Math.sin(t * 7) > 0.92 ? 0.06 : 0;
  ctx.strokeStyle = PAL.red;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(3.9 + twitch) * 19, cy - Math.cos(3.9 + twitch) * 19);
  ctx.stroke();
  txt(ctx, '19:43', cx - 44, cy + 1, 13, PAL.ivoryDim, 'center', MONO);
}

// Reel-to-reel tape archive on the wall between grid and door. The Sunset
// Vinyl keepsake hides on its bottom shelf until collected.
export function drawTapeArchive(ctx, t) {
  const r = PROP_RECTS.tapeArchive;
  rr(ctx, r.x - 6, r.y - 24, r.w + 12, r.h + 30, 8);
  ctx.fillStyle = '#0d303e';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, 'TAPE ARCHIVE', r.x + r.w / 2, r.y - 11, 13, PAL.amberHot, 'center', SANS);
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = r.y + 8 + shelf * 52;
    for (let i = 0; i < 3; i++) {
      const cx = r.x + 22 + i * 36;
      const cy = sy + 18;
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#1d1206';
      ctx.fill();
      ctx.strokeStyle = PAL.brass;
      ctx.lineWidth = 2;
      ctx.stroke();
      const spin = G.tuned ? t * 1.6 + i : i * 0.9;
      for (let k = 0; k < 3; k++) {
        const a = spin + (k * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = PAL.ivoryDim;
        ctx.fill();
      }
    }
    ctx.fillStyle = '#6e4a28';
    ctx.fillRect(r.x + 2, sy + 38, r.w - 4, 6);
  }
  if (!G.keepsakes.vinyl) drawKeepsakeGlint(ctx, r.x + r.w - 16, r.y + r.h - 8, t);
}

// Cork clue board: pinned programme notes that restate the three clues as
// the player earns them. The Station Log keepsake hangs from its corner.
export function drawClueBoard(ctx, t) {
  const r = PROP_RECTS.clueBoard;
  rr(ctx, r.x - 6, r.y - 24, r.w + 12, r.h + 30, 8);
  ctx.fillStyle = '#4a3018';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, 'CLUE BOARD', r.x + r.w / 2, r.y - 11, 13, PAL.amberHot, 'center', SANS);
  const notes = [
    ['MOON→SUN→STAR', G.cabinetOpen],
    ['TUNE TO HOME', G.tuned],
    ['CARD→GRID→CODE', G.cardUsed],
    ['☾→★→☀→☾→∿', G.transmitted],
  ];
  notes.forEach(([label, earned], i) => {
    const ny = r.y + 2 + i * 26;
    ctx.save();
    ctx.translate(r.x + r.w / 2, ny + 11);
    ctx.rotate(i % 2 === 0 ? -0.03 : 0.025);
    rr(ctx, -52, -11, 104, 22, 3);
    ctx.fillStyle = earned ? '#ffe9b8' : PAL.ivory;
    ctx.fill();
    ctx.strokeStyle = 'rgba(138,100,37,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    txt(ctx, label, 0, 1, 10.5, PAL.ink, 'center', SANS);
    ctx.beginPath();
    ctx.arc(0, -11, 4, 0, Math.PI * 2);
    ctx.fillStyle = earned ? '#3f7a5c' : PAL.red;
    ctx.fill();
    ctx.restore();
  });
  if (!G.keepsakes.log) drawKeepsakeGlint(ctx, r.x + 14, r.y + r.h - 6, t);
}

// The fuse box in the gap between cabinet and console: three glass fuses,
// one of them a collectible copper spare, all humming once power returns.
export function drawFuseBox(ctx, t) {
  const r = PROP_RECTS.fuseBox;
  rr(ctx, r.x, r.y, r.w, r.h, 7);
  ctx.fillStyle = '#12303e';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, 'FUSE', r.x + r.w / 2, r.y + 13, 11, PAL.amberHot, 'center', SANS);
  for (let i = 0; i < 3; i++) {
    const fy = r.y + 28 + i * 26;
    rr(ctx, r.x + 7, fy, r.w - 14, 13, 6);
    ctx.fillStyle = G.tuned ? 'rgba(255,179,71,0.85)' : 'rgba(126,180,200,0.35)';
    ctx.fill();
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = '#5c3d10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 11, fy + 6.5);
    ctx.lineTo(r.x + r.w - 11, fy + 6.5);
    ctx.stroke();
  }
  if (!G.keepsakes.fuse) drawKeepsakeGlint(ctx, r.x + r.w / 2, r.y + r.h - 4, t);
}

// The broadcast microphone on its boom arm, silhouetted against the sunset
// window, its red tally lamp lit only while the station is truly on air.
export function drawMicrophone(ctx, t) {
  const baseX = 640;
  const baseY = 392;
  ctx.strokeStyle = 'rgba(10,26,36,0.92)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX - 52, baseY);
  ctx.lineTo(baseX - 52, baseY - 46);
  ctx.lineTo(baseX + 2, baseY - 66);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(baseX - 52, baseY);
  ctx.lineTo(baseX - 70, baseY);
  ctx.moveTo(baseX - 52, baseY);
  ctx.lineTo(baseX - 34, baseY);
  ctx.stroke();
  // mic body with grille bands and a pop filter ring
  ctx.save();
  ctx.translate(baseX + 10, baseY - 78);
  ctx.rotate(0.32);
  rr(ctx, -15, -34, 30, 64, 13);
  ctx.fillStyle = '#22333c';
  ctx.fill();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(203,189,156,0.75)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-11, -22 + i * 8);
    ctx.lineTo(11, -22 + i * 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 34, 17, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(203,189,156,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  if (G.tuned) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,90,60,0.95)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(baseX + 30, baseY - 96, 5, 0, Math.PI * 2);
    ctx.fillStyle = PAL.red;
    ctx.fill();
    ctx.restore();
    // sound rings rolling off the mic while the Night Service sings
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.7 + i / 3) % 1;
      ctx.beginPath();
      ctx.arc(baseX + 16, baseY - 74, 18 + phase * 44, -0.9, 0.9);
      ctx.strokeStyle = `rgba(255,210,122,${0.5 * (1 - phase)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
}

// Headphones hanging on the console's left cheek, cable coiled below.
export function drawHeadphones(ctx) {
  const cx = 416;
  const cy = 446;
  ctx.strokeStyle = '#22333c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, Math.PI * 0.95, Math.PI * 2.05);
  ctx.stroke();
  for (const side of [-1, 1]) {
    rr(ctx, cx + side * 24 - 8, cy - 4, 16, 30, 7);
    ctx.fillStyle = '#5c3d22';
    ctx.fill();
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(34,51,60,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = cx + 24 + Math.sin(i * 1.4) * 7;
    const py = cy + 26 + i * 3.2;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

// Festoon string lights sagging across the top of the room; they warm from
// dead grey to amber as each lock falls.
export function drawStringLights(ctx, t, warmth) {
  const spans = [[30, 350], [350, 850], [850, 1250]];
  for (const [x0, x1] of spans) {
    ctx.strokeStyle = 'rgba(10,26,36,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, 70);
    ctx.quadraticCurveTo((x0 + x1) / 2, 104, x1, 70);
    ctx.stroke();
    const bulbs = Math.floor((x1 - x0) / 52);
    for (let i = 1; i < bulbs; i++) {
      const f = i / bulbs;
      const bx = x0 + (x1 - x0) * f;
      const by = 70 + Math.sin(f * Math.PI) * 26;
      const lit = warmth > 0.25 + (i % 3) * 0.18;
      ctx.save();
      if (lit) {
        ctx.shadowColor = 'rgba(255,179,71,0.95)';
        ctx.shadowBlur = 13;
      }
      ctx.beginPath();
      ctx.arc(bx, by + 7, 5, 0, Math.PI * 2);
      ctx.fillStyle = lit ? PAL.amberHot : 'rgba(160,170,175,0.5)';
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#22333c';
      ctx.fillRect(bx - 2.5, by - 2, 5, 6);
    }
  }
}

// Pinned programme notes and a sunset calendar filling the wall left of the
// window, above the posters.
export function drawPinnedNotes(ctx) {
  const notes = [
    { x: 36, y: 70, w: 96, label: 'SIGN-OFF 19:43' },
    { x: 140, y: 70, w: 96, label: 'COUNT POSTERS' },
    { x: 244, y: 70, w: 96, label: 'NIGHT SERVICE' },
  ];
  for (const n of notes) {
    rr(ctx, n.x, n.y, n.w, 14, 3);
    ctx.fillStyle = 'rgba(242,231,207,0.92)';
    ctx.fill();
    txt(ctx, n.label, n.x + n.w / 2, n.y + 8, 9.5, PAL.ink, 'center', SANS);
  }
}

// A small four-point star glint marking a collectible keepsake's hiding spot.
export function drawKeepsakeGlint(ctx, x, y, t) {
  const pulse = 0.65 + 0.35 * Math.sin(t * 3.4 + x);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.shadowColor = 'rgba(255,210,122,0.95)';
  ctx.shadowBlur = 10;
  icon(ctx, 'star', x, y, 9, PAL.amberHot);
  ctx.restore();
}

// Brass nameplate screwed under a lock, so the five locks read at a glance
// even shrunk to thumbnail size: LOCK 1 / LOCK 2 / LOCK 3 plus its state.
export function drawLockPlate(ctx, x, y, label, solved) {
  const w = label.length * 9.5 + 34;
  rr(ctx, x - w / 2, y, w, 24, 6);
  ctx.fillStyle = solved ? '#123d1e' : '#2c1c0c';
  ctx.fill();
  ctx.strokeStyle = solved ? PAL.green : PAL.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(ctx, `${solved ? '✓' : '🔒'} ${label}`, x, y + 13, 14,
    solved ? PAL.green : PAL.amberHot, 'center', SANS);
}

// All the props, in paint order. Called by room.js between the furniture
// and the warm light overlay.
export function drawProps(ctx, t, warmth) {
  drawWallClock(ctx, t);
  drawTapeArchive(ctx, t);
  drawClueBoard(ctx, t);
  drawFuseBox(ctx, t);
  drawMicrophone(ctx, t);
  drawHeadphones(ctx);
  drawStringLights(ctx, t, warmth);
  drawPinnedNotes(ctx); // last, so the festoon wire never crosses the text
}
