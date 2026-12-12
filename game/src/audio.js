// audio.js — small WebAudio bleeps, synthesised live: no audio files, no network.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.85; // headroom so stacked hits never clip
      master.connect(ctx.destination);
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

/** One short tone with a soft envelope; slide bends the pitch. */
export function blip(freq, seconds = 0.12, type = 'sine', slide = 0, gain = 0.08) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const t = audio.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + seconds);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp).connect(master || audio.destination);
  osc.start(t); osc.stop(t + seconds + 0.02);
}

export const sounds = {
  playCard: () => blip(520, 0.1, 'triangle', 240),
  hit: () => blip(150, 0.16, 'sawtooth', -80, 0.1),
  bigHit: () => { blip(90, 0.3, 'sawtooth', -40, 0.14); blip(220, 0.2, 'square', -120, 0.05); },
  block: () => blip(320, 0.12, 'square', 60, 0.05),
  draw: () => blip(700, 0.07, 'sine', 180, 0.04),
  coin: () => { blip(990, 0.09, 'sine'); setTimeout(() => blip(1320, 0.14, 'sine'), 70); },
  heal: () => blip(440, 0.25, 'sine', 220, 0.06),
  hurt: () => blip(200, 0.2, 'triangle', -110, 0.11),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'triangle', 0, 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => blip(f, 0.35, 'triangle', 0, 0.07), i * 160)),
  turn: () => blip(392, 0.1, 'sine', 90, 0.05),
};
