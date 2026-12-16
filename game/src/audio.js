// Tiny WebAudio bleeps: find pitch rises with combo, miss is a low thud.

let ctx = null;
let muted = false;
export function setMuted(v) { muted = v; }
function ensure() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12) {
  if (muted) return;
  try {
    const a = ensure();
    const o = a.createOscillator(); const g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch (_) { /* audio is optional */ }
}
export function playFind(combo) { tone(520 + Math.min(combo, 12) * 45, 0.16); }
export function playMiss() { tone(140, 0.2, "triangle", 0.16); }
export function playHint() { tone(880, 0.12); }
export function playLevel() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18), i * 90)); }
export function playFinish() { [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22), i * 110)); }
