import { SHAPES, type Silhouette } from "./geometry";
import { lerp } from "./math";

export interface EyePose {
  /** Horizontal position relative to the face center. */
  x: number;
  y: number;
  /** Half width / half height of the eye. */
  rx: number;
  ry: number;
  /** Extra rotation in degrees. */
  tilt: number;
  /** 0 = rounded capsule eye, 1 = happy "^" eye. */
  caret: number;
  /** 1 = open, 0 = closed (blink). */
  open: number;
}

/** Everything needed to draw one frame of the character. All fields blend linearly. */
export interface Pose {
  /** Body offset and transform. */
  ox: number;
  oy: number;
  rot: number;
  sx: number;
  sy: number;
  s: number;
  /** Body opacity. */
  alpha: number;
  shape: Silhouette;
  /** Gaze: moves the face over the sphere (-1..1). */
  gx: number;
  gy: number;
  leftEye: EyePose;
  rightEye: EyePose;
  /** Cheek opacity. */
  cheeks: number;
  fuseRot: number;
  tipScale: number;
  tipAlpha: number;
  fuseAlpha: number;
  /** Angle of the cap/fuse over the body, degrees clockwise from the top. */
  fuseAngle: number;
  shadow: number;
  /** How much the eyes follow the pointer (0..1). */
  follow: number;
}

export const EYE_SPACING = 31;

export const eye = (overrides: Partial<EyePose> = {}): EyePose => ({
  x: 0,
  y: 0,
  rx: 12,
  ry: 24,
  tilt: 0,
  caret: 0,
  open: 1,
  ...overrides,
});

/** The signature "^" eye. */
export const happyEye = (overrides: Partial<EyePose> = {}): EyePose =>
  eye({ rx: 22, ry: 15, caret: 1, ...overrides });

export function createPose(overrides: Partial<Pose> = {}): Pose {
  return {
    ox: 0,
    oy: 0,
    rot: 0,
    sx: 1,
    sy: 1,
    s: 1,
    alpha: 1,
    shape: SHAPES.circle,
    gx: 0,
    gy: 0,
    leftEye: eye({ x: -EYE_SPACING }),
    rightEye: eye({ x: EYE_SPACING }),
    cheeks: 0.55,
    fuseRot: 0,
    tipScale: 1,
    tipAlpha: 1,
    fuseAlpha: 1,
    fuseAngle: 50,
    shadow: 1,
    follow: 0,
    ...overrides,
  };
}

const lerpEye = (a: EyePose, b: EyePose, t: number): EyePose => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  rx: lerp(a.rx, b.rx, t),
  ry: lerp(a.ry, b.ry, t),
  tilt: lerp(a.tilt, b.tilt, t),
  caret: lerp(a.caret, b.caret, t),
  open: lerp(a.open, b.open, t),
});

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    ox: lerp(a.ox, b.ox, t),
    oy: lerp(a.oy, b.oy, t),
    rot: lerp(a.rot, b.rot, t),
    sx: lerp(a.sx, b.sx, t),
    sy: lerp(a.sy, b.sy, t),
    s: lerp(a.s, b.s, t),
    alpha: lerp(a.alpha, b.alpha, t),
    shape: a.shape === b.shape ? a.shape : a.shape.map((r, i) => lerp(r, b.shape[i], t)),
    gx: lerp(a.gx, b.gx, t),
    gy: lerp(a.gy, b.gy, t),
    leftEye: lerpEye(a.leftEye, b.leftEye, t),
    rightEye: lerpEye(a.rightEye, b.rightEye, t),
    cheeks: lerp(a.cheeks, b.cheeks, t),
    fuseRot: lerp(a.fuseRot, b.fuseRot, t),
    tipScale: lerp(a.tipScale, b.tipScale, t),
    tipAlpha: lerp(a.tipAlpha, b.tipAlpha, t),
    fuseAlpha: lerp(a.fuseAlpha, b.fuseAlpha, t),
    fuseAngle: lerp(a.fuseAngle, b.fuseAngle, t),
    shadow: lerp(a.shadow, b.shadow, t),
    follow: lerp(a.follow, b.follow, t),
  };
}
