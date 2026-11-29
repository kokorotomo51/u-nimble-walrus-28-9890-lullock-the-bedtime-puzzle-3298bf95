// The breathing cue's timing: three slow breaths, then goodnight.
// Kept apart from the puzzle so the cue can be staged on its own.

import { BREATH_CYCLES, BREATH_HOLD, BREATH_IN, BREATH_OUT } from './config.js';

/** Seconds for one full breath: in, hold, out. */
export function breathCycleSeconds() {
  return BREATH_IN + BREATH_HOLD + BREATH_OUT;
}

/** How many breaths close the session. */
export function breathCyclesTotal() {
  return BREATH_CYCLES;
}

/** Which part of the breath the cue is in: 'in', 'hold' or 'out'. */
export function breathPhase(breathTime) {
  const t = breathTime % breathCycleSeconds();
  if (t < BREATH_IN) return 'in';
  if (t < BREATH_IN + BREATH_HOLD) return 'hold';
  return 'out';
}

/** The circle's size for a breath time, eased, between 0.7 and 1. */
export function breathScale(breathTime) {
  const t = breathTime % breathCycleSeconds();
  let raw;
  if (t < BREATH_IN) raw = t / BREATH_IN;
  else if (t < BREATH_IN + BREATH_HOLD) raw = 1;
  else raw = 1 - (t - BREATH_IN - BREATH_HOLD) / BREATH_OUT;
  const eased = raw * raw * (3 - 2 * raw);
  return 0.7 + 0.3 * eased;
}
