import type { NodeType } from "./server/contracts";
import type { NukyoState } from "./nukyo";

/**
 * Nukyo's state from what the backend says. The backend has no field for the mascot, so every
 * view asks here, and the same moment always gets the same state:
 * - waiting for the backend (checking, loading, sending): `thinking`;
 * - an error of the backend: `alert`;
 * - something finished (an evaluation sent, the results ready): `wink`;
 * - something pending that needs attention: `exclaim`.
 */
export const NUKYO_BUSY: NukyoState = "thinking";
export const NUKYO_ERROR: NukyoState = "alert";
export const NUKYO_DONE: NukyoState = "wink";
export const NUKYO_PENDING: NukyoState = "exclaim";
export const NUKYO_IDLE: NukyoState = "idle";

/** Welcome view: what this browser can do next. */
export function nukyoForWelcome(state: "none" | "in-progress" | "finished" | "checking" | "error"): NukyoState {
  switch (state) {
    case "in-progress":
      return "notify";
    case "finished":
      return NUKYO_DONE;
    case "checking":
      return NUKYO_BUSY;
    case "error":
      return NUKYO_ERROR;
    default:
      return NUKYO_IDLE;
  }
}

/** Simulator: the type of the current node, and whether an option is already chosen. */
export function nukyoForNode(type: NodeType | (string & {}), { selected = false } = {}): NukyoState {
  switch (type) {
    case "decision":
      return selected ? "wide" : NUKYO_BUSY;
    case "event":
      return "notify";
    case "outcome":
      return NUKYO_DONE;
    default:
      return NUKYO_IDLE;
  }
}

/**
 * Summary: the results are ready (`wink`, also when one score is missing and the comparison
 * waits), or a final evaluation is still pending (`exclaim`).
 */
export function nukyoForSummary(state: "available" | "pending" | "comparison-pending"): NukyoState {
  return state === "pending" ? NUKYO_PENDING : NUKYO_DONE;
}
