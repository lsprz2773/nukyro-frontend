import { TAU, lerp } from "./math";

/** Size of the SVG viewBox (square). */
export const VIEWBOX = 400;
/** Center of the body inside the viewBox. */
export const CENTER = { x: 200, y: 238 } as const;
/** Body radius in viewBox units. */
export const RADIUS = 118;
/**
 * Every silhouette is sampled at the same angles, so morphing between two
 * shapes is a plain interpolation of radii.
 */
export const PROFILE_SAMPLES = 64;

/** Radii (in units of RADIUS) sampled clockwise starting at the top. */
export type Silhouette = readonly number[];

const smooth = (radii: number[]): number[] =>
  radii.map(
    (_, i) =>
      (radii[(i + PROFILE_SAMPLES - 1) % PROFILE_SAMPLES] + 2 * radii[i] + radii[(i + 1) % PROFILE_SAMPLES]) / 4,
  );

const sampleProfile = (fn: (angle: number) => number): number[] =>
  Array.from({ length: PROFILE_SAMPLES }, (_, i) => fn((i / PROFILE_SAMPLES) * TAU));

function hexagonProfile(): number[] {
  let radii = sampleProfile((angle) => {
    const local = angle % (TAU / 6);
    return ((0.93 / Math.cos(local - Math.PI / 6)) * Math.cos(Math.PI / 6)) * 1.07;
  });
  for (let pass = 0; pass < 3; pass++) radii = smooth(radii);
  return radii;
}

export const SHAPES = {
  circle: sampleProfile(() => 1),
  egg: sampleProfile((a) => 1 + 0.17 * Math.cos(a) - 0.06 * Math.cos(2 * a) - 0.05),
  hexagon: hexagonProfile(),
} as const satisfies Record<string, Silhouette>;

/** Radius of a silhouette at `angle` (radians, clockwise from the top). */
export function radiusAt(shape: Silhouette, angle: number): number {
  const x = ((((angle / TAU) % 1) + 1) % 1) * PROFILE_SAMPLES;
  const i = Math.floor(x);
  return lerp(shape[i % PROFILE_SAMPLES], shape[(i + 1) % PROFILE_SAMPLES], x - i);
}

/** Closed SVG path for a silhouette, centered on the origin. */
export function silhouettePath(shape: Silhouette, radius = RADIUS): string {
  let d = "";
  for (let i = 0; i < PROFILE_SAMPLES; i++) {
    const angle = (i / PROFILE_SAMPLES) * TAU;
    const r = shape[i] * radius;
    const x = Math.round(Math.sin(angle) * r * 100) / 100;
    const y = Math.round(-Math.cos(angle) * r * 100) / 100;
    d += `${i ? "L" : "M"}${x} ${y}`;
  }
  return `${d}Z`;
}
