// Gentle turning: a ring's speed eases toward its target and never jumps.
// This is the whole movement feel of Lullock — slow, damped, unhurried.

import { MAX_TURN_SPEED, TURN_DAMPING, TURN_EASE } from './config.js';

/** Ease one ring's velocity toward its target over dt, capped for calm. */
export function easeTurnVelocity(velocity, target, dt) {
  const capped = Math.max(-MAX_TURN_SPEED, Math.min(MAX_TURN_SPEED, target));
  const rate = capped === 0 ? TURN_DAMPING : TURN_EASE;
  const next = velocity + (capped - velocity) * Math.min(1, rate * dt);
  return Math.abs(next) < 0.02 ? 0 : next;
}

/**
 * The turning speed a drag asks for: pointer travel along the ring's tangent,
 * softened so even a sweeping gesture only ever turns the ring slowly.
 */
export function dragTurnVelocity(pointerTravelPx, sensitivity) {
  const wanted = pointerTravelPx * sensitivity * 60;
  return Math.max(-MAX_TURN_SPEED, Math.min(MAX_TURN_SPEED, wanted));
}
