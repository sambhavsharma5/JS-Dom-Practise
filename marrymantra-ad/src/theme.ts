import {Easing} from 'remotion';

export const C = {
  ivory: '#FFF8EA',
  goldHi: '#FFF1C4',
  gold: '#EBC46F',
  goldLo: '#A9741F',
  maroon: '#3B0715',
  ink: '#2A1613',
  inkSoft: '#6A4A3C',
  stamp: '#B3161F',
  emerald: '#0E7A4A',
  emeraldLo: '#063F28',
  glow: '#39E58C',
  crimson: '#A5121E',
} as const;

export const F = {
  display: "'Playfair Display Variable'",
  body: "'Figtree Variable'",
  ui: "'Inter Variable'",
} as const;

export const GOLD_TEXT =
  'linear-gradient(176deg,#FFF6D6 8%,#F7DC96 30%,#DDA94A 52%,#F6DB95 66%,#B97F26 92%)';

/** Springs by physical weight, so paper, card stock, glass and metal move differently. */
export const SPR = {
  paper: {mass: 0.7, damping: 15, stiffness: 150},
  heavyCard: {mass: 1.25, damping: 17, stiffness: 190},
  stamp: {mass: 0.55, damping: 12, stiffness: 420},
  phone: {mass: 1.6, damping: 24, stiffness: 120},
  bubble: {mass: 0.6, damping: 14, stiffness: 230},
  type: {mass: 0.8, damping: 19, stiffness: 170},
  drum: {mass: 1, damping: 16, stiffness: 120},
} as const;

export const E = {
  settle: Easing.bezier(0.22, 1, 0.36, 1),
  drop: Easing.bezier(0.55, 0.02, 0.9, 0.42),
  exit: Easing.bezier(0.7, 0, 0.84, 0),
  glide: Easing.bezier(0.45, 0.05, 0.2, 1),
  soft: Easing.inOut(Easing.sin),
  door: Easing.bezier(0.5, 0.04, 0.78, 0.86),
} as const;
