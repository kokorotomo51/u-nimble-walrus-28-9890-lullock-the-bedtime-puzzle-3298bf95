// Sound, generated, never fetched: a soft pad, a chime per settled star,
// and a breath tone that swells with the closing cue. Everything quiets as
// the scene dims. Audio only starts on the player's first gesture.

import { BREATH_HOLD, BREATH_IN, BREATH_OUT, CHIME_FREQUENCIES, PAD_FREQUENCIES } from './config.js';

function makePad(context, destination) {
  const gain = context.createGain();
  gain.gain.value = 0.0;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 700;
  filter.connect(gain);
  gain.connect(destination);
  for (const frequency of PAD_FREQUENCIES) {
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    voice.detune.value = (Math.sin(frequency) * 4).toFixed(1);
    voice.connect(filter);
    voice.start();
  }
  gain.gain.setTargetAtTime(0.05, context.currentTime, 3.0);
  return gain;
}

/** The whole sound world, created lazily on the first gesture. */
export function createSoundWorld() {
  return {
    context: null,
    master: null,
    pad: null,
    muted: false,
    breathGain: null,
    breathVoice: null,
  };
}

/** Start audio on the player's first gesture; safe to call more than once. */
export function ensureSound(world) {
  if (world.context || typeof window === 'undefined') return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = world.muted ? 0 : 1;
  master.connect(context.destination);
  world.context = context;
  world.master = master;
  world.pad = makePad(context, master);
  const breathGain = context.createGain();
  breathGain.gain.value = 0;
  const breathVoice = context.createOscillator();
  breathVoice.type = 'sine';
  breathVoice.frequency.value = 196.0;
  breathVoice.connect(breathGain);
  breathGain.connect(master);
  breathVoice.start();
  world.breathGain = breathGain;
  world.breathVoice = breathVoice;
  if (context.state === 'suspended') void context.resume();
}

/** A soft chime for one settled star, quieter as the session dims. */
export function playSettleChime(world, noteIndex, dusk) {
  if (!world.context || world.muted) return;
  const context = world.context;
  const voice = context.createOscillator();
  const gain = context.createGain();
  voice.type = 'sine';
  voice.frequency.value = CHIME_FREQUENCIES[noteIndex % CHIME_FREQUENCIES.length];
  const peak = 0.09 * (1 - 0.45 * dusk);
  const now = context.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
  voice.connect(gain);
  gain.connect(world.master);
  voice.start(now);
  voice.stop(now + 2.5);
}

/** Follow the breathing cue: the tone swells on the in-breath, fades out. */
export function followBreath(world, breathTime, dusk) {
  if (!world.context || world.muted || !world.breathGain) return;
  const cycle = BREATH_IN + BREATH_HOLD + BREATH_OUT;
  const t = breathTime % cycle;
  let envelope = 0;
  if (t < BREATH_IN) envelope = (t / BREATH_IN) * 0.05;
  else if (t < BREATH_IN + BREATH_HOLD) envelope = 0.05;
  else envelope = 0.05 * (1 - (t - BREATH_IN - BREATH_HOLD) / BREATH_OUT);
  const quiet = 1 - 0.4 * dusk;
  world.breathGain.gain.setTargetAtTime(envelope * quiet, world.context.currentTime, 0.4);
}

/** The master quieting: the whole world hushes as dusk deepens. */
export function followDusk(world, dusk) {
  if (!world.context || world.muted || !world.master) return;
  world.master.gain.setTargetAtTime(1 - 0.55 * dusk, world.context.currentTime, 1.5);
}

/** Silence everything; M or the sound key toggles it back. */
export function toggleMute(world) {
  world.muted = !world.muted;
  if (world.master && world.context) {
    world.master.gain.setTargetAtTime(world.muted ? 0 : 1, world.context.currentTime, 0.1);
  }
  return world.muted;
}
