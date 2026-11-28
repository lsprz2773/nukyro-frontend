import { smootherstep } from "./math";
import { lerpPose, type Pose } from "./pose";
import { STATES, type NukyoState } from "./states";

/**
 * State mixer.
 *
 * Every state change creates a blend between what is on screen right now and
 * the new state. "What is on screen" can itself be a blend that is still in
 * progress, so the mixer is a small tree:
 *
 *   mix(from: mix(from: idle, to: thinking), to: exclaim)
 *
 * Every leaf keeps running on its own clock while it fades out, nothing is
 * frozen, and blends use smootherstep (zero velocity at both ends). The state
 * can therefore change at any moment, even mid-transition, without a jump.
 *
 * The mixer is a pure function of time: no Date.now(), no DOM. That is what
 * makes it testable and safe to evaluate on the server.
 */

/** How much longer than the state's own `blendIn` a transition lasts. */
const BLEND_STRETCH = 1.4;
/** Mixes deeper than this drop their oldest branch (already nearly invisible). */
const MAX_DEPTH = 6;

type MixerNode =
  | { kind: "state"; state: NukyoState; startedAt: number }
  | { kind: "mix"; from: MixerNode; to: MixerNode; startedAt: number; duration: number };

export interface DecorLayer {
  back: string;
  front: string;
  /** Decorations follow the body offset of the state that produced them. */
  ox: number;
  oy: number;
  opacity: number;
}

export interface MixerFrame {
  pose: Pose;
  layers: DecorLayer[];
}

export interface Mixer {
  /** The state that is (or is becoming) visible. */
  readonly state: NukyoState;
  /** Switches to `state`. Asking for the current state again does nothing. */
  setState(state: NukyoState, now: number): void;
  /** Evaluates the frame at `now` (seconds). */
  frame(now: number): MixerFrame;
}

function prune(node: MixerNode, now: number): MixerNode {
  if (node.kind === "state") return node;
  if (now - node.startedAt >= node.duration) return prune(node.to, now);
  return { ...node, from: prune(node.from, now), to: prune(node.to, now) };
}

function depth(node: MixerNode): number {
  return node.kind === "state" ? 0 : 1 + Math.max(depth(node.from), depth(node.to));
}

function evaluate(node: MixerNode, now: number): MixerFrame {
  if (node.kind === "state") {
    const { pose, back, front } = STATES[node.state].frame(Math.max(0, now - node.startedAt));
    return { pose, layers: [{ back, front, ox: pose.ox, oy: pose.oy, opacity: 1 }] };
  }
  const k = smootherstep((now - node.startedAt) / node.duration);
  const from = evaluate(node.from, now);
  const to = evaluate(node.to, now);
  return {
    pose: lerpPose(from.pose, to.pose, k),
    layers: [
      ...from.layers.map((layer) => ({ ...layer, opacity: layer.opacity * (1 - k) })),
      ...to.layers.map((layer) => ({ ...layer, opacity: layer.opacity * k })),
    ],
  };
}

export function createMixer(initial: NukyoState, now = 0): Mixer {
  let current: NukyoState = initial;
  let root: MixerNode = { kind: "state", state: initial, startedAt: now };

  return {
    get state() {
      return current;
    },
    setState(state, at) {
      if (state === current) return;
      root = prune(root, at);
      if (depth(root) > MAX_DEPTH && root.kind === "mix") root = root.to;
      root = {
        kind: "mix",
        from: root,
        to: { kind: "state", state, startedAt: at },
        startedAt: at,
        duration: STATES[state].blendIn * BLEND_STRETCH,
      };
      current = state;
    },
    frame(at) {
      root = prune(root, at);
      return evaluate(root, at);
    },
  };
}

/** Frame of a single state at a local time, without any blending. */
export function stateFrame(state: NukyoState, t = 0): MixerFrame {
  return evaluate({ kind: "state", state, startedAt: 0 }, t);
}
