"use client";

import { useId, type ReactNode } from "react";

import { Checkbox } from "@/components/ui/Checkbox";

import type { Acceptance } from "./actions";
import type { StartJourney } from "./useStartJourney";

const LINK =
  "font-semibold text-brand-blue underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue";

/**
 * The three acceptances the backend asks for before any session (RF-073): 18 years or more, the
 * privacy notice and the terms. They are not in the Figma design: they replace the "He leído el
 * Aviso" box of the register view and use the same checkbox. The notice and the terms open in the
 * same panel as "Consultar información completa".
 */
export function AcceptanceBoxes({
  start,
  variant,
  onOpenNotice,
}: {
  start: StartJourney;
  variant: "desktop" | "mobile";
  onOpenNotice: () => void;
}) {
  const titleId = useId();
  const errorId = useId();
  if (!start.needsAcceptance) return null;

  const box = (name: keyof Acceptance, label: ReactNode) => (
    <Checkbox
      variant={variant}
      name={name}
      checked={start.acceptance[name]}
      onChange={(event) => start.setAccepted(name, event.target.checked)}
      aria-describedby={start.error ? errorId : undefined}
    >
      <span className={variant === "desktop" ? "text-[15px] text-brand-deep" : "text-sm leading-5 text-brand-deep"}>
        {label}
      </span>
    </Checkbox>
  );
  const documentLink = (text: string) => (
    <button type="button" aria-haspopup="dialog" onClick={onOpenNotice} className={LINK}>
      {text}
    </button>
  );

  return (
    <fieldset
      aria-labelledby={titleId}
      // While the session is read or the journey starts, the boxes cannot change.
      disabled={start.pending}
      className={
        variant === "desktop"
          ? "flex w-full flex-col gap-1 rounded-[14px] border border-line bg-page px-[18px] py-4"
          : "flex w-full flex-col gap-2 rounded-2xl bg-white p-4"
      }
    >
      <legend id={titleId} className="mb-1 text-base font-semibold text-brand-deep">
        Antes de continuar
      </legend>
      {box("age", "Tengo 18 años o más.")}
      {box("privacy", <>He leído y acepto el {documentLink("Aviso de privacidad")}.</>)}
      {box("terms", <>Acepto los {documentLink("Términos y condiciones")}.</>)}
      {start.error && (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 pt-1 text-sm text-brand-deep">
          <span aria-hidden="true" className="font-bold text-brand-orange">
            !
          </span>
          {start.error}
        </p>
      )}
    </fieldset>
  );
}

/** Error of "Continuar" when the boxes are not shown (backend down, blocked account). */
export function StartError({ start }: { start: StartJourney }) {
  if (start.needsAcceptance || !start.error) return null;
  return (
    <p role="alert" className="flex w-full items-center gap-1.5 text-sm text-brand-deep">
      <span aria-hidden="true" className="font-bold text-brand-orange">
        !
      </span>
      {start.error}
    </p>
  );
}
