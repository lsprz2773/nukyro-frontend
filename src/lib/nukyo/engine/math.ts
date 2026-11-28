export const TAU = Math.PI * 2;

export const clamp = (value: number, min = 0, max = 1): number =>
  value < min ? min : value > max ? max : value;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export type Easing = (t: number) => number;

export const easeOutCubic: Easing = (t) => 1 - (1 - clamp(t)) ** 3;

/** Overshoots before settling; used for small "pop" effects. */
export const easeOutBack: Easing = (t) => {
  const x = clamp(t);
  const c = 1.9;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};

/**
 * Smootherstep: zero velocity and zero acceleration at both ends.
 * Used for state transitions so a new blend never introduces a jolt.
 */
export const smootherstep: Easing = (t) => {
  const x = clamp(t);
  return x * x * x * (x * (6 * x - 15) + 10);
};

/** Periodic 1D noise: loops seamlessly every `period` seconds. */
export function loopNoise(t: number, period: number, seed = 0): number {
  const p = (t / period) * TAU;
  return (
    0.55 * Math.sin(p + seed) +
    0.3 * Math.sin(2 * p + seed * 1.7 + 1.1) +
    0.15 * Math.sin(3 * p + seed * 2.3 + 2.4)
  );
}

/** Deterministic PRNG (mulberry32): same sequence on every call with the same seed. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rounds to 2 decimals to keep generated SVG attributes short. */
export const round2 = (value: number): number => Math.round(value * 100) / 100;
