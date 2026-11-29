// Lullock boot and loop: one slow rotating puzzle that dims and quiets,
// closing on a short breathing cue. Fixed-step puzzle updates, a capped
// frame delta, and staged screenshots behind ?shot= for the dossier.

import { BREATH_HOLD, BREATH_IN, BREATH_OUT } from './config.js';
import { createPuzzle, duskLevel, stepBreath, stepPuzzle } from './puzzle.js';
import { easeTurnVelocity } from './rotation.js';
import { drawBreathCue, drawGoodnight, drawScene, makeBackgroundStars } from './render.js';
import {
  createInput,
  keyDown,
  keyUp,
  pointerDown,
  pointerMove,
  pointerUp,
} from './input.js';
import { stageShot } from './shots.js';
import {
  createSoundWorld,
  ensureSound,
  followBreath,
  followDusk,
  playSettleChime,
  toggleMute,
} from './sound.js';
import { breathCycleSeconds } from './breath.js';

const STEP = 1 / 60;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

let puzzle = createPuzzle();
const input = createInput();
const sound = createSoundWorld();
const backgroundStars = makeBackgroundStars(70);
let lastStatus = '';
let frozen = false;

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function centre() {
  return [window.innerWidth / 2, window.innerHeight * 0.52, Math.min(window.innerWidth, window.innerHeight)];
}

function announce() {
  const text =
    puzzle.phase === 'puzzle'
      ? `${puzzle.settledCount} of 6 fireflies settled. The room dims as they settle.`
      : puzzle.phase === 'breath'
        ? 'All fireflies settled. Breathe with the circle.'
        : 'Goodnight. Press R to drift again.';
  if (text !== lastStatus) {
    statusLine.textContent = text;
    lastStatus = text;
  }
}

function restart() {
  puzzle = createPuzzle();
  input.turns = [0, 0, 0];
  input.restartRequested = false;
  lastStatus = '';
}

function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || STEP);
  frame.last = now;
  if (!frozen) {
    if (input.restartRequested) restart();
    if (input.muteRequested) {
      input.muteRequested = false;
      toggleMute(sound);
    }
    if (puzzle.phase === 'puzzle') {
      const settled = stepPuzzle(puzzle, dt, input.turns, easeTurnVelocity);
      for (const star of settled) playSettleChime(sound, star.note, duskLevel(puzzle));
      followDusk(sound, duskLevel(puzzle));
    } else if (puzzle.phase === 'breath') {
      stepBreath(puzzle, dt, breathCycleSeconds());
      followBreath(sound, puzzle.breathTime, duskLevel(puzzle));
    }
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  drawScene(ctx, width, height, puzzle, backgroundStars, puzzle.elapsed);
  if (puzzle.phase === 'breath') {
    drawBreathCue(ctx, width, height, puzzle, BREATH_IN, BREATH_HOLD, BREATH_OUT);
  } else if (puzzle.phase === 'goodnight') {
    drawGoodnight(ctx, width, height);
  }
  announce();
  requestAnimationFrame(frame);
}
frame.last = 0;

function firstGesture() {
  ensureSound(sound);
}

window.addEventListener('resize', resize);
canvas.addEventListener('pointerdown', (event) => {
  firstGesture();
  const [cx, cy, unit] = centre();
  pointerDown(input, event.clientX, event.clientY, cx, cy, unit);
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  if (input.dragging < 0) return;
  const [cx, cy] = centre();
  pointerMove(input, event.clientX, event.clientY, cx, cy);
});
canvas.addEventListener('pointerup', () => pointerUp(input));
canvas.addEventListener('pointercancel', () => pointerUp(input));
window.addEventListener('keydown', (event) => {
  firstGesture();
  if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  keyDown(input, event.key);
});
window.addEventListener('keyup', (event) => keyUp(input, event.key));

resize();
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  // Staged screenshots: freeze the staged state so the frame the browser
  // captures is exactly the state the autopilot reached, every time.
  frozen = true;
  stageShot(shot, puzzle);
}
requestAnimationFrame(frame);
