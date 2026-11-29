// The puzzle itself: three rings, six firefly stars, six anchors.
// A star rides its ring until the player turns it onto its anchor, where it
// settles for good with a soft glow. Settling is the only progress the game
// keeps: no score, no timer, no fail state. Dusk is the share settled.

import {
  BREATH_CYCLES,
  RINGS,
  SETTLE_TOLERANCE,
} from './config.js';

/** Smallest signed gap between two angles, in degrees, in (-180, 180]. */
export function angleGap(from, to) {
  let gap = (to - from) % 360;
  if (gap > 180) gap -= 360;
  if (gap <= -180) gap += 360;
  return gap;
}

/** A fresh puzzle: every ring at rest, every star still riding. */
export function createPuzzle() {
  return {
    rings: RINGS.map((ring) => ({
      name: ring.name,
      angle: 0,
      velocity: 0,
      stars: ring.stars.map((star) => ({
        offset: star.offset,
        anchor: star.anchor,
        note: star.note,
        settled: false,
        settleGlow: 0,
      })),
    })),
    settledCount: 0,
    phase: 'puzzle',
    breathTime: 0,
    breathsDone: 0,
    elapsed: 0,
  };
}

/** How far the light has dimmed: the share of stars settled, eased. */
export function duskLevel(puzzle) {
  return puzzle.settledCount / 6;
}

/**
 * Advance the puzzle one fixed step. `turns` holds a target turning speed
 * per ring in degrees per second (0 when the player is not turning it).
 * Returns the stars that settled on this step, in settle order, so the
 * caller can chime them. Nothing here reads the clock or the network.
 */
export function stepPuzzle(puzzle, dt, turns, easeVelocity) {
  const settled = [];
  if (puzzle.phase !== 'puzzle') return settled;
  puzzle.elapsed += dt;
  for (let r = 0; r < puzzle.rings.length; r += 1) {
    const ring = puzzle.rings[r];
    ring.angle = (ring.angle + ring.velocity * dt + 360) % 360;
    ring.velocity = easeVelocity(ring.velocity, turns[r] || 0, dt);
    for (const star of ring.stars) {
      if (star.settled) {
        star.settleGlow = Math.min(1, star.settleGlow + dt * 0.5);
        continue;
      }
      const at = (ring.angle + star.offset + 360) % 360;
      if (Math.abs(angleGap(at, star.anchor)) <= SETTLE_TOLERANCE) {
        star.settled = true;
        star.settleGlow = 0.2;
        puzzle.settledCount += 1;
        settled.push(star);
      }
    }
  }
  if (puzzle.settledCount >= 6) {
    puzzle.phase = 'breath';
    puzzle.breathTime = 0;
    puzzle.breathsDone = 0;
  }
  return settled;
}

/** Advance the closing breathing cue; returns true when it is complete. */
export function stepBreath(puzzle, dt, cycleSeconds) {
  if (puzzle.phase !== 'breath') return false;
  puzzle.breathTime += dt;
  puzzle.breathsDone = Math.floor(puzzle.breathTime / cycleSeconds);
  if (puzzle.breathsDone >= BREATH_CYCLES) {
    puzzle.phase = 'goodnight';
    return true;
  }
  return false;
}

/** The star nearest its anchor on a ring, for the faint guide glow. */
export function nearestGap(puzzle, ringIndex) {
  const ring = puzzle.rings[ringIndex];
  let best = 180;
  for (const star of ring.stars) {
    if (star.settled) continue;
    const at = (ring.angle + star.offset + 360) % 360;
    best = Math.min(best, Math.abs(angleGap(at, star.anchor)));
  }
  return best;
}
