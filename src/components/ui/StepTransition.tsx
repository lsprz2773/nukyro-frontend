"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Plays the enter animation each time `stepKey` changes (a new question, situation or screen):
 * a fade, plus 8 px from the side of travel with full motion (right when moving on, left when
 * going back). Remounting the content is what replays the animation.
 */
export function StepTransition({
  stepKey,
  direction = 1,
  className,
  children,
}: {
  stepKey: string | number;
  direction?: 1 | -1;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      key={stepKey}
      className={cn(
        "motion-fade:animate-enter",
        direction === 1 ? "motion-ok:[--enter-x:8px]" : "motion-ok:[--enter-x:-8px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** 1 when the index grew since the last render, -1 when it went back. */
export function useStepDirection(index: number): 1 | -1 {
  const [previous, setPrevious] = useState(index);
  const [direction, setDirection] = useState<1 | -1>(1);
  if (index !== previous) {
    setPrevious(index);
    setDirection(index > previous ? 1 : -1);
  }
  return direction;
}
