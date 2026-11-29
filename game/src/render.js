// Drawing: a soft dusk sky, three thin rings, firefly stars, and the
// closing breathing circle. Everything is drawn from the puzzle state, so a
// screenshot staged from that state is exactly what a player sees.

import { NEAR_TOLERANCE, PALETTE, RING_RADII } from './config.js';
import { duskLevel, nearestGap } from './puzzle.js';

/** Blend two hex colours by t (0 = first, 1 = second). */
export function blendHex(first, second, t) {
  const parse = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  const a = parse(first);
  const b = parse(second);
  const mix = a.map((value, i) => Math.round(value + (b[i] - value) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

/** Fixed background stars, placed once from a seeded shuffle — no clock. */
export function makeBackgroundStars(count) {
  const stars = [];
  let seed = 20261129;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < count; i += 1) {
    stars.push({ x: next(), y: next() * 0.72, size: 0.6 + next() * 1.4, phase: next() * Math.PI * 2 });
  }
  return stars;
}

function toRadians(degrees) {
  return ((degrees - 90) * Math.PI) / 180;
}

function pointOnRing(cx, cy, radius, degrees) {
  const a = toRadians(degrees);
  return [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius];
}

/** One firefly star: a soft four-point sparkle with a warm halo. */
function drawStar(ctx, x, y, size, glow, colour) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 4);
  halo.addColorStop(0, colour);
  halo.addColorStop(1, 'rgba(245,230,200,0)');
  ctx.globalAlpha = 0.25 + 0.55 * glow;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, size * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.ellipse(x, y, size * 0.26, size * 1.7, a, 0, Math.PI * 2);
  }
  ctx.fill();
  // A bright core, so the sparkle reads as a star and never as a mark.
  ctx.beginPath();
  ctx.arc(x, y, size * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawCaption(ctx, text, x, y, size, colour, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.globalAlpha = 1;
}

/**
 * Draw one frame. `time` is the puzzle's own elapsed time (frozen for
 * staged screenshots), so twinkle never depends on the wall clock.
 */
export function drawScene(ctx, width, height, puzzle, backgroundStars, time) {
  const dusk = duskLevel(puzzle);
  const cx = width / 2;
  const cy = height * 0.52;
  const unit = Math.min(width, height);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, blendHex(PALETTE.skyTopStart, PALETTE.skyTopEnd, dusk));
  sky.addColorStop(1, blendHex(PALETTE.skyBottomStart, PALETTE.skyBottomEnd, dusk));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Background stars brighten as the sky darkens, so the scene stays alive.
  for (const star of backgroundStars) {
    const twinkle = 0.5 + 0.5 * Math.sin(time * 0.4 + star.phase);
    ctx.globalAlpha = (0.12 + 0.5 * dusk) * (0.4 + 0.6 * twinkle);
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A faint moon that never moves: the still point of the puzzle.
  const moonGlow = ctx.createRadialGradient(
    width * 0.86, height * 0.14, 0,
    width * 0.86, height * 0.14, unit * 0.09,
  );
  moonGlow.addColorStop(0, 'rgba(245,230,200,0.25)');
  moonGlow.addColorStop(1, 'rgba(245,230,200,0)');
  ctx.globalAlpha = 0.8 - 0.4 * dusk;
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(width * 0.86, height * 0.14, unit * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.5 - 0.25 * dusk;
  ctx.fillStyle = PALETTE.star;
  ctx.beginPath();
  ctx.arc(width * 0.86, height * 0.14, unit * 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Rings, anchors and stars.
  for (let r = 0; r < puzzle.rings.length; r += 1) {
    const ring = puzzle.rings[r];
    const radius = RING_RADII[r] * unit;
    ctx.strokeStyle = blendHex(PALETTE.ring, PALETTE.ringFaint, dusk);
    ctx.globalAlpha = 0.55 - 0.2 * dusk;
    ctx.lineWidth = Math.max(1, unit * 0.0016);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const near = nearestGap(puzzle, r);
    for (const star of ring.stars) {
      const [ax, ay] = pointOnRing(cx, cy, radius, star.anchor);
      ctx.globalAlpha = near <= NEAR_TOLERANCE ? 0.75 : 0.35;
      ctx.strokeStyle = PALETTE.anchor;
      ctx.lineWidth = Math.max(1, unit * 0.0012);
      ctx.beginPath();
      ctx.arc(ax, ay, unit * 0.012, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = PALETTE.anchor;
      ctx.beginPath();
      ctx.arc(ax, ay, unit * 0.0035, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const star of ring.stars) {
      const at = star.settled ? star.anchor : (ring.angle + star.offset + 360) % 360;
      const [sx, sy] = pointOnRing(cx, cy, radius, at);
      const glow = star.settled ? 0.6 + 0.4 * star.settleGlow : 0.35;
      drawStar(ctx, sx, sy, unit * 0.011, glow, star.settled ? PALETTE.starWarm : PALETTE.star);
    }
  }

  // Vignette deepens with dusk: the room itself dims around the puzzle.
  const vignette = ctx.createRadialGradient(cx, cy, unit * 0.2, cx, cy, unit * 0.62);
  vignette.addColorStop(0, 'rgba(5,3,12,0)');
  vignette.addColorStop(1, `rgba(5,3,12,${0.25 + 0.45 * dusk})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  // Captions: the title, six dots for the six stars beneath it (clear of
  // the rings), and one gentle hint near the bottom of the screen.
  drawCaption(ctx, 'Lullock', cx, height * 0.09, Math.round(unit * 0.052), PALETTE.caption, 0.92 - 0.25 * dusk);
  for (let i = 0; i < 6; i += 1) {
    ctx.globalAlpha = 0.85 - 0.3 * dusk;
    ctx.fillStyle = i < puzzle.settledCount ? PALETTE.starWarm : PALETTE.captionDim;
    ctx.beginPath();
    ctx.arc(cx + (i - 2.5) * unit * 0.028, height * 0.155, unit * 0.006, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const hint =
    puzzle.phase === 'puzzle'
      ? puzzle.settledCount === 0
        ? 'drag a ring, slowly — or hold ← → with 1 · 2 · 3'
        : puzzle.settledCount < 6
          ? 'the light softens as each firefly settles'
          : ''
      : '';
  if (hint) drawCaption(ctx, hint, cx, height * 0.9, Math.round(unit * 0.024), PALETTE.captionDim, 0.8 - 0.3 * dusk);
}

/**
 * The closing breathing cue: one circle swelling and shrinking on slow
 * breaths, with the words to follow. `breathTime` is puzzle-owned time.
 */
export function drawBreathCue(ctx, width, height, puzzle, breathIn, breathHold, breathOut) {
  const dusk = duskLevel(puzzle);
  const cx = width / 2;
  const cy = height * 0.48;
  const unit = Math.min(width, height);
  const cycle = breathIn + breathHold + breathOut;
  const t = puzzle.breathTime % cycle;
  let scale;
  let words;
  if (t < breathIn) {
    scale = 0.62 + 0.38 * (t / breathIn);
    words = 'breathe in…';
  } else if (t < breathIn + breathHold) {
    scale = 1;
    words = 'hold…';
  } else {
    scale = 1 - 0.38 * ((t - breathIn - breathHold) / breathOut);
    words = 'breathe out…';
  }
  const ease = scale * scale * (3 - 2 * scale);
  const radius = unit * 0.16 * (0.7 + 0.3 * ease);
  ctx.globalAlpha = 0.09 + 0.06 * dusk;
  ctx.fillStyle = PALETTE.breathCircle;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = PALETTE.breathCircle;
  ctx.lineWidth = Math.max(1.5, unit * 0.002);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawCaption(ctx, words, cx, cy + unit * 0.24, Math.round(unit * 0.042), PALETTE.caption, 0.92);
  drawCaption(
    ctx,
    `breath ${Math.min(puzzle.breathsDone + 1, 3)} of 3`,
    cx,
    cy + unit * 0.31,
    Math.round(unit * 0.02),
    PALETTE.captionDim,
    0.75,
  );
}

/** The goodnight screen after the last breath. */
export function drawGoodnight(ctx, width, height) {
  const cx = width / 2;
  const cy = height * 0.48;
  const unit = Math.min(width, height);
  drawCaption(ctx, 'goodnight', cx, cy, Math.round(unit * 0.055), PALETTE.caption, 0.95);
  drawCaption(ctx, 'press R to drift again', cx, cy + unit * 0.09, Math.round(unit * 0.022), PALETTE.captionDim, 0.7);
}
