// Word Cascade: all sound is synthesized with WebAudio, so the game ships
// no audio files and makes no network request. Short blips for typing,
// a little arpeggio for a cleared word, a low buzz for a refused one.

let ctx = null;
let muted = false;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, when, length, type, gainValue) {
  const ac = audioCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(gainValue, ac.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + length);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + length + 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

export const sfx = {
  key() {
    tone(520, 0, 0.06, 'triangle', 0.08);
  },
  clear() {
    tone(523, 0, 0.1, 'triangle', 0.12);
    tone(659, 0.07, 0.1, 'triangle', 0.12);
    tone(784, 0.14, 0.16, 'triangle', 0.12);
  },
  chain() {
    tone(523, 0, 0.09, 'square', 0.07);
    tone(659, 0.06, 0.09, 'square', 0.07);
    tone(784, 0.12, 0.09, 'square', 0.07);
    tone(1047, 0.18, 0.2, 'square', 0.09);
  },
  bad() {
    tone(160, 0, 0.18, 'sawtooth', 0.08);
  },
  rise() {
    tone(220, 0, 0.12, 'sine', 0.05);
  },
  over() {
    tone(392, 0, 0.2, 'triangle', 0.1);
    tone(311, 0.18, 0.2, 'triangle', 0.1);
    tone(233, 0.36, 0.4, 'triangle', 0.1);
  },
};
