// Emberfall Vale — sound, made on the spot with the Web Audio API.
// One clear job: tiny synthesized effects, no audio files to load.
export function createSound() {
  let context = null;
  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }
  function blip(frequency, duration, type, volume) {
    const audio = ensureContext();
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  }
  return {
    chop() { blip(190, 0.09, 'square', 0.12); },
    pickup() { blip(660, 0.12, 'sine', 0.14); blip(880, 0.14, 'sine', 0.10); },
    eat() { blip(420, 0.15, 'triangle', 0.12); },
    craft() { blip(330, 0.1, 'triangle', 0.12); blip(495, 0.18, 'triangle', 0.12); },
    hurt() { blip(110, 0.25, 'sawtooth', 0.16); },
    wolf() { blip(98, 0.5, 'sawtooth', 0.08); blip(147, 0.5, 'sawtooth', 0.05); },
    fire() { blip(220, 0.3, 'sine', 0.05); },
  };
}
