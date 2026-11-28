import { round2 as f } from "./math";

/**
 * Decorations (sparks, "!", rings, notes...) are produced as SVG markup
 * strings built only from engine constants, never from user input.
 */
export type DecorMarkup = string;

export const PALETTE = {
  gold: "#ffc83d",
  cyan: "#8fd3ff",
  pink: "#ff8fc3",
  red: "#ff4d6d",
  violet: "#9a86ff",
  amber: "#ffb020",
  white: "#ffffff",
} as const;

export const dot = (x: number, y: number, r: number, fill: string, opacity = 1): DecorMarkup =>
  r > 0 && opacity > 0
    ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" opacity="${f(opacity)}"/>`
    : "";

export const sparkle = (x: number, y: number, scale: number, fill: string, opacity = 1, rotation = 0): DecorMarkup =>
  scale > 0 && opacity > 0
    ? `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rotation)}) scale(${f(scale)})" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10Z" fill="${fill}" opacity="${f(opacity)}"/>`
    : "";

export const exclamation = (
  x: number,
  y: number,
  scale: number,
  opacity = 1,
  rotation = 0,
  fill: string = PALETTE.amber,
): DecorMarkup =>
  scale > 0 && opacity > 0
    ? `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rotation)}) scale(${f(scale)})" opacity="${f(opacity)}"><path d="M-9 -44 Q0 -52 9 -44 L5 -8 Q0 -4 -5 -8Z" fill="${fill}"/><circle cx="0" cy="8" r="7" fill="${fill}"/></g>`
    : "";

export const glyph = (
  x: number,
  y: number,
  size: number,
  text: string,
  fill: string,
  opacity = 1,
  rotation = 0,
): DecorMarkup =>
  opacity > 0 && size > 0
    ? `<text transform="translate(${f(x)} ${f(y)}) rotate(${f(rotation)})" font-size="${f(size)}" font-weight="800" font-family="system-ui,sans-serif" text-anchor="middle" fill="${fill}" opacity="${f(opacity)}">${text}</text>`
    : "";

/**
 * Half of an elliptical ring. "back" is drawn behind the body and "front"
 * in front of it, so the ring appears to wrap around the character.
 */
export function ringHalf(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation: number,
  strokeWidth: number,
  stroke: string,
  opacity: number,
  half: "back" | "front",
): DecorMarkup {
  if (opacity <= 0) return "";
  const d =
    half === "back"
      ? `M${f(-rx)} 0 A${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0`
      : `M${f(rx)} 0 A${f(rx)} ${f(ry)} 0 0 1 ${f(-rx)} 0`;
  return `<path transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rotation)})" d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" opacity="${f(opacity)}"/>`;
}
