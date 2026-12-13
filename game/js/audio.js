// audio.js — tiny WebAudio synth: no files, no network, just oscillators.
// Every sound is a short blip shaped by what happened (play, hit, block,
// detonate, heal, death). Created lazily on first user gesture.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  play: () => tone(520, 0.09, 'triangle', 0.05, 240),
  hit: () => tone(160, 0.14, 'sawtooth', 0.07, -90),
  block: () => tone(300, 0.1, 'square', 0.04, -60),
  detonate: () => { tone(90, 0.35, 'sawtooth', 0.12, -50); tone(880, 0.2, 'triangle', 0.05, -500);
    tone(1320, 0.28, 'sine', 0.035, -900); },
  heal: () => tone(440, 0.22, 'sine', 0.06, 220),
  hurt: () => tone(110, 0.2, 'sawtooth', 0.09, -40),
  turn: () => tone(380, 0.08, 'triangle', 0.04, -120),
  win: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.06), i * 110)),
  die: () => tone(220, 0.8, 'sine', 0.09, -180),
  pick: () => tone(700, 0.07, 'triangle', 0.04, 150),
};
