// Input: drag a ring by its edge, or pick a ring with 1 · 2 · 3 and turn
// it with the arrow keys. R drifts again after goodnight, M hushes sound.
// Dragging turns the ring nearest the pointer, and never turns it fast.

import { DRAG_SENSITIVITY, KEY_TURN_SPEED, RING_RADII } from './config.js';
import { dragTurnVelocity } from './rotation.js';

/** Which ring a pointer grab belongs to: the nearest ring radius. */
export function ringAtPoint(x, y, cx, cy, unit) {
  const distance = Math.hypot(x - cx, y - cy) / unit;
  let best = 0;
  let bestGap = Infinity;
  for (let i = 0; i < RING_RADII.length; i += 1) {
    const gap = Math.abs(distance - RING_RADII[i]);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  }
  return best;
}

/**
 * Pointer and keyboard state. `turns` is the per-ring target speed the
 * loop reads each frame; dragging writes one ring's slot while held.
 */
export function createInput() {
  return {
    turns: [0, 0, 0],
    selected: 0,
    dragging: -1,
    lastAngle: 0,
    lastX: 0,
    lastY: 0,
    restartRequested: false,
    muteRequested: false,
  };
}

function pointerAngle(x, y, cx, cy) {
  return Math.atan2(y - cy, x - cx);
}

/** A press begins: pick the nearest ring and remember where it started. */
export function pointerDown(input, x, y, cx, cy, unit) {
  input.dragging = ringAtPoint(x, y, cx, cy, unit);
  input.lastAngle = pointerAngle(x, y, cx, cy);
  input.lastX = x;
  input.lastY = y;
}

/** A drag moves: turn the grabbed ring by the pointer's travel, softly. */
export function pointerMove(input, x, y, cx, cy) {
  if (input.dragging < 0) return;
  const angle = pointerAngle(x, y, cx, cy);
  let delta = angle - input.lastAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  input.lastAngle = angle;
  const travel = (delta * 180) / Math.PI / DRAG_SENSITIVITY;
  input.turns[input.dragging] = dragTurnVelocity(travel, DRAG_SENSITIVITY);
  input.lastX = x;
  input.lastY = y;
}

/** A release ends the drag: the ring eases to a stop on its own. */
export function pointerUp(input) {
  if (input.dragging >= 0) input.turns[input.dragging] = 0;
  input.dragging = -1;
}

/** Keys: 1/2/3 pick a ring, arrows turn it, R restarts, M hushes. */
export function keyDown(input, key) {
  if (key === '1' || key === '2' || key === '3') {
    input.selected = Number(key) - 1;
    return;
  }
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
    input.turns[input.selected] = -KEY_TURN_SPEED;
  } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
    input.turns[input.selected] = KEY_TURN_SPEED;
  } else if (key === 'r' || key === 'R') {
    input.restartRequested = true;
  } else if (key === 'm' || key === 'M') {
    input.muteRequested = true;
  }
}

/** Keys: releasing an arrow lets the ring drift to a stop. */
export function keyUp(input, key) {
  if (key === 'ArrowLeft' || key === 'a' || key === 'A' || key === 'ArrowRight' || key === 'd' || key === 'D') {
    input.turns[input.selected] = 0;
  }
}
