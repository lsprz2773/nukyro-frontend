"use client";

import { useId } from "react";

import { Checkbox } from "@/components/ui/Checkbox";

import type { Simulator } from "./useSimulator";

/**
 * Justification of a decision: the reasons the backend offers, as boxes (there is no free text).
 * Not in the Figma design; it uses the checkbox of the register view. At least one is required
 * before confirming.
 */
export function ReasonChoices({ simulator, variant }: { simulator: Simulator; variant: "desktop" | "mobile" }) {
  const titleId = useId();
  const hintId = useId();
  if (!simulator.needsReasons) return null;
  const desktop = variant === "desktop";
  return (
    <fieldset
      aria-labelledby={titleId}
      aria-describedby={hintId}
      className={
        desktop
          ? "flex w-full flex-col gap-1 rounded-[14px] border border-line bg-page px-[18px] py-4"
          : "flex w-full flex-col gap-2 rounded-2xl bg-white p-4"
      }
    >
      <legend id={titleId} className={desktop ? "text-base font-semibold text-brand-deep" : "font-display text-lg leading-[26px] font-bold text-brand-deep"}>
        ¿Por qué eliges esta opción?
      </legend>
      <p id={hintId} className="pb-1 text-sm leading-5 text-brand-stone">
        Elige una o más razones. Son obligatorias para confirmar.
      </p>
      {simulator.dilemma.reasons.map((reason) => (
        <Checkbox
          key={reason.key}
          variant={variant}
          name={`reason-${variant}-${reason.key}`}
          checked={simulator.reasons.includes(reason.key)}
          onChange={(event) => simulator.toggleReason(reason.key, event.target.checked)}
        >
          <span className={desktop ? "text-[15px] text-brand-deep" : "text-sm leading-5 text-brand-deep"}>{reason.label}</span>
        </Checkbox>
      ))}
    </fieldset>
  );
}
