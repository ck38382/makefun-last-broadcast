// audio.js — every sound in The Last Broadcast is synthesized with WebAudio.
// No audio files, no network: clicks, static, clunks and chimes from oscillators
// and one shared noise buffer. The context is created on the first user gesture.

let ctx = null;
let master = null;
let noiseBuffer = null;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

function tone(freq, dur, { type = 'sine', gain = 0.2, at = 0, slideTo = null } = {}) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, { gain = 0.15, at = 0, filterType = 'bandpass', from = 1200, to = null, q = 0.8 } = {}) {
  const t0 = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(from, t0);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

// One entry point: main.js drains the event queue from state.js into here.
export function play(name, muted) {
  if (!ctx || muted) return;
  switch (name) {
    case 'click': // keypad / button press
      tone(1400, 0.05, { type: 'square', gain: 0.06 });
      break;
    case 'select': // inventory pick-up, hint
      tone(880, 0.09, { type: 'triangle', gain: 0.12 });
      tone(1320, 0.12, { type: 'triangle', gain: 0.08, at: 0.05 });
      break;
    case 'tick': // dial detent
      noise(0.03, { gain: 0.05, from: 2600, q: 2 });
      break;
    case 'panel': // zoom panel sliding in
      noise(0.16, { gain: 0.05, from: 500, to: 1600, q: 1.4 });
      tone(392, 0.12, { type: 'triangle', gain: 0.05 });
      break;
    case 'buzz': // wrong code: low, ugly, unmistakable
      tone(118, 0.32, { type: 'sawtooth', gain: 0.16 });
      tone(124, 0.32, { type: 'sawtooth', gain: 0.12 });
      break;
    case 'unlock': // cabinet / knob clunk
      tone(160, 0.18, { type: 'sine', gain: 0.3, slideTo: 70 });
      noise(0.08, { gain: 0.12, from: 700, q: 1.2 });
      tone(520, 0.1, { type: 'triangle', gain: 0.1, at: 0.07 });
      break;
    case 'static': // the band clearing as the signal locks
      noise(0.7, { gain: 0.16, from: 900, to: 3200, q: 0.6 });
      break;
    case 'chime': // a lock solved
      [659, 880, 1318].forEach((f, i) =>
        tone(f, 0.35, { type: 'triangle', gain: 0.14, at: i * 0.09 }));
      break;
    case 'door': // reinforced slab sliding into the wall
      noise(1.4, { gain: 0.2, filterType: 'lowpass', from: 320, to: 90, q: 0.5 });
      tone(64, 1.4, { type: 'sine', gain: 0.22, slideTo: 48 });
      break;
    case 'win': // the Night Service theme, four notes
      [523, 659, 784, 1046].forEach((f, i) =>
        tone(f, 0.6, { type: 'triangle', gain: 0.16, at: i * 0.16 }));
      tone(1318, 0.9, { type: 'sine', gain: 0.1, at: 0.68 });
      break;
    default:
      break;
  }
}
