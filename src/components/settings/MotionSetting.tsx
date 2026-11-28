"use client";

import { useId } from "react";

import { cn } from "@/lib/cn";
import type { MotionPreference } from "@/lib/motion";
import { useMotionPreference } from "@/lib/useMotion";

const OPTIONS: ReadonlyArray<{ value: MotionPreference; label: string; hint: string }> = [
  { value: "system", label: "Según el sistema", hint: "Sigue el ajuste de tu dispositivo." },
  { value: "reduced", label: "Reducidas", hint: "Solo fundidos; Nukyo queda quieto." },
  { value: "none", label: "Sin animaciones", hint: "Todo cambia al instante." },
];

/**
 * "Animaciones": radio group with the animation preference (src/lib/motion.ts). Shown in the
 * user menu (desktop) and in the mobile menu.
 */
export function MotionSetting({ className }: { className?: string }) {
  const [preference, setPreference] = useMotionPreference();
  const name = useId();
  return (
    <fieldset className={cn("flex flex-col gap-2", className)}>
      <legend className="mb-2 text-sm font-semibold text-brand-deep">Animaciones</legend>
      {OPTIONS.map((option) => {
        const checked = preference === option.value;
        return (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-blue",
              checked ? "bg-tint" : "hover:bg-page",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => setPreference(option.value)}
              className="mt-0.5 size-4 shrink-0 accent-brand-blue"
            />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-brand-deep">{option.label}</span>
              <span className="text-[13px] text-brand-stone">{option.hint}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
