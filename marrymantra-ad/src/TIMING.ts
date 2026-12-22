/**
 * Single source of truth for picture AND sound.
 * Every scene reads its frames from here and AudioTimeline.tsx maps its foley
 * onto the very same constants, so a hit can never drift away from its sound.
 *
 * Grid: the music bed runs at 117.45 BPM -> one beat = 15.33 frames @30fps.
 * BEAT[n] holds the measured beat frames; story hits sit on them.
 */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 540;

export const BEAT = [
  2, 17, 32, 47, 63, 78, 93, 108, 123, 139, 154, 169, 185, 200, 215, 231, 246, 261, 277, 291, 307,
  322, 337, 352, 368, 383, 399, 415, 429, 445, 460, 474, 490, 505, 520, 536,
] as const;

/** Reels / Shorts UI: keep every key element inside this box. */
export const SAFE = {left: 64, right: 929, top: 250, bottom: 1498} as const;
export const SAFE_CX = (SAFE.left + SAFE.right) / 2;

// ---------------------------------------------------------------- Scene 1
export const S1 = {
  from: 0,
  to: BEAT[6], // hard cut hidden under the lens petal
  rackFocus: [0, 13],
  line1: -9, // already risen on frame 0: the cover frame carries the hook
  priceA: 1,
  priceAPulse: 40, // VO "saade nau"
  sheenA: [38, 60],
  roll: 69, // VO "ya..."
  priceBLand: BEAT[5],
  sheenB: [78, 93],
  wipe: [84, BEAT[6], 99], // enters, covers lens, clears
} as const;

// ---------------------------------------------------------------- Scene 2
export const S2 = {
  from: BEAT[6],
  to: BEAT[15],
  headA: 87, // rises behind the lens petal, fully set when it clears; "Same hall."
  headB: BEAT[9] - 3, // "Alag rate?"
  slip1: {in: 100, land: 111},
  slip2: {in: 114, land: 125},
  roll1: BEAT[9], // 9,50,000 -> 8,75,000
  roll1Len: 17,
  stamp1: BEAT[11],
  stamp2: BEAT[12],
  slip3: {in: 191, land: BEAT[13]},
  roll2: BEAT[13],
  roll2Len: 15,
  lock: BEAT[14],
  savedTag: 207,
  whip: [226, 238], // S2 leaves, S3 arrives; cut in the middle
} as const;

// ---------------------------------------------------------------- Scene 3
export const S3 = {
  from: BEAT[15],
  to: BEAT[23],
  phoneIn: 231,
  phoneSettle: 252,
  head: 238,
  headOut: 293,
  sendTap: 257,
  bubbleOut: 259,
  bubbleLand: BEAT[17] + 5,
  delivered: 270,
  read: BEAT[18],
  typing: [BEAT[18], 301],
  offer: 302,
  offerLand: BEAT[20],
  priceLock: 311,
  push: [272, 344],
  shimmer: [BEAT[21], 340],
} as const;

// ---------------------------------------------------------------- Scene 4
export const S4 = {
  from: 340, // card is still off-lens, overlaps S3
  cover: 346, // card fills the lens
  land: BEAT[23],
  textIn: 346,
  dim: [364, 375], // exposure drops so the seam light can read
  crack: 374, // latch gives, first light in the seam
  swing: BEAT[25] - 1,
  open: 412,
  handover: 414, // aperture == full frame
} as const;

// ---------------------------------------------------------------- Scene 5
export const S5 = {
  from: S4.handover,
  plateStart: 366, // courtyard clip frame 0, already rolling behind the doors
  rack: [404, 424],
  logo: 409,
  line1: 413,
  line2: 451, // VO "MarryMantra se baat karo"
  cta: 452,
  ctaLand: BEAT[30],
  sweep: [466, 492],
  price: BEAT[32] - 3, // VO "Best price pakka"
  tap: BEAT[33],
  pulse2: BEAT[34],
  to: DURATION,
} as const;

// ---------------------------------------------------------------- Voice-over
// frame = where the phrase file starts; len = audible frames (for ducking)
export const VO = [
  {file: 'vo_p1', at: 1, len: 32},
  {file: 'vo_p2', at: 35, len: 37},
  {file: 'vo_p3', at: 72, len: 40},
  {file: 'vo_p4a', at: 113, len: 23},
  {file: 'vo_p4b', at: 139, len: 21},
  {file: 'vo_p5', at: 167, len: 45},
  {file: 'vo_p6', at: 223, len: 60},
  {file: 'vo_p7', at: 283, len: 88},
  {file: 'vo_p8a', at: 405, len: 46},
  {file: 'vo_p8b', at: 453, len: 33},
  {file: 'vo_p9', at: 487, len: 52},
] as const;
