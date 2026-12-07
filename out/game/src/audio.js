// Tiny WebAudio blips, synthesized on the spot — no audio files.
// Everything is created lazily on the first user gesture, so a quiet
// page load stays quiet.
let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.05); },
  pickup() { tone(523, 0, 0.1, 'sine', 0.07); tone(784, 0.08, 0.14, 'sine', 0.07); },
  locked() { tone(196, 0, 0.12, 'square', 0.04); tone(155, 0.1, 0.16, 'square', 0.04); },
  unlock() { tone(392, 0, 0.1, 'triangle', 0.07); tone(587, 0.09, 0.12, 'triangle', 0.07); tone(880, 0.18, 0.2, 'sine', 0.06); },
  meow() { tone(880, 0, 0.12, 'sine', 0.05); tone(1174, 0.1, 0.18, 'sine', 0.05); },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.07));
  },
};
