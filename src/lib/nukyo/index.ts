/**
 * Nukyo: the animated mascot of Nukyro.
 *
 * - `<Nukyo state="thinking" />` renders the character (client component).
 * - `useNukyo()` manages its state, including async tasks.
 * - The engine (`createMixer`, `STATES`...) is framework agnostic and pure.
 */
export { Nukyo, type NukyoHandle, type NukyoProps } from "./react/Nukyo";
export { useNukyo, type TrackOptions } from "./react/useNukyo";
export {
  NUKYO_STATES,
  STATES as NUKYO_STATE_DEFINITIONS,
  createMixer,
  isNukyoState,
  stateFrame,
  type Mixer,
  type MixerFrame,
  type NukyoState,
} from "./engine";
