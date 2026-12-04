import { dot } from "../engine/decor";
import { CENTER as C, RADIUS as R, radiusAt, silhouettePath } from "../engine/geometry";
import { TAU, round2 as f } from "../engine/math";
import type { MixerFrame } from "../engine/mixer";
import type { EyePose } from "../engine/pose";

/**
 * Turns a mixer frame into plain SVG attributes. Shared by the server render
 * (first frame, as JSX props) and the client loop (setAttribute per frame),
 * so both produce exactly the same markup.
 */

export type AttributeMap = Record<string, string>;

export const PART_KEYS = [
  "shadow",
  "rig",
  "body",
  "clip",
  "face",
  "cheeks",
  "cheekLeft",
  "cheekRight",
  "eyeLeft",
  "eyeLeftCapsule",
  "eyeLeftCaret",
  "eyeRight",
  "eyeRightCapsule",
  "eyeRightCaret",
  "cap",
  "fuse",
  "tip",
] as const;

export type PartKey = (typeof PART_KEYS)[number];

export const HTML_KEYS = ["sparks", "decorBack", "decorFront"] as const;
export type HtmlKey = (typeof HTML_KEYS)[number];

export interface FrameAttributes {
  parts: Record<PartKey, AttributeMap>;
  html: Record<HtmlKey, string>;
}

export interface Gaze {
  x: number;
  y: number;
}

/** Where the fuse tip sits inside the cap group. */
const TIP = { x: 30, y: -68 } as const;
const EYE_SPREAD = 1.2;

function eyeAttributes(eye: EyePose, gx: number) {
  // Eyes tilt with their position on the sphere and with the gaze, so they
  // seem to curve around the body.
  const curve = -((eye.x * EYE_SPREAD) / R) * 16 - gx * 10 - 4;
  const group: AttributeMap = {
    transform: `translate(${f(eye.x * EYE_SPREAD)} ${f(eye.y)}) rotate(${f(eye.tilt + curve)}) scale(1 ${f(Math.max(eye.open, 0.02))})`,
  };
  const capsule: AttributeMap = {
    x: `${f(-eye.rx)}`,
    y: `${f(-eye.ry)}`,
    width: `${f(eye.rx * 2)}`,
    height: `${f(eye.ry * 2)}`,
    rx: `${f(Math.min(eye.rx, eye.ry))}`,
    opacity: `${f(1 - eye.caret)}`,
  };
  const { rx, ry } = eye;
  const caret: AttributeMap = {
    d: `M${f(-rx * 0.85)} ${f(ry * 0.55)} C${f(-rx * 0.5)} ${f(-ry * 0.05)} ${f(-rx * 0.28)} ${f(-ry * 0.95)} 0 ${f(-ry * 0.95)} C${f(rx * 0.28)} ${f(-ry * 0.95)} ${f(rx * 0.5)} ${f(-ry * 0.05)} ${f(rx * 0.85)} ${f(ry * 0.55)}`,
    opacity: `${f(eye.caret)}`,
  };
  return { group, capsule, caret };
}

function layerMarkup(frame: MixerFrame, key: "back" | "front"): string {
  return frame.layers
    .filter((layer) => layer.opacity > 0.003 && layer[key])
    .map((layer) => `<g transform="translate(${f(layer.ox)} ${f(layer.oy)})" opacity="${f(layer.opacity)}">${layer[key]}</g>`)
    .join("");
}

export function frameAttributes(frame: MixerFrame, now: number, gaze: Gaze = { x: 0, y: 0 }): FrameAttributes {
  const p = frame.pose;
  const gx = p.gx + gaze.x * 0.8 * p.follow;
  const gy = p.gy + gaze.y * 0.6 * p.follow;
  const path = silhouettePath(p.shape);

  const faceX = gx * R * 0.5;
  const faceY = gy * R * 0.38 + 4;
  const faceScale = 1 - 0.22 * Math.abs(gx) - 0.1 * Math.abs(gy);

  const angle = (p.fuseAngle * Math.PI) / 180;
  const anchor = radiusAt(p.shape, angle) * R - 4;
  const capTransform = `translate(${f(Math.sin(angle) * anchor)} ${f(-Math.cos(angle) * anchor)}) rotate(${f(p.fuseAngle)}) scale(1.15)`;

  let sparks = "";
  if (p.tipAlpha > 0.5) {
    for (let i = 0; i < 3; i++) {
      const u = (now * 1.4 + i / 3) % 1;
      sparks += dot(TIP.x + (i - 1) * 8 * u + 6 * u, TIP.y - u * 26, 3.4 * (1 - u), "#ffe9a8", (1 - u) * p.tipAlpha);
    }
  }

  const left = eyeAttributes(p.leftEye, gx);
  const right = eyeAttributes(p.rightEye, gx);

  return {
    parts: {
      shadow: { opacity: `${f(0.2 * p.shadow * p.alpha)}`, transform: `translate(${f(p.ox * 0.8)} 0)` },
      rig: {
        transform: `translate(${f(C.x + p.ox)} ${f(C.y + p.oy)}) rotate(${f(p.rot)}) scale(${f(p.sx * p.s)} ${f(p.sy * p.s)})`,
        opacity: `${f(p.alpha)}`,
      },
      body: { d: path },
      clip: { d: path },
      face: { transform: `translate(${f(faceX)} ${f(faceY)}) scale(${f(faceScale)} 1)` },
      cheeks: { opacity: `${f(p.cheeks)}` },
      cheekLeft: { transform: `translate(-88 ${f(24 + gy * 6)}) rotate(${f(27 - gx * 14)})` },
      cheekRight: { transform: `translate(90 ${f(10 + gy * 6)}) rotate(${f(-38 - gx * 14)})` },
      eyeLeft: left.group,
      eyeLeftCapsule: left.capsule,
      eyeLeftCaret: left.caret,
      eyeRight: right.group,
      eyeRightCapsule: right.capsule,
      eyeRightCaret: right.caret,
      cap: { transform: capTransform, opacity: `${f(p.fuseAlpha)}` },
      fuse: { transform: `rotate(${f(p.fuseRot + 5 * Math.sin((now * TAU) / 2.4))} 0 -20)` },
      tip: {
        transform: `translate(${TIP.x} ${TIP.y}) scale(${f(p.tipScale)}) translate(${-TIP.x} ${-TIP.y})`,
        opacity: `${f(p.tipAlpha)}`,
      },
    },
    html: {
      sparks,
      decorBack: layerMarkup(frame, "back"),
      decorFront: layerMarkup(frame, "front"),
    },
  };
}
