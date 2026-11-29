// Lullock tuning: one slow rotating puzzle in three concentric rings.
// Every number here is chosen for slowness: nothing in the game moves fast,
// flashes, or startles. Angles are in degrees, measured clockwise from up.

/** Gentlest turning speed while a key is held, degrees per second. */
export const KEY_TURN_SPEED = 5;
/** Fastest a ring may ever turn, degrees per second (drag included). */
export const MAX_TURN_SPEED = 8;
/** How quickly a ring's speed eases toward its target speed. */
export const TURN_EASE = 4.5;
/** How quickly a ring slows down once the player lets go. */
export const TURN_DAMPING = 3.0;
/** Drag sensitivity: degrees of ring turn per pixel of pointer travel. */
export const DRAG_SENSITIVITY = 0.12;
/** A star settles when it comes within this many degrees of its anchor. */
export const SETTLE_TOLERANCE = 5;
/** An anchor glows faintly when a star is within this many degrees. */
export const NEAR_TOLERANCE = 15;

/** Ring radii as fractions of the smaller canvas side. */
export const RING_RADII = [0.34, 0.25, 0.16];

/**
 * Each ring carries two firefly stars. A star rides its ring at `offset`
 * degrees; it settles when the ring turns it onto its `anchor`. The two
 * stars on a ring settle at different ring angles, so the session settles
 * one star at a time and the light dims in six small steps.
 */
export const RINGS = [
  {
    name: 'outer',
    stars: [
      { offset: 160, anchor: 20, note: 0 },
      { offset: 270, anchor: 200, note: 3 },
    ],
  },
  {
    name: 'middle',
    stars: [
      { offset: 40, anchor: 110, note: 1 },
      { offset: 190, anchor: 290, note: 4 },
    ],
  },
  {
    name: 'inner',
    stars: [
      { offset: 230, anchor: 320, note: 2 },
      { offset: 20, anchor: 140, note: 5 },
    ],
  },
];

/** Soft pentatonic chimes, one per settle in order: C5 D5 E5 G5 A5 C6. */
export const CHIME_FREQUENCIES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

/** The pad chord underneath everything: a soft C major seventh. */
export const PAD_FREQUENCIES = [261.63, 329.63, 392.0, 493.88];

/** Seconds for one breath: in, hold, out. Three breaths close the session. */
export const BREATH_IN = 4;
export const BREATH_HOLD = 1;
export const BREATH_OUT = 6;
export const BREATH_CYCLES = 3;

/** Palette: a calm, low-contrast dusk that stays readable as it darkens. */
export const PALETTE = {
  skyTopStart: '#3a2f52',
  skyBottomStart: '#6b5570',
  skyTopEnd: '#0b0817',
  skyBottomEnd: '#171126',
  ring: '#b8a8c8',
  ringFaint: '#7d7091',
  anchor: '#8f86a3',
  star: '#f5e6c8',
  starWarm: '#ffd9a0',
  caption: '#e8dff0',
  captionDim: '#a99bb8',
  breathCircle: '#cbb8dd',
};
