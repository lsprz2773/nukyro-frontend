"use client";

import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

import type { DecisionLetter, DecisionOption } from "./content";

interface DecisionOptionsProps {
  options: readonly DecisionOption[];
  selected: DecisionLetter | undefined;
  onSelect: (letter: DecisionLetter) => void;
  /** Accessible name of the group (the question). */
  label: string;
  /** Prefix of the radio `name`, unique per layout. */
  name: string;
}

/** Desktop "Opción A · Normal / Seleccionada": letter, title and text, radio on the right. */
export function DecisionOptionsDesktop({ options, selected, onSelect, label, name }: DecisionOptionsProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex w-full flex-col gap-3">
      {options.map((option) => {
        const isSelected = selected === option.letter;
        return (
          <label
            key={option.letter}
            className={cn(
              "flex w-full cursor-pointer items-center gap-4 rounded-[14px] py-4 pr-[22px] pl-[18px] transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-blue has-[input:focus-visible]:ring-offset-2",
              isSelected ? "border-2 border-brand-blue bg-tint" : "border border-field bg-white hover:bg-page",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.letter}
              checked={isSelected}
              onChange={() => onSelect(option.letter)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-[10px] text-base font-semibold",
                isSelected ? "bg-brand-blue text-white" : "bg-[#ededf7] text-brand-deep",
              )}
            >
              {option.letter}
            </span>
            <span className="flex min-w-px flex-1 flex-col gap-0.5">
              <span className="text-[17px] font-semibold text-brand-deep">{option.title}</span>
              {option.text && <span className="text-[15px] leading-[22px] text-body">{option.text}</span>}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-xl",
                isSelected ? "bg-brand-blue text-white" : "border-2 border-field bg-white",
              )}
            >
              {isSelected && <Icon name="check" size={14} className="motion-ok:animate-pop" />}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** Mobile "Decision Option": letter box, Space Grotesk title; selected with a 3 px blue border. */
export function DecisionOptionsMobile({ options, selected, onSelect, label, name }: DecisionOptionsProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex w-full flex-col gap-3">
      {options.map((option) => {
        const isSelected = selected === option.letter;
        return (
          <label
            key={option.letter}
            className={cn(
              "flex w-full cursor-pointer items-center gap-3 rounded-xl p-4 transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-blue",
              isSelected ? "border-3 border-brand-blue bg-[#f0efff]" : "border border-[#c9c7dd] bg-white hover:bg-page",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.letter}
              checked={isSelected}
              onChange={() => onSelect(option.letter)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="flex w-[34px] shrink-0 items-center rounded-lg bg-[#ededf7] p-[11px] text-base leading-[23px] font-bold text-brand-deep"
            >
              {option.letter}
            </span>
            <span className="flex min-w-px flex-1 flex-col gap-2">
              <span className="font-display text-lg leading-[26px] font-bold text-brand-deep">
                {option.title}
              </span>
              {option.text && <span className="text-sm leading-5 text-brand-stone">{option.text}</span>}
              {isSelected && <span className="text-xs text-brand-blue">Seleccionada</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}
