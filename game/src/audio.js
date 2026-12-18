// Ember Tide · 余烬潮汐 — all sound is synthesized with WebAudio: no audio files.
// Short plucks, thuds and chimes; a fanfare for winning, low bells for losing.

let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  select() { tone(520, 0.09, 'triangle', 0.14); tone(780, 0.09, 'triangle', 0.1, 0.03); },
  play() { tone(392, 0.12, 'triangle', 0.16); tone(587, 0.14, 'triangle', 0.12, 0.05); },
  hit() { tone(180, 0.16, 'sawtooth', 0.16, 0, 70); tone(90, 0.2, 'square', 0.1, 0.01, 45); },
  heal() { tone(523, 0.12, 'sine', 0.14); tone(659, 0.12, 'sine', 0.14, 0.07); tone(784, 0.18, 'sine', 0.14, 0.14); },
  shield() { tone(330, 0.14, 'sine', 0.14); tone(440, 0.18, 'sine', 0.12, 0.06); },
  draw() { tone(880, 0.07, 'triangle', 0.1); tone(1175, 0.09, 'triangle', 0.1, 0.05); },
  turn() { tone(440, 0.1, 'triangle', 0.12); tone(554, 0.12, 'triangle', 0.12, 0.08); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.16, i * 0.13));
    tone(1319, 0.5, 'triangle', 0.14, 0.55);
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'sine', 0.15, i * 0.16));
  },
};
