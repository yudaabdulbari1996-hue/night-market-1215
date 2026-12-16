// audio.js — tiny synthesized sound effects (WebAudio, no files, no network).
// Created on first user gesture; muted until then.
let ctxAudio = null;
let muted = false;
let musicOn = false;
let musicTimer = null;

function ac() {
  if (!ctxAudio) {
    try { ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctxAudio = null; }
  }
  if (ctxAudio && ctxAudio.state === 'suspended') ctxAudio.resume();
  return ctxAudio;
}

function tone(freq, delay, dur, type = 'sine', gain = 0.13, slideTo = null) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

export const sfx = {
  unlock() { ac(); },
  good(streak) {
    const base = 520 + Math.min(streak, 8) * 45;
    tone(base, 0, 0.16, 'sine', 0.14);
    tone(base * 1.5, 0.06, 0.22, 'sine', 0.12);
    if (streak >= 3) tone(base * 2, 0.12, 0.25, 'triangle', 0.1);
  },
  bad() { tone(180, 0, 0.18, 'square', 0.07, 120); },
  hint(level) {
    if (level === 1) tone(880, 0, 0.15, 'sine', 0.1);
    else if (level === 2) { tone(880, 0, 0.15); tone(1174, 0.1, 0.2); }
    else { tone(1046, 0, 0.15); tone(1318, 0.09, 0.15); tone(1568, 0.18, 0.25); }
  },
  levelClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.13)); },
  gameOver() { tone(392, 0, 0.3, 'triangle', 0.12); tone(261, 0.25, 0.45, 'triangle', 0.12); },
  click() { tone(660, 0, 0.07, 'sine', 0.08); },
  tick() { tone(1200, 0, 0.05, 'square', 0.05); },
};

export function setMuted(m) { muted = m; return muted; }
export function isMuted() { return muted; }

// Gentle pentatonic music-box loop, off by default (button toggles it).
const MELODY = [523, 587, 659, 784, 659, 587, 523, 587, 659, 880, 784, 659, 587, 523, 0, 0];
let step = 0;
export function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) {
    musicTimer = setInterval(() => {
      const f = MELODY[step % MELODY.length]; step++;
      if (f) tone(f, 0, 0.5, 'sine', 0.045);
    }, 420);
  } else if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  return musicOn;
}
