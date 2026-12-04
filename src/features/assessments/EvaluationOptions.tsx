"use client";

import { Icon } from "@/components/icons/Icon";
import { OPTION_LETTERS, type AssessmentQuestion, type OptionLetter } from "@/lib/assessment";
import { cn } from "@/lib/cn";

interface EvaluationOptionsProps {
  question: AssessmentQuestion;
  selected: OptionLetter | undefined;
  onSelect: (letter: OptionLetter) => void;
  /** Radio `name`, unique per layout and question. */
  name: string;
  variant: "desktop" | "mobile";
}

/**
 * Alternatives of a question of the final evaluations (postest, transferencia y comprensión
 * causal), as the postest design draws them ("Alternativa · Normal / Seleccionada"). One per
 * option the backend sends.
 */
export function EvaluationOptions({ question, selected, onSelect, name, variant }: EvaluationOptionsProps) {
  const desktop = variant === "desktop";
  return (
    <div role="radiogroup" aria-label={question.title} className="flex w-full flex-col gap-3">
      {question.options.map((option, i) => {
        const letter = OPTION_LETTERS[i];
        const isSelected = selected === letter;
        return (
          <label
            key={option.key}
            className={cn(
              desktop
                ? "flex w-full cursor-pointer items-center gap-4 rounded-[14px] py-4 pr-[22px] pl-[18px] transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-blue has-[input:focus-visible]:ring-offset-2"
                : "flex w-full cursor-pointer items-center gap-3 rounded-xl bg-white p-4 transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-blue",
              desktop
                ? isSelected
                  ? "border-2 border-brand-blue bg-tint"
                  : "border border-field bg-white hover:bg-page"
                : isSelected
                  ? "border-2 border-brand-blue"
                  : "border border-brand-pale hover:bg-page",
            )}
          >
            <input
              type="radio"
              name={name}
              value={letter}
              checked={isSelected}
              onChange={() => onSelect(letter)}
              className="sr-only"
            />
            {desktop ? (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-[10px] text-base font-semibold",
                    isSelected ? "bg-brand-blue text-white" : "bg-[#ededf7] text-brand-deep",
                  )}
                >
                  {letter}
                </span>
                <span className="min-w-px flex-1 text-[17px] font-semibold text-brand-deep">{option.text}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-xl",
                    isSelected ? "bg-brand-blue text-white" : "border-2 border-field bg-white",
                  )}
                >
                  {isSelected && <Icon name="check" size={14} className="motion-ok:animate-pop" />}
                </span>
              </>
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-9 shrink-0 items-center justify-center text-xl font-bold text-brand-blue"
                >
                  {isSelected ? "◉" : "◯"}
                </span>
                <span
                  aria-hidden="true"
                  className="flex w-9 shrink-0 items-center rounded-lg bg-brand-pale font-display text-lg leading-[26px] font-bold text-indigo"
                >
                  {letter}
                </span>
                <span className="min-w-px flex-1 text-base leading-[23px] text-brand-deep">{option.text}</span>
              </>
            )}
          </label>
        );
      })}
    </div>
  );
}
