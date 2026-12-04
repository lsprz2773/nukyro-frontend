import { PALETTE, dot, exclamation, glyph, ringHalf, sparkle, type DecorMarkup } from "./decor";
import { CENTER as C, RADIUS as R, SHAPES } from "./geometry";
import { TAU, clamp, createRng, easeOutBack, easeOutCubic, loopNoise, round2 as f } from "./math";
import { EYE_SPACING as E, createPose, eye, happyEye, type Pose } from "./pose";

/** Output of a state for a given local time. */
export interface StateFrame {
  pose: Pose;
  /** Decorations drawn behind the body. */
  back: DecorMarkup;
  /** Decorations drawn in front of the body. */
  front: DecorMarkup;
}

export interface StateDefinition {
  /** Human readable name (used by the playground). */
  label: string;
  /** Length of one loop, in seconds. Every state can be held indefinitely. */
  loop: number;
  /** Duration of the blend into this state, in seconds. */
  blendIn: number;
  /** Pure function of the time (seconds) elapsed since the state started. */
  frame(t: number): StateFrame;
}

const { sin, cos, abs, max, min, exp, PI } = Math;

/** Closes both eyes briefly around each time in `times`. */
function blink(t: number, times: readonly number[], width = 0.14): number {
  let open = 1;
  for (const at of times) {
    const d = abs(t - at);
    if (d < width) open = min(open, 0.08 + 0.92 * (d / width) ** 2);
  }
  return open;
}

/** Pulse travelling across three dots, left to right. */
function dotPulse(t: number, index: number): number {
  const u = (((t * 1.2 - index * 0.18) % 1) + 1) % 1;
  return u < 0.5 ? sin(u * 2 * PI) : 0;
}

const only = (pose: Pose, front: DecorMarkup = "", back: DecorMarkup = ""): StateFrame => ({ pose, front, back });

export const NUKYO_STATES = [
  "idle",
  "thinking",
  "wink",
  "wide",
  "alert",
  "notify",
  "exclaim",
  "sleep",
  "egg",
  "hexagon",
  "play",
  "orbit",
  "burst",
  "comet",
] as const;

export type NukyoState = (typeof NUKYO_STATES)[number];

export const isNukyoState = (value: unknown): value is NukyoState =>
  typeof value === "string" && (NUKYO_STATES as readonly string[]).includes(value);

/*
 * Decorations that sit next to the body stay on the left side: the cap and
 * the fuse live on the upper right.
 */
export const STATES: Record<NukyoState, StateDefinition> = {
  idle: {
    label: "Idle",
    loop: 2.4,
    blendIn: 0.45,
    frame(t) {
      const breath = sin((t / 2.4) * TAU);
      const open = blink(t % 2.4, [1.6]);
      return only(
        createPose({
          oy: -7 * breath,
          sy: 1 + 0.012 * breath,
          sx: 1 - 0.01 * breath,
          rot: 2 * loopNoise(t, 2.4),
          gx: 0.25 * loopNoise(t, 2.4, 1),
          gy: 0.1 * loopNoise(t, 2.4, 2),
          leftEye: happyEye({ x: -E, open }),
          rightEye: happyEye({ x: E, open }),
          tipScale: 1 + 0.15 * sin((t * TAU) / 1.2),
          shadow: 1 - 0.1 * breath,
          follow: 1,
        }),
      );
    },
  },

  thinking: {
    label: "Thinking",
    loop: 2.6,
    blendIn: 0.4,
    frame(t) {
      const sway = sin((t / 2.6) * TAU);
      const bubbles = [0, 1, 2]
        .map((i) => {
          const p = dotPulse(t, i);
          return dot(C.x - 100 - i * 22, C.y - R - 10 - i * 7, 5 + 4 * p, PALETTE.violet, 0.5 + 0.5 * p);
        })
        .join("");
      return only(
        createPose({
          rot: 5 * sway,
          oy: -4,
          gx: 0.55 * sway,
          gy: -0.55,
          leftEye: eye({ x: -E, rx: 11, ry: 11 }),
          rightEye: eye({ x: E, rx: 11, ry: 11 }),
          tipScale: 1 + 0.4 * sin((t * TAU) / 0.5),
          cheeks: 0.3,
        }),
        bubbles,
      );
    },
  },

  wink: {
    label: "Wink",
    loop: 1.6,
    blendIn: 0.3,
    frame(t) {
      const u = clamp(((t % 1.6) - 0.35) / 0.9);
      const w = sin(u * PI);
      return only(
        createPose({
          rot: -8 * easeOutCubic(w),
          oy: -5 * w,
          gx: 0.1 * w,
          leftEye: happyEye({ x: -E }),
          rightEye: happyEye({ x: E, open: 1 - 0.9 * clamp(w * 3), ry: 14 }),
          cheeks: 0.7,
          tipScale: 1 + 0.5 * w,
        }),
        sparkle(C.x + R * 1.05, C.y - R * 0.3, 1.4 * w, PALETTE.gold, w, t * 60) +
          sparkle(C.x + R * 1.25, C.y - R * 0.05, 0.8 * w, PALETTE.cyan, w, -t * 50),
      );
    },
  },

  wide: {
    label: "Wide eyes",
    loop: 1.8,
    blendIn: 0.55,
    frame(t) {
      const p = easeOutCubic(t / 0.2);
      const pop = 1 + 0.14 * sin(clamp(t / 0.45) * PI);
      const wave = easeOutCubic(t / 0.7);
      const r = R * (1.1 + 0.5 * wave);
      const o = 0.6 * (1 - wave);
      return only(
        createPose({
          s: pop,
          oy: -4 * sin((t / 1.8) * TAU),
          gx: 0.1 * loopNoise(t, 1.8),
          leftEye: eye({ x: -E, rx: 15 + 5 * p, ry: 24 + 14 * p }),
          rightEye: eye({ x: E, rx: 15 + 5 * p, ry: 24 + 14 * p }),
          cheeks: 0.2,
          tipScale: 1.5,
        }),
        ringHalf(C.x, C.y, r, r, 0, 3, PALETTE.violet, o, "back") +
          ringHalf(C.x, C.y, r, r, 0, 3, PALETTE.violet, o, "front"),
      );
    },
  },

  alert: {
    label: "Alert",
    loop: 2.4,
    blendIn: 0.45,
    frame(time) {
      const t = time % 2.4;
      const shake = t < 1.6 ? sin(t * TAU * 7) * (1 - clamp((t - 1.2) / 0.4)) : 0;
      const pop = easeOutBack(t / 0.3);
      return only(
        createPose({
          ox: 6 * shake,
          rot: 2 * shake,
          oy: -4,
          leftEye: eye({ x: -E, rx: 14, ry: 30 }),
          rightEye: eye({ x: E, rx: 14, ry: 30 }),
          cheeks: 0.15,
          tipScale: 1.4 + 0.4 * sin((t * TAU) / 0.3),
        }),
        exclamation(
          C.x - R * 1.08,
          C.y - R * 0.75 + (t > 1.6 ? -(t - 1.6) * 20 : 0),
          clamp(pop, 0, 1.4) * 1.05,
          t > 1.6 ? clamp(1 - (t - 1.6) / 0.6) : 1,
          12 * sin(t * TAU * 3.5) * (1 - clamp(t / 1.6)),
        ),
      );
    },
  },

  notify: {
    label: "Notification",
    loop: 2.2,
    blendIn: 0.5,
    frame(t) {
      const pop = easeOutBack((t - 0.2) / 0.5);
      const look = clamp((t - 0.2) / 0.5);
      const wobble = t > 0.6 ? sin((t - 0.6) * TAU * 2.2) * exp(-(t - 0.6) * 2) : 0;
      const badge =
        pop > 0
          ? `<g transform="translate(${f(C.x - R * 0.88)} ${f(C.y - R * 0.82)}) scale(${f(max(pop, 0) * (1 + 0.07 * wobble))})"><circle r="27" fill="#fff" opacity=".95"/><circle r="22" fill="${PALETTE.red}"/></g>`
          : "";
      return only(
        createPose({
          rot: -4 * sin(clamp(t / 0.5) * PI) + wobble * 4,
          gx: -0.5 * look,
          gy: -0.3 * look,
          oy: -6 * sin(clamp((t - 0.2) / 0.4) * PI) - (t > 1 ? 3 * sin(((t - 1) / 2.2) * TAU) : 0),
          leftEye: happyEye({ x: -E, ry: 14 }),
          rightEye: happyEye({ x: E, ry: 14 }),
          cheeks: 0.7,
        }),
        badge,
      );
    },
  },

  exclaim: {
    label: "Exclamation",
    loop: 2,
    blendIn: 0.45,
    frame(t) {
      const local = t % 2;
      const jump = sin(clamp(local / 0.5) * PI);
      const land = local > 0.5 && local < 0.7 ? -0.12 * sin(((local - 0.5) / 0.2) * PI) : 0;
      const pop = easeOutBack((t - 0.1) / 0.4);
      const bubble =
        pop > 0
          ? `<g transform="translate(${f(C.x - R * 1.12)} ${f(C.y - R * 1.2)}) scale(${f(max(pop, 0))}) rotate(${f(8 * sin(t * 7))})"><path d="M-34 -34 H34 Q46 -34 46 -22 V30 Q46 42 34 42 H18 L6 62 L-4 42 H-34 Q-46 42 -46 30 V-22 Q-46 -34 -34 -34Z" fill="#fff" stroke="#d9d0ff" stroke-width="3"/>${exclamation(0, 8, 0.62, 1, 0, PALETTE.red)}</g>`
          : "";
      return only(
        createPose({
          oy: -48 * jump,
          sx: 1 - 0.08 * jump,
          sy: 1 + 0.1 * jump + land,
          leftEye: eye({ x: -E, rx: 12, ry: 28 }),
          rightEye: eye({ x: E, rx: 12, ry: 28 }),
          gy: -0.2,
          cheeks: 0.15,
          tipScale: 1.6,
        }),
        bubble,
      );
    },
  },

  sleep: {
    label: "Sleep",
    loop: 2.4,
    blendIn: 0.5,
    frame(t) {
      const breath = sin((t / 2.4) * TAU);
      const zs = [0, 1, 2]
        .map((i) => {
          const u = (t / 2.4 + i / 3) % 1;
          return glyph(C.x - R * 0.9 - u * 40, C.y - R * 0.6 - u * 70, 16 + u * 18, "z", PALETTE.violet, sin(u * PI) * 0.9, u * 20);
        })
        .join("");
      return only(
        createPose({
          oy: 14 + 4 * breath,
          sy: 1 + 0.035 * breath,
          sx: 1 - 0.02 * breath,
          rot: -10,
          gy: 0.35,
          gx: -0.1,
          leftEye: eye({ x: -E, rx: 20, ry: 3.5 }),
          rightEye: eye({ x: E, rx: 20, ry: 3.5 }),
          cheeks: 0.8,
          tipScale: 0.55,
          tipAlpha: 0.35,
          shadow: 1.1,
        }),
        zs,
      );
    },
  },

  egg: {
    label: "Egg",
    loop: 2,
    blendIn: 0.4,
    frame(t) {
      const u = clamp(t / 1.5);
      const local = t % 2;
      // 2.5 Hz wobble: exactly 5 swings per loop, so it can be held forever.
      const wobble = sin(t * TAU * 2.5) * (0.4 + u * 7);
      const sparks =
        t > 1.25
          ? sparkle(C.x - R * 0.9, C.y - R * 0.6, 1.2 * sin(clamp((local - 1.25) / 0.5) * PI), PALETTE.gold, 1, local * 40) +
            sparkle(C.x - R * 0.25, C.y - R * 1.2, 0.9 * sin(clamp((local - 1.3) / 0.5) * PI), PALETTE.cyan, 1, -local * 50)
          : "";
      return only(
        createPose({
          shape: SHAPES.egg,
          rot: wobble,
          oy: 4,
          leftEye: eye({ x: -26, rx: 10, ry: 10 }),
          rightEye: eye({ x: 26, rx: 10, ry: 10 }),
          gy: 0.1,
          cheeks: 0.4,
          fuseAngle: 58,
        }),
        sparks,
      );
    },
  },

  hexagon: {
    label: "Hexagon",
    loop: 1.6,
    blendIn: 0.4,
    frame(t) {
      return only(
        createPose({
          shape: SHAPES.hexagon,
          rot: 30 * sin((t / 1.6) * TAU),
          leftEye: eye({ x: -E, rx: 20, ry: 6, tilt: -8 }),
          rightEye: eye({ x: E, rx: 20, ry: 6, tilt: 8 }),
          cheeks: 0.3,
          tipScale: 1.2,
        }),
      );
    },
  },

  play: {
    label: "Play",
    loop: 2,
    blendIn: 0.5,
    frame(t) {
      const u = (t / 0.8) % 1;
      const height = abs(sin(u * PI));
      const squash = max(0, 1 - min(u, 1 - u) / 0.1) ** 2 * (t > 0.1 ? 1 : 0);
      const notes = ["♪", "♫"]
        .map((note, i) => {
          const v = (t / 2 + i * 0.5) % 1;
          const side = i ? -1 : 1;
          return glyph(C.x + side * R * (1.1 + v * 0.2), C.y + R * 0.1 - v * 70, 30, note, i ? PALETTE.pink : PALETTE.cyan, sin(v * PI), side * 15);
        })
        .join("");
      return only(
        createPose({
          oy: -90 * height + 14 * squash,
          sx: 1 + 0.12 * squash - 0.06 * height,
          sy: 1 - 0.14 * squash + 0.1 * height,
          rot: 6 * sin((t * TAU) / 1.6),
          leftEye: happyEye({ x: -E }),
          rightEye: happyEye({ x: E }),
          cheeks: 0.9,
          shadow: 1 - 0.5 * height,
        }),
        notes,
      );
    },
  },

  orbit: {
    label: "Orbit",
    loop: 3.4,
    blendIn: 0.6,
    frame(t) {
      const a = (t / 3.4) * TAU;
      const satellite = (front: boolean) =>
        sin(a) > 0 === front ? dot(C.x + R * 1.45 * cos(a), C.y + R * 0.35 * sin(a), 10 + 3 * sin(a), PALETTE.gold) : "";
      const rings = (half: "back" | "front") =>
        ringHalf(C.x, C.y, R * 1.45, R * 0.38, -14, 5, PALETTE.violet, 0.85, half) +
        ringHalf(C.x, C.y, R * 1.7, R * 0.5, 22, 3, PALETTE.cyan, 0.6, half);
      return only(
        createPose({
          oy: -5 * sin(a),
          rot: 4 * cos(a),
          gx: 0.5 * cos(a),
          gy: 0.2 * sin(a),
          leftEye: happyEye({ x: -E }),
          rightEye: happyEye({ x: E }),
          cheeks: 0.6,
        }),
        rings("front") + satellite(true),
        rings("back") + satellite(false),
      );
    },
  },

  burst: {
    label: "Burst",
    loop: 2.6,
    blendIn: 0.4,
    frame(t) {
      const charge = sin((clamp(t / 0.9) * PI) / 2);
      const reborn = easeOutBack((t - 1.95) / 0.55);
      let scale = 1;
      let alpha = 1;
      if (t < 1) scale = 1 - 0.2 * charge + (t > 0.9 ? (0.3 * (t - 0.9)) / 0.1 : 0);
      else if (t < 1.95) {
        alpha = 0;
        scale = 0.01;
      } else scale = max(reborn, 0.01);
      const shake = t < 0.9 ? sin(t * TAU * 9) * 3 * charge : 0;
      const rand = createRng(7);
      const u = clamp((t - 1) / 1.1);
      let particles = "";
      for (let i = 0; i < 18; i++) {
        const angle = rand() * TAU;
        const speed = R * (1.1 + rand() * 1.5);
        const size = 6 + rand() * 9;
        const color = [PALETTE.gold, PALETTE.cyan, PALETTE.pink, PALETTE.violet][i % 4];
        particles += dot(
          C.x + cos(angle) * speed * easeOutCubic(u),
          C.y + sin(angle) * speed * easeOutCubic(u),
          size * (1 - u * 0.8),
          color,
          t > 1 ? 1 - u ** 3 : 0,
        );
      }
      const flash =
        t > 0.95 ? dot(C.x, C.y, R * (0.4 + 1.6 * easeOutCubic((t - 0.95) / 0.4)), "#fff", 0.6 * (1 - clamp((t - 0.95) / 0.4))) : "";
      const eyesOpen = t < 0.9 ? 1 - 0.5 * charge : 1;
      return only(
        createPose({
          s: scale,
          alpha,
          ox: shake,
          oy: t > 2.5 ? -5 * sin(((t - 2.5) / 2.4) * TAU) : 0,
          leftEye: happyEye({ x: -E, open: eyesOpen }),
          rightEye: happyEye({ x: E, open: eyesOpen }),
          fuseAlpha: alpha,
          cheeks: 0.5,
          tipScale: 1 + 2 * charge,
          shadow: alpha,
        }),
        flash + particles,
      );
    },
  },

  comet: {
    label: "Comet",
    loop: 2.4,
    blendIn: 0.45,
    frame(t) {
      const speed = easeOutCubic(t / 0.5);
      const colors = [PALETTE.violet, PALETTE.cyan, PALETTE.pink, PALETTE.cyan, PALETTE.violet];
      let ribbons = "";
      for (let i = 0; i < 5; i++) {
        const length = (130 + i * 18 + 14 * sin((t * TAU) / 0.6 + i)) * speed;
        const y = C.y + (i - 2) * 22;
        ribbons += `<path d="M${f(C.x - R * 0.85)} ${f(y)} q ${f(-length / 2)} ${f((i - 2) * -6)} ${f(-length)} ${f((i - 2) * -10)}" stroke="${colors[i]}" stroke-width="${f(8 - abs(i - 2) * 1.6)}" fill="none" stroke-linecap="round" opacity="${f(0.75 * speed)}"/>`;
      }
      return only(
        createPose({
          ox: 10 * sin((t * TAU) / 1.2) * speed,
          rot: -10 * speed,
          sx: 1 + 0.1 * speed,
          sy: 1 - 0.06 * speed,
          gx: 0.6 * speed,
          leftEye: happyEye({ x: -E, ry: 10 }),
          rightEye: happyEye({ x: E, ry: 10 }),
          cheeks: 0.8,
          tipScale: 1 + speed,
          fuseRot: -30 * speed,
          shadow: 1 - 0.3 * speed,
        }),
        "",
        ribbons,
      );
    },
  },
};
