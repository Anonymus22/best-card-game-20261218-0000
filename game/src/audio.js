// Synthesized sound for MOONPETAL DUEL: no audio files, only WebAudio.
// Short plucked notes for cards, a thump for hits, a small harp for victory.
let audioContext = null;
let soundEnabled = true;

export function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  return soundEnabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}

function ensureContext() {
  if (!soundEnabled) return null;
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    audioContext = new Factory();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function pluckNote(frequency, delaySeconds, durationSeconds, gainValue, waveType) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delaySeconds;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = waveType || 'triangle';
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSeconds);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + durationSeconds + 0.05);
}

export function playCardSound(element) {
  const base = { sun: 523.25, moon: 392.0, rain: 440.0, leaf: 349.23 }[element] || 440;
  pluckNote(base, 0, 0.22, 0.16);
  pluckNote(base * 1.5, 0.07, 0.26, 0.12);
}

export function playChainSound(chainCount) {
  const steps = [659.25, 783.99, 1046.5, 1318.5];
  const note = steps[Math.min(steps.length - 1, Math.max(0, chainCount - 1))];
  pluckNote(note, 0, 0.3, 0.18, 'sine');
  pluckNote(note * 2, 0.05, 0.2, 0.07, 'sine');
}

export function playHitSound(bigHit) {
  pluckNote(bigHit ? 98 : 146.83, 0, 0.28, 0.28, 'sawtooth');
  pluckNote(73.42, 0.02, 0.34, 0.2, 'square');
}

export function playHealSound() {
  pluckNote(587.33, 0, 0.3, 0.12, 'sine');
  pluckNote(880, 0.1, 0.38, 0.1, 'sine');
}

export function playDeniedSound() {
  pluckNote(185, 0, 0.16, 0.12, 'square');
  pluckNote(174.61, 0.1, 0.2, 0.1, 'square');
}

export function playTurnSound() {
  pluckNote(329.63, 0, 0.2, 0.1, 'sine');
  pluckNote(493.88, 0.09, 0.24, 0.1, 'sine');
}

export function playVictorySound() {
  const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  melody.forEach(function (note, index) {
    pluckNote(note, index * 0.14, 0.42, 0.16, 'triangle');
  });
}

export function playDefeatSound() {
  const melody = [392, 349.23, 311.13, 261.63];
  melody.forEach(function (note, index) {
    pluckNote(note, index * 0.22, 0.5, 0.14, 'sine');
  });
}
