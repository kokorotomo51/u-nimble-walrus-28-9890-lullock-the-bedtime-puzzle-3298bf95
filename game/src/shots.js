// Screenshot scenes behind ?shot=start|mid|dim|breath. Each one plays the
// real puzzle forward from a fresh state for fixed steps, steered by a
// gentle autopilot that turns one ring at a time toward its next unsettled
// star, so every frame is what a short session really looks like and the
// same shot always gives the same frame. No clock, no randomness.

import { KEY_TURN_SPEED } from './config.js';
import { angleGap, createPuzzle, stepPuzzle } from './puzzle.js';
import { easeTurnVelocity } from './rotation.js';

const STEP = 1 / 60;
const MAX_STEPS = 200000;

/** The ring angle that would settle a star, from its offset and anchor. */
function settleAngle(star) {
  return (star.anchor - star.offset + 360) % 360;
}

/** Turn rings, one at a time, until `count` stars have settled. */
function settleUpTo(puzzle, count) {
  let steps = 0;
  while (puzzle.settledCount < count && steps < MAX_STEPS) {
    const turns = [0, 0, 0];
    let moved = false;
    for (let r = 0; r < puzzle.rings.length; r += 1) {
      const ring = puzzle.rings[r];
      const star = ring.stars.find((s) => !s.settled);
      if (!star) continue;
      const gap = angleGap(ring.angle, settleAngle(star));
      turns[r] = Math.abs(gap) < 0.5 ? 0 : Math.sign(gap) * KEY_TURN_SPEED;
      moved = true;
      break;
    }
    if (!moved) break;
    stepPuzzle(puzzle, STEP, turns, easeTurnVelocity);
    steps += 1;
  }
}

/**
 * Set `puzzle` to the named scene and return the screen to draw:
 * start (fresh ring), mid (three stars settled, half dimmed),
 * dim (five settled, nearly dark), breath (all settled, mid-in-breath).
 */
export function stageShot(name, puzzle) {
  const fresh = createPuzzle();
  puzzle.rings = fresh.rings;
  puzzle.settledCount = fresh.settledCount;
  puzzle.phase = fresh.phase;
  puzzle.breathTime = fresh.breathTime;
  puzzle.breathsDone = fresh.breathsDone;
  puzzle.elapsed = fresh.elapsed;
  if (name === 'mid') {
    settleUpTo(puzzle, 3);
  } else if (name === 'dim') {
    settleUpTo(puzzle, 5);
  } else if (name === 'breath') {
    settleUpTo(puzzle, 6);
    puzzle.phase = 'breath';
    puzzle.breathTime = 2.0;
    puzzle.breathsDone = 0;
  } else {
    for (let i = 0; i < 30; i += 1) stepPuzzle(puzzle, STEP, [0, 0, 0], easeTurnVelocity);
  }
  return puzzle;
}
