// room.js — draws the one room of The Last Broadcast: panoramic window over a
// sea of clouds, poster wall, record cabinet, radio console, signal grid and
// the reinforced exit door. Midnight teal, aged ivory, glowing amber, brass.
// Also home to the shared drawing helpers panels.js and hud.js reuse.

import { G, LAYOUT, GRID, CUTOUTS, signal, locksSolved, TARGET_FREQ } from './state.js';
import { drawProps, drawLockPlate } from './props.js';

export const PAL = {
  tealDeep: '#06222e',
  teal: '#0b3644',
  tealLight: '#14505f',
  ivory: '#f2e7cf',
  ivoryDim: '#cbbd9c',
  amber: '#ffb347',
  amberHot: '#ffd27a',
  brass: '#c9973f',
  brassDark: '#8a6425',
  red: '#ff5a4e',
  green: '#7ee787',
  ink: '#0a1a20',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function txt(ctx, s, x, y, size, color, align = 'left', font = 'Georgia, serif', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export const SANS = 'Verdana, Geneva, sans-serif';
export const MONO = '"Courier New", monospace';

export function iconStar(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function iconMoon(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68);
  ctx.arc(x + r * 0.55, y - r * 0.1, r * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function iconSun(ctx, x, y, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.22);
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
    ctx.lineTo(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function iconWave(ctx, x, y, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.5, r * 0.24);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = x - r * 1.15 + (i / 24) * r * 2.3;
    const py = y + Math.sin((i / 24) * Math.PI * 2.4) * r * 0.55;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

export function icon(ctx, motif, x, y, r, color) {
  if (motif === 'star') iconStar(ctx, x, y, r, color);
  else if (motif === 'moon') iconMoon(ctx, x, y, r, color);
  else if (motif === 'wave') iconWave(ctx, x, y, r, color);
  else iconSun(ctx, x, y, r, color);
}

function rivets(ctx, x, y, w, h, color = PAL.brassDark) {
  ctx.fillStyle = color;
  for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Deterministic pseudo-random from an integer seed, so clouds and stars are
// stable between frames (and screenshots) while still drifting with time.
function seeded(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function cloudPuff(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 1], [-0.9, 0.18, 0.7], [0.9, 0.15, 0.75], [-0.4, -0.3, 0.65], [0.45, -0.28, 0.6]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s * 0.5, r * s, r * s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The sunset outside: gradient sky, low sun, drifting cloud sea, antenna mast.
// Small views (the door porthole) skip the mast, which would fill the frame.
export function drawSky(ctx, x, y, w, h, t, bright = 1, antenna = true) {
  ctx.save();
  rr(ctx, x, y, w, h, 14);
  ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#1b3a5c');
  sky.addColorStop(0.38, '#7a4a63');
  sky.addColorStop(0.62, '#e07a4a');
  sky.addColorStop(0.8, '#ffb347');
  sky.addColorStop(1, '#ffd98f');
  ctx.globalAlpha = bright;
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // early stars up top
  ctx.fillStyle = 'rgba(255,244,214,0.8)';
  for (let i = 0; i < 26; i++) {
    const sx = x + seeded(i + 3) * w;
    const sy = y + seeded(i + 40) * h * 0.3;
    ctx.globalAlpha = bright * (0.35 + 0.65 * seeded(i + 80));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = bright;
  // sun disc with halo, sinking into the cloud sea
  const sunX = x + w * 0.36;
  const sunY = y + h * 0.72;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, h * 0.55);
  halo.addColorStop(0, 'rgba(255,214,140,0.95)');
  halo.addColorStop(0.25, 'rgba(255,170,80,0.45)');
  halo.addColorStop(1, 'rgba(255,150,70,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.arc(sunX, sunY, h * 0.13, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9b8';
  ctx.fill();
  // cloud sea: two drifting layers
  for (let layer = 0; layer < 2; layer++) {
    const baseY = y + h * (0.78 + layer * 0.13);
    const speed = layer === 0 ? 6 : 11;
    const color = layer === 0 ? 'rgba(255,196,150,0.85)' : 'rgba(255,226,190,0.95)';
    for (let i = 0; i < 9; i++) {
      const span = w + 220;
      const cx = x - 110 + ((seeded(i * 7 + layer * 31) * span + t * speed) % span);
      const cy = baseY + seeded(i * 13 + layer) * h * 0.07;
      cloudPuff(ctx, cx, cy, 34 + seeded(i + layer * 9) * 30, color);
    }
  }
  // antenna mast silhouette with a blinking beacon
  if (!antenna) { ctx.restore(); return; }
  const ax = x + w * 0.86;
  ctx.strokeStyle = 'rgba(10,26,36,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax, y + h);
  ctx.lineTo(ax, y + h * 0.16);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    const yy = y + h * (0.24 + i * 0.13);
    const half = w * (0.055 - i * 0.008);
    ctx.beginPath();
    ctx.moveTo(ax - half, yy);
    ctx.lineTo(ax + half, yy);
    ctx.moveTo(ax - half, yy);
    ctx.lineTo(ax, yy + h * 0.13);
    ctx.moveTo(ax + half, yy);
    ctx.lineTo(ax, yy + h * 0.13);
    ctx.stroke();
  }
  if (Math.sin(t * 2.4) > 0) {
    ctx.beginPath();
    ctx.arc(ax, y + h * 0.14, 5, 0, Math.PI * 2);
    ctx.fillStyle = PAL.red;
    ctx.fill();
  }
  // once the signal is back, broadcast rings roll off the mast — faster and
  // brighter while the final transmission is going out
  if (G.tuned) {
    const speed = G.keypadOk && !G.transmitted ? 0.9 : 0.45;
    for (let i = 0; i < 3; i++) {
      const phase = (t * speed + i / 3) % 1;
      ctx.beginPath();
      ctx.arc(ax, y + h * 0.14, 10 + phase * 74, -Math.PI * 0.85, Math.PI * 0.35);
      ctx.strokeStyle = `rgba(126,231,135,${(1 - phase) * 0.75})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWindow(ctx, t) {
  const w = LAYOUT.window;
  drawSky(ctx, w.x, w.y, w.w, w.h, t);
  // brass frame + mullions
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 8;
  rr(ctx, w.x, w.y, w.w, w.h, 14);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(10,32,42,0.85)';
  ctx.lineWidth = 6;
  for (const fx of [0.25, 0.5, 0.75]) {
    ctx.beginPath();
    ctx.moveTo(w.x + w.w * fx, w.y + 4);
    ctx.lineTo(w.x + w.w * fx, w.y + w.h - 4);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(w.x + 4, w.y + w.h * 0.55);
  ctx.lineTo(w.x + w.w - 4, w.y + w.h * 0.55);
  ctx.stroke();
  // ON AIR sign: sullen blink while dead, solid glow once the signal returns
  const s = LAYOUT.onAir;
  const lit = G.tuned;
  const blink = lit || Math.sin(t * 3.2) > 0.55;
  ctx.save();
  if (lit) {
    ctx.shadowColor = 'rgba(255,90,60,0.9)';
    ctx.shadowBlur = 26;
  }
  rr(ctx, s.x, s.y, s.w, s.h, 8);
  ctx.fillStyle = lit ? '#5c1710' : '#1c1418';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, 'ON AIR', s.x + s.w / 2, s.y + s.h / 2 + 1, 30,
    lit ? '#ff7a5c' : blink ? '#8a4a3a' : '#4a2c28', 'center', SANS);
  ctx.restore();
}

function drawPosters(ctx) {
  for (const p of LAYOUT.posters) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    rr(ctx, p.x, p.y, p.w, p.h, 4);
    ctx.fillStyle = PAL.ivory;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = PAL.brassDark;
    ctx.lineWidth = 4;
    rr(ctx, p.x, p.y, p.w, p.h, 4);
    ctx.stroke();
    // the motif, repeated count times in a tidy grid — the clue, in plain sight
    const cols = p.count <= 4 ? 2 : 3;
    const rows = Math.ceil(p.count / cols);
    for (let i = 0; i < p.count; i++) {
      const cx = p.x + p.w / 2 + ((i % cols) - (cols - 1) / 2) * 26;
      const cy = p.y + 44 + ((Math.floor(i / cols)) - (rows - 1) / 2) * 30;
      icon(ctx, p.motif, cx, cy, 12, p.motif === 'moon' ? '#31597a' : '#c46a1e');
    }
    // label only — the count is the player's to make, not printed for them
    txt(ctx, p.label, p.x + p.w / 2, p.y + p.h - 18, 17, PAL.ink, 'center', SANS);
  }
}

const RECORD_COLORS = ['#a63d40', '#31597a', '#c9973f', '#3f7a5c', '#7a4a63', '#b8642e', '#4a6a8a', '#8a6425'];

function drawCabinet(ctx, t) {
  const c = LAYOUT.cabinet;
  // carcass
  const body = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
  body.addColorStop(0, '#5c3d22');
  body.addColorStop(1, '#3d2814');
  rr(ctx, c.x, c.y, c.w, c.h, 8);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#241605';
  ctx.lineWidth = 3;
  ctx.stroke();
  // cornice + plinth
  ctx.fillStyle = '#6e4a28';
  ctx.fillRect(c.x - 6, c.y - 10, c.w + 12, 16);
  ctx.fillRect(c.x - 4, c.y + c.h - 6, c.w + 8, 12);
  txt(ctx, 'RECORDS', c.x + c.w / 2, c.y + 24, 19, PAL.amberHot, 'center', SANS);

  if (!G.cabinetOpen) {
    // closed double doors with a brass combination plate between them
    for (const side of [0, 1]) {
      const dx = c.x + 14 + side * (c.w / 2 - 8);
      rr(ctx, dx, c.y + 44, c.w / 2 - 22, c.h - 70, 5);
      ctx.fillStyle = 'rgba(255,220,170,0.07)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,10,2,0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // frosted glass slats hinting at records behind
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = RECORD_COLORS[(i + side * 3) % RECORD_COLORS.length] + '55';
        ctx.fillRect(dx + 12 + i * 20, c.y + 66, 13, 120);
      }
    }
    // engraved order above the lock: Moon -> Sun -> Star
    const plateY = c.y + 218;
    rr(ctx, c.x + 46, plateY, c.w - 92, 96, 10);
    ctx.fillStyle = '#2c1c0c';
    ctx.fill();
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const order = ['moon', 'sun', 'star'];
    order.forEach((m, i) => {
      const ix = c.x + c.w / 2 + (i - 1) * 58;
      icon(ctx, m, ix, plateY + 26, 13, PAL.amberHot);
      if (i < 2) txt(ctx, '→', ix + 29, plateY + 26, 20, PAL.amber, 'center', SANS);
    });
    // three little wheels showing the current attempt
    G.wheels.forEach((d, i) => {
      const wx = c.x + c.w / 2 + (i - 1) * 52;
      rr(ctx, wx - 20, plateY + 48, 40, 38, 6);
      ctx.fillStyle = PAL.ivory;
      ctx.fill();
      ctx.strokeStyle = PAL.brassDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      txt(ctx, String(d), wx, plateY + 68, 28, PAL.ink, 'center', MONO);
    });
  } else {
    // open: shelves of record spines, doors swung to the sides
    rr(ctx, c.x + 16, c.y + 44, c.w - 32, c.h - 70, 5);
    ctx.fillStyle = '#1d1206';
    ctx.fill();
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = c.y + 62 + shelf * 92;
      for (let i = 0; i < 11; i++) {
        ctx.fillStyle = RECORD_COLORS[(i * 3 + shelf * 5) % RECORD_COLORS.length];
        const lean = seeded(i + shelf * 20) * 3;
        ctx.fillRect(c.x + 30 + i * 20 + lean, sy, 14, 72);
        ctx.fillStyle = 'rgba(242,231,207,0.75)';
        ctx.fillRect(c.x + 30 + i * 20 + lean, sy + 8, 14, 3);
      }
      ctx.fillStyle = '#6e4a28';
      ctx.fillRect(c.x + 22, sy + 74, c.w - 44, 8);
    }
    // swung-open door leaves
    for (const side of [0, 1]) {
      const dx = side === 0 ? c.x - 26 : c.x + c.w - 6;
      rr(ctx, dx, c.y + 44, 32, c.h - 70, 5);
      ctx.fillStyle = '#4a3018';
      ctx.fill();
      ctx.strokeStyle = '#241605';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // the brass knob waiting on the middle shelf, gently glinting
    if (!G.knobTaken) {
      const kx = c.x + c.w / 2;
      const ky = c.y + 62 + 92 + 40;
      const glint = 0.6 + 0.4 * Math.sin(t * 3);
      ctx.save();
      ctx.shadowColor = `rgba(255,179,71,${glint})`;
      ctx.shadowBlur = 18;
      drawKnob(ctx, kx, ky, 26);
      ctx.restore();
      txt(ctx, 'brass knob', kx, ky + 44, 15, PAL.amberHot, 'center', SANS);
    }
  }
  rivets(ctx, c.x + 10, c.y + 12, c.w - 20, c.h - 24, '#241605');
}

// The brass tuning knob, drawn wherever it currently lives.
export function drawKnob(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
  g.addColorStop(0, '#ffe1a0');
  g.addColorStop(0.55, PAL.brass);
  g.addColorStop(1, PAL.brassDark);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#5c3d10';
  ctx.lineWidth = 2;
  ctx.stroke();
  // grip ridges
  ctx.strokeStyle = 'rgba(92,61,16,0.8)';
  ctx.lineWidth = Math.max(2, r * 0.09);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78);
    ctx.lineTo(x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.97);
    ctx.stroke();
  }
  // pointer notch
  ctx.beginPath();
  ctx.arc(x, y - r * 0.55, r * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#5c3d10';
  ctx.fill();
}

// Waveform / static trace inside a rect; amplitude follows signal strength.
export function drawWave(ctx, x, y, w, h, t) {
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#04141c';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const sig = signal();
  const mid = y + h / 2;
  ctx.save();
  rr(ctx, x + 3, y + 3, w - 6, h - 6, 6);
  ctx.clip();
  // graticule
  ctx.strokeStyle = 'rgba(126,231,135,0.14)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 6) * i, y + 4);
    ctx.lineTo(x + (w / 6) * i, y + h - 4);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x + 4, mid);
  ctx.lineTo(x + w - 4, mid);
  ctx.stroke();
  // the trace: clean sine when locked, jittery static when lost
  ctx.beginPath();
  const amp = (0.12 + sig * 0.8) * h * 0.38;
  for (let px = 0; px <= w - 8; px += 3) {
    const ph = px / w;
    let v = Math.sin(ph * Math.PI * 6 + t * 6) * amp;
    v += Math.sin(ph * Math.PI * 17 - t * 9) * amp * 0.35 * sig;
    if (sig < 0.98) v += (seeded(Math.floor(px / 3) + Math.floor(t * 24) * 131) - 0.5) * h * 0.5 * (1 - sig);
    const py = mid + v;
    if (px === 0) ctx.moveTo(x + 4 + px, py); else ctx.lineTo(x + 4 + px, py);
  }
  ctx.strokeStyle = G.tuned ? PAL.green : sig > 0.45 ? PAL.amberHot : '#5c8a7a';
  ctx.lineWidth = 3;
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = G.tuned ? 10 : 3;
  ctx.stroke();
  ctx.restore();
}

function drawConsole(ctx, t) {
  const c = LAYOUT.console;
  // body with a sloped, brass-trimmed face
  const body = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
  body.addColorStop(0, '#174b5c');
  body.addColorStop(1, '#0a2c3a');
  rr(ctx, c.x, c.y, c.w, c.h, 12);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PAL.brass;
  ctx.fillRect(c.x + 10, c.y + 8, c.w - 20, 3);

  const s = LAYOUT.screen;
  drawWave(ctx, s.x, s.y, s.w, s.h, t);
  // frequency readout under the screen
  rr(ctx, s.x, s.y + s.h + 6, 150, 30, 6);
  ctx.fillStyle = '#04141c';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(ctx, G.knobInstalled ? `${G.freq.toFixed(1)} MHz` : '--.- MHz',
    s.x + 75, s.y + s.h + 22, 21, G.tuned ? PAL.green : PAL.amberHot, 'center', MONO);
  // signal meter beside the readout
  const mx = s.x + 162;
  txt(ctx, 'SIGNAL', mx + 40, s.y + s.h + 12, 11, PAL.ivoryDim, 'center', SANS);
  rr(ctx, mx, s.y + s.h + 20, 80, 12, 4);
  ctx.fillStyle = '#04141c';
  ctx.fill();
  const sig = signal();
  if (sig > 0.02) {
    rr(ctx, mx + 2, s.y + s.h + 22, 76 * sig, 8, 3);
    ctx.fillStyle = G.tuned ? PAL.green : PAL.amber;
    ctx.fill();
  }

  // the big tuning dial: tick ring, needle, knob or bare spindle
  const d = LAYOUT.dial;
  ctx.beginPath();
  ctx.arc(d.cx, d.cy, d.r + 12, 0, Math.PI * 2);
  ctx.fillStyle = '#08222e';
  ctx.fill();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let f = 88; f <= 108; f += 2) {
    const a = freqAngle(f);
    const hot = Math.abs(f - TARGET_FREQ) < 1;
    ctx.strokeStyle = hot ? PAL.amber : PAL.ivoryDim;
    ctx.lineWidth = hot ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(d.cx + Math.cos(a) * (d.r - 2), d.cy + Math.sin(a) * (d.r - 2));
    ctx.lineTo(d.cx + Math.cos(a) * (d.r + 7), d.cy + Math.sin(a) * (d.r + 7));
    ctx.stroke();
  }
  if (G.knobInstalled) {
    const a = freqAngle(G.freq);
    ctx.strokeStyle = PAL.red;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.cx, d.cy);
    ctx.lineTo(d.cx + Math.cos(a) * (d.r - 8), d.cy + Math.sin(a) * (d.r - 8));
    ctx.stroke();
    drawKnob(ctx, d.cx, d.cy, 30);
  } else {
    // bare spindle where the knob should be
    ctx.beginPath();
    ctx.arc(d.cx, d.cy, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#3a4a52';
    ctx.fill();
    ctx.strokeStyle = PAL.ivoryDim;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(d.cx - 8, d.cy);
    ctx.lineTo(d.cx + 8, d.cy);
    ctx.stroke();
    txt(ctx, 'KNOB MISSING', d.cx, d.cy + d.r + 26, 13, PAL.red, 'center', SANS);
  }
  // speaker grille + card slot on the right cheek
  ctx.fillStyle = 'rgba(4,20,28,0.7)';
  for (let i = 0; i < 4; i++) ctx.fillRect(c.x + c.w - 34, c.y + 26 + i * 12, 22, 5);
  rr(ctx, c.x + c.w - 40, c.y + 96, 30, 8, 3);
  ctx.fillStyle = '#04141c';
  ctx.fill();
  if (G.tuned && G.cardTaken) {
    // card edge still peeking from the slot it was released from
    ctx.fillStyle = PAL.ivory;
    ctx.fillRect(c.x + c.w - 36, c.y + 88, 22, 9);
  }

  // the station plaque — the frequency clue, in plain sight
  const p = LAYOUT.plaque;
  rr(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.fillStyle = '#2c1c0c';
  ctx.fill();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, 'HOME OF THE 96.4 NIGHT SERVICE', p.x + p.w / 2, p.y + p.h / 2 + 1, 24, PAL.amberHot, 'center', SANS);
  rivets(ctx, c.x + 12, c.y + 14, c.w - 24, c.h - 28);
}

// Dial geometry shared with the zoom panel: 88 MHz at lower-left, sweeping
// 270 degrees clockwise to 108 at lower-right.
export function freqAngle(f) {
  return Math.PI * 0.75 + ((f - 88) / 20) * Math.PI * 1.5;
}

function drawGrid(ctx) {
  const g = LAYOUT.grid;
  rr(ctx, g.x - 6, g.y - 34, g.w + 12, g.h + 46, 8);
  ctx.fillStyle = '#0d303e';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  txt(ctx, 'SIGNAL GRID', g.x + g.w / 2, g.y - 17, 15, PAL.amberHot, 'center', SANS);
  const cell = g.w / 4;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cx = g.x + c * cell;
      const cy = g.y + r * (g.h / 4);
      rr(ctx, cx + 2, cy + 2, cell - 4, g.h / 4 - 4, 4);
      ctx.fillStyle = '#123f4f';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,151,63,0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      txt(ctx, String(GRID[r][c]), cx + cell / 2, cy + g.h / 8 + 1, 21, PAL.ivoryDim, 'center', MONO);
    }
  }
  if (G.cardUsed) drawDecoderCard(ctx, g);
}

// The punched card laid over the grid: ivory card, four cutout windows with
// the revealed digits glowing inside, numbered arrows showing the order.
export function drawDecoderCard(ctx, g) {
  const cellW = g.w / 4;
  const cellH = g.h / 4;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  // card body with holes punched via even-odd fill
  ctx.beginPath();
  rrPath(ctx, g.x - 4, g.y - 4, g.w + 8, g.h + 8, 8);
  for (const { c, r } of CUTOUTS) {
    rrPath(ctx, g.x + c * cellW + 1, g.y + r * cellH + 1, cellW - 2, cellH - 2, 5);
  }
  ctx.fillStyle = 'rgba(242,231,207,0.96)';
  ctx.fill('evenodd');
  ctx.restore();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, g.x - 4, g.y - 4, g.w + 8, g.h + 8, 8);
  ctx.stroke();
  // faint punched dots elsewhere on the card, for texture
  ctx.fillStyle = 'rgba(138,100,37,0.35)';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (CUTOUTS.some((k) => k.c === c && k.r === r)) continue;
      ctx.beginPath();
      ctx.arc(g.x + c * cellW + cellW / 2, g.y + r * cellH + cellH / 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // revealed digits + order badges + connecting arrows
  const centers = CUTOUTS.map(({ c, r }) => ({
    x: g.x + c * cellW + cellW / 2,
    y: g.y + r * cellH + cellH / 2,
  }));
  ctx.strokeStyle = '#c46a1e';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  centers.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  CUTOUTS.forEach(({ c, r }, i) => {
    const cx = g.x + c * cellW;
    const cy = g.y + r * cellH;
    rr(ctx, cx + 1, cy + 1, cellW - 2, cellH - 2, 5);
    ctx.fillStyle = '#3a2408';
    ctx.fill();
    ctx.strokeStyle = PAL.amber;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    txt(ctx, String(GRID[r][c]), cx + cellW / 2, cy + cellH / 2 + 1, 26, PAL.amberHot, 'center', MONO);
    // order badge on the corner
    ctx.beginPath();
    ctx.arc(cx + cellW - 2, cy + 2, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#c46a1e';
    ctx.fill();
    ctx.strokeStyle = PAL.ivory;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    txt(ctx, String(i + 1), cx + cellW - 2, cy + 3, 13, '#fff', 'center', SANS);
  });
}

function rrPath(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawDoor(ctx, t) {
  const d = LAYOUT.door;
  // frame
  rr(ctx, d.x - 8, d.y - 8, d.w + 16, d.h + 16, 12);
  ctx.fillStyle = '#3d2814';
  ctx.fill();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  // the luminous opening behind the slab, revealed as it slides away
  if (G.doorT > 0.01) {
    drawSky(ctx, d.x, d.y, d.w, d.h, t, 1.15);
    // luminous cloud bank spilling through the opening, sunlit from below
    const sunGlow = ctx.createRadialGradient(
      d.x + d.w * 0.5, d.y + d.h * 0.4, 10, d.x + d.w * 0.5, d.y + d.h * 0.4, d.w * 0.85);
    sunGlow.addColorStop(0, 'rgba(255,214,140,0.85)');
    sunGlow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    for (let i = 0; i < 5; i++) {
      const cx = d.x + 36 + i * 52 + Math.sin(t * 0.7 + i) * 6;
      cloudPuff(ctx, cx, d.y + d.h * 0.44 + (i % 2) * 24, 40, 'rgba(255,230,196,0.95)');
      cloudPuff(ctx, cx + 18, d.y + d.h * 0.62 + (i % 2) * 20, 48, 'rgba(255,214,170,0.9)');
    }
    const glow = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y);
    glow.addColorStop(0, 'rgba(255,200,120,0)');
    glow.addColorStop(1, 'rgba(255,220,160,0.35)');
    ctx.fillStyle = glow;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    txt(ctx, '→ FREEDOM', d.x + d.w / 2, d.y + 52, 24, '#fff3d6', 'center', SANS);
  } else {
    ctx.fillStyle = '#0a2c3a';
    ctx.fillRect(d.x, d.y, d.w, d.h);
  }
  // the slab itself, clipped to the frame so it slides into the wall
  ctx.save();
  ctx.beginPath();
  ctx.rect(d.x, d.y, d.w, d.h);
  ctx.clip();
  const sx = d.x - G.doorT * (d.w - 26);
  const slab = ctx.createLinearGradient(sx, d.y, sx + d.w, d.y);
  slab.addColorStop(0, '#1a5568');
  slab.addColorStop(0.5, '#123f4f');
  slab.addColorStop(1, '#0d303e');
  ctx.fillStyle = slab;
  ctx.fillRect(sx, d.y, d.w, d.h);
  // reinforcing ribs
  ctx.fillStyle = 'rgba(4,20,28,0.35)';
  for (let i = 0; i < 3; i++) ctx.fillRect(sx + 18, d.y + 150 + i * 120, d.w - 36, 14);
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(sx + 14, d.y + 14, d.w - 28, d.h - 28);
  // porthole onto the clouds
  const px = sx + d.w / 2 - 30;
  const py = d.y + 108;
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, 52, 0, Math.PI * 2);
  ctx.clip();
  drawSky(ctx, px - 52, py - 52, 104, 104, t, 1, false);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(px, py, 52, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 7;
  ctx.stroke();
  rivets(ctx, px - 52, py - 52, 104, 104);
  // wheel handle
  const wx = sx + 74;
  const wy = d.y + 330;
  ctx.beginPath();
  ctx.arc(wx, wy, 40, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + G.doorT * 2.2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + Math.cos(a) * 40, wy + Math.sin(a) * 40);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(wx, wy, 11, 0, Math.PI * 2);
  ctx.fillStyle = PAL.brassDark;
  ctx.fill();
  // keypad plate riding on the slab
  const k = LAYOUT.keypadOnDoor;
  const kx = k.x - G.doorT * (d.w - 26);
  rr(ctx, kx, k.y, k.w, k.h, 8);
  ctx.fillStyle = '#08222e';
  ctx.fill();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  rr(ctx, kx + 10, k.y + 10, k.w - 20, 30, 5);
  ctx.fillStyle = G.keyState === 'ok' ? '#123d1e' : G.keyState === 'bad' ? '#4a1410' : '#04141c';
  ctx.fill();
  txt(ctx, G.keyEntry.padEnd(4, '·'), kx + k.w / 2, k.y + 26, 22,
    G.keyState === 'ok' ? PAL.green : G.keyState === 'bad' ? PAL.red : PAL.amberHot, 'center', MONO);
  for (let i = 0; i < 9; i++) {
    const bx = kx + 12 + (i % 3) * 24;
    const by = k.y + 50 + Math.floor(i / 3) * 24;
    rr(ctx, bx, by, 18, 18, 4);
    ctx.fillStyle = '#174b5c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,151,63,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    txt(ctx, String(i + 1), bx + 9, by + 10, 12, PAL.ivory, 'center', MONO);
  }
  txt(ctx, 'KEYPAD', kx + k.w / 2, k.y + k.h - 8, 11, PAL.amberHot, 'center', SANS);
  ctx.restore();
  // EXIT lamp above the door
  const lampOn = G.doorOpen;
  ctx.save();
  if (lampOn) {
    ctx.shadowColor = 'rgba(126,231,135,0.9)';
    ctx.shadowBlur = 20;
  }
  rr(ctx, d.x + d.w / 2 - 52, d.y + 12, 104, 28, 6);
  ctx.fillStyle = lampOn ? '#123d1e' : 'rgba(28,20,24,0.92)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(ctx, 'EXIT', d.x + d.w / 2, d.y + 27, 19, lampOn ? PAL.green : '#8a5a4e', 'center', SANS);
  ctx.restore();
}

export function drawRoom(ctx, t) {
  // wall
  const wall = ctx.createLinearGradient(0, 64, 0, 600);
  wall.addColorStop(0, PAL.teal);
  wall.addColorStop(0.75, PAL.tealDeep);
  wall.addColorStop(1, '#04161f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 64, 1280, 536);
  // wainscot line + riveted panels
  ctx.fillStyle = 'rgba(201,151,63,0.35)';
  ctx.fillRect(0, 580, 1280, 3);
  ctx.strokeStyle = 'rgba(20,80,95,0.5)';
  ctx.lineWidth = 2;
  for (let x = 160; x < 1280; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 70);
    ctx.lineTo(x, 578);
    ctx.stroke();
  }
  // floorboards
  ctx.fillStyle = '#2c1c0c';
  ctx.fillRect(0, 583, 1280, 17);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  for (let x = 0; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 583);
    ctx.lineTo(x - 14, 600);
    ctx.stroke();
  }
  // rug under the console
  rr(ctx, 360, 576, 480, 20, 9);
  ctx.fillStyle = 'rgba(122,58,64,0.75)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,179,71,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawWindow(ctx, t);
  drawPosters(ctx);
  drawCabinet(ctx, t);
  drawConsole(ctx, t);
  drawGrid(ctx);
  drawDoor(ctx, t);
  // lived-in props: clock, tape archive, clue board, fuse box, microphone,
  // headphones, string lights — each one clickable, three hiding keepsakes
  drawProps(ctx, t, 0.2 + locksSolved() * 0.22);
  // brass plates naming the five locks, legible even at thumbnail size
  drawLockPlate(ctx, 150, 574, 'LOCK 1 · CABINET', G.cabinetOpen);
  drawLockPlate(ctx, 420, 574, 'LOCK 2 · DIAL', G.tuned);
  drawLockPlate(ctx, 660, 574, 'LOCK 3 · DECODER', G.cardUsed);
  drawLockPlate(ctx, 900, 574, 'LOCK 4 · KEYPAD', G.keypadOk);
  drawLockPlate(ctx, 1130, 574, 'LOCK 5 · TRANSMIT', G.transmitted);

  // the room warms up as locks fall: amber light pooling from the console
  const warmth = 0.1 + locksSolved() * 0.11;
  const light = ctx.createRadialGradient(600, 430, 60, 600, 430, 640);
  light.addColorStop(0, `rgba(255,179,71,${warmth})`);
  light.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 64, 1280, 536);
  // vignette
  const vig = ctx.createRadialGradient(640, 340, 420, 640, 340, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 64, 1280, 536);
}

// Amber outline around the hovered hotspot so clickable things read as such.
export function drawHover(ctx, rect) {
  if (!rect) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,179,71,0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  rr(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 10);
  ctx.stroke();
  ctx.restore();
}
