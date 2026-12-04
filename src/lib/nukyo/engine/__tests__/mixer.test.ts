import { describe, expect, it } from "vitest";

import { createMixer, stateFrame } from "../mixer";
import { createRng } from "../math";
import type { Pose } from "../pose";
import { NUKYO_STATES, STATES } from "../states";

const FRAME = 1 / 60;

/** Numeric pose fields that are checked frame to frame. */
const sample = (p: Pose): number[] => [
  p.ox,
  p.oy,
  p.rot,
  p.sx,
  p.sy,
  p.gx,
  p.gy,
  p.leftEye.x,
  p.leftEye.rx,
  p.leftEye.ry,
  p.rightEye.ry,
  p.leftEye.caret,
  p.shape[0],
  p.shape[8],
];

const maxStep = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

describe("states", () => {
  it.each(NUKYO_STATES)("%s produces finite values for a long time", (state) => {
    for (let t = 0; t < 30; t += 0.37) {
      const { pose } = STATES[state].frame(t);
      for (const value of sample(pose)) expect(Number.isFinite(value)).toBe(true);
    }
  });

  it.each(NUKYO_STATES)("%s can be held indefinitely (no drift)", (state) => {
    const { loop } = STATES[state];
    const late = STATES[state].frame(60 * loop + 0.123).pose;
    const later = STATES[state].frame(120 * loop + 0.123).pose;
    expect(maxStep(sample(late), sample(later))).toBeLessThan(1e-6);
  });
});

describe("mixer", () => {
  it("does not restart when the current state is requested again", () => {
    const mixer = createMixer("idle", 0);
    mixer.setState("thinking", 1);
    const before = mixer.frame(5).pose;
    mixer.setState("thinking", 4);
    expect(mixer.frame(5).pose).toEqual(before);
  });

  it("settles on the target state once the blend is over", () => {
    const mixer = createMixer("idle", 0);
    mixer.setState("orbit", 1);
    expect(mixer.state).toBe("orbit");
    expect(mixer.frame(10).pose).toEqual(stateFrame("orbit", 9).pose);
  });

  it("starts every blend from what is on screen (no jump on change)", () => {
    const mixer = createMixer("play", 0);
    const t = 1.37;
    const before = mixer.frame(t).pose;
    mixer.setState("sleep", t);
    expect(maxStep(sample(before), sample(mixer.frame(t).pose))).toBeLessThan(1e-9);
  });

  it("stays smooth under random, rapid state changes", () => {
    // Largest frame-to-frame step any state produces on its own.
    let natural = 0;
    for (const state of NUKYO_STATES) {
      let previous = sample(STATES[state].frame(2).pose);
      for (let t = 2 + FRAME; t < 8; t += FRAME) {
        const current = sample(STATES[state].frame(t).pose);
        natural = Math.max(natural, maxStep(previous, current));
        previous = current;
      }
    }

    const rand = createRng(42);
    const mixer = createMixer("idle", 0);
    let previous = sample(mixer.frame(0).pose);
    let nextChange = 0.2;
    let worst = 0;
    for (let t = FRAME; t < 60; t += FRAME) {
      if (t >= nextChange) {
        mixer.setState(NUKYO_STATES[Math.floor(rand() * NUKYO_STATES.length)], t);
        nextChange = t + 0.05 + rand() * 0.6;
      }
      const current = sample(mixer.frame(t).pose);
      worst = Math.max(worst, maxStep(previous, current));
      previous = current;
    }
    expect(worst).toBeLessThanOrEqual(natural);
  });

  it("keeps decoration layers bounded under rapid changes", () => {
    const mixer = createMixer("idle", 0);
    for (let i = 0; i < 200; i++) mixer.setState(NUKYO_STATES[i % NUKYO_STATES.length], i * 0.02);
    expect(mixer.frame(4).layers.length).toBeLessThanOrEqual(8);
  });
});
