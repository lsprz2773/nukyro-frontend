"use client";

import { useId, useState, type FormEvent } from "react";

import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { TEXT_LINK } from "@/components/ui/TextLink";
import { NoticeDetail } from "@/features/instructions/NoticeDetail";
import { useNoticeContent } from "@/features/instructions/useNoticeContent";
import { cn } from "@/lib/cn";

import { answerSurvey, type SurveyActionError } from "./actions";
import { canSendSurvey, type SurveyAnswers, type SurveyData, type SurveyQuestion } from "./survey";

/**
 * "Encuesta de utilidad" window of the summary. It has no Figma frame: it uses the components,
 * colours and type of the other windows. The questions, the note and whether it can be skipped
 * come from `GET /survey`; only `usefulness` is required.
 */

const ERRORS: Record<SurveyActionError, string> = {
  invalid: "Revisa tus respuestas: la pregunta obligatoria debe responderse y cada respuesta va de 1 a 5.",
  not_available: "La encuesta ya no está disponible para esta sesión.",
  session_expired: "Tu sesión expiró. Vuelve a ingresar para responder la encuesta.",
  unavailable: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
};

const LOW = "Nada";
const HIGH = "Mucho";

interface SurveyDialogProps {
  open: boolean;
  onClose: () => void;
  /** The backend stored the answers: the summary thanks the participant and hides the survey. */
  onSubmitted: () => void;
  variant: "desktop" | "mobile";
  survey: SurveyData;
}

function valuesOf({ min, max }: SurveyQuestion): number[] {
  return Array.from({ length: Math.max(0, max - min + 1) }, (_, index) => min + index);
}

/** One question: a radio group from `min` to `max`, with the meaning of both ends. */
function Scale({
  question,
  value,
  onChange,
  disabled,
}: {
  question: SurveyQuestion;
  value: number | undefined;
  onChange: (value: number) => void;
  disabled: boolean;
}) {
  const promptId = useId();
  const values = valuesOf(question);
  const labelOf = (item: number) => {
    const name = `${item} de ${question.max}`;
    if (item === question.min) return `${name}, ${LOW.toLowerCase()}`;
    if (item === question.max) return `${name}, ${HIGH.toLowerCase()}`;
    return name;
  };
  return (
    <div className="flex w-full flex-col gap-2">
      <p id={promptId} className="text-base leading-6 font-semibold text-brand-deep">
        {question.prompt}
        {question.required && (
          <span className="ml-2 inline-block rounded-full bg-tint px-2 py-0.5 align-middle text-xs font-semibold text-brand-blue">
            Obligatoria
          </span>
        )}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={promptId}
        aria-required={question.required || undefined}
        className="flex w-full gap-2"
      >
        {values.map((item) => (
          <label key={item} className="relative min-w-px flex-1">
            <input
              type="radio"
              name={question.key}
              value={item}
              checked={value === item}
              onChange={() => onChange(item)}
              disabled={disabled}
              aria-label={labelOf(item)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex h-11 cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-line bg-white text-base font-semibold text-brand-deep transition-colors hover:bg-soft peer-checked:border-brand-blue peer-checked:bg-brand-blue peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-blue peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed"
            >
              {item}
            </span>
          </label>
        ))}
      </div>
      <div aria-hidden="true" className="flex w-full justify-between text-[13px] leading-[19px] text-brand-stone">
        <span>
          {question.min} · {LOW}
        </span>
        <span>
          {question.max} · {HIGH}
        </span>
      </div>
    </div>
  );
}

export function SurveyDialog({ open, onClose, onSubmitted, variant, survey }: SurveyDialogProps) {
  const titleId = useId();
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The privacy notice replaces the window while it is open; the answers are kept.
  const [noticeOpen, setNoticeOpen] = useState(false);
  const notice = useNoticeContent(noticeOpen);
  const ready = canSendSurvey(survey.questions, answers);
  const desktop = variant === "desktop";

  function close() {
    setError(null);
    setNoticeOpen(false);
    onClose();
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!ready || sending) return;
    setSending(true);
    setError(null);
    let error: SurveyActionError | undefined;
    if (survey.sessionId) {
      try {
        const result = await answerSurvey({ sessionId: survey.sessionId, answers });
        if (!result.ok) error = result.error ?? "unavailable";
      } catch {
        error = "unavailable";
      }
    }
    setSending(false);
    if (error) setError(ERRORS[error]);
    else onSubmitted();
  }

  return (
    <>
      <Modal
        open={open && !noticeOpen}
        onClose={close}
        labelledBy={titleId}
        variant={variant}
        className={desktop ? undefined : "w-full max-w-[358px]"}
      >
        <form
          onSubmit={send}
          noValidate
          className={cn(
            "relative flex flex-col gap-4 bg-white",
            desktop
              ? "w-[640px] max-w-full rounded-[20px] px-9 py-8 drop-shadow-[0_16px_20px_rgba(51,41,153,0.2)]"
              : "w-full rounded-2xl p-4 shadow-[0_12px_40px_0_rgba(32,32,56,0.18)]",
          )}
        >
          <p
            className={cn(
              "pr-10 text-brand-blue",
              desktop ? "text-[13px] font-semibold tracking-[0.78px]" : "font-display text-xs leading-[17px] font-bold",
            )}
          >
            ENCUESTA DE UTILIDAD · VOLUNTARIA
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className={cn(
              "absolute flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
              desktop
                ? "top-6 right-6 size-10 rounded-[10px] border border-line bg-white text-brand-deep hover:bg-page"
                : "top-4 right-4 size-8 rounded-full bg-brand-pale text-brand-blue",
            )}
          >
            <Icon name={desktop ? "x" : "close"} size={desktop ? 20 : 18} />
          </button>
          <h2
            id={titleId}
            className={cn(
              "font-display font-bold text-brand-deep",
              desktop ? "text-[28px] leading-[34px]" : "text-2xl leading-[30px]",
            )}
          >
            ¿Qué te pareció la experiencia?
          </h2>
          <div className="flex w-full flex-col items-start gap-1 rounded-xl bg-tint py-3.5 pr-[18px] pl-4 text-[15px] leading-[22px] text-brand-deep">
            <p>{survey.note}</p>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setNoticeOpen(true)}
              className={cn(TEXT_LINK, "-ml-2")}
            >
              <Icon name="shield" size={18} className="shrink-0" />
              Aviso de privacidad
            </button>
          </div>
          <p className="text-sm leading-5 text-brand-stone">
            Responde de 1 a 5. Solo la pregunta marcada como obligatoria es necesaria para enviar.
          </p>
          <div className="flex w-full flex-col gap-5">
            {survey.questions.map((question) => (
              <Scale
                key={question.key}
                question={question}
                value={answers[question.key]}
                onChange={(value) => setAnswers((current) => ({ ...current, [question.key]: value }))}
                disabled={sending}
              />
            ))}
          </div>
          {error && (
            <Notice tone="danger" icon="alert" role="alert">
              {error}
            </Notice>
          )}
          <p role="status" className="sr-only">
            {sending ? "Enviando tus respuestas…" : ""}
          </p>
          <div className={cn("flex gap-3 pt-2", desktop ? "justify-end" : "flex-col-reverse")}>
            <Button variant="outline" icon={null} onClick={close} className={desktop ? undefined : "w-full"}>
              Cancelar
            </Button>
            <Button
              type="submit"
              icon={sending ? "loader" : "send"}
              iconClassName={sending ? "motion-ok:animate-spin" : undefined}
              disabled={!ready || sending}
              aria-busy={sending || undefined}
              className={desktop ? undefined : "w-full"}
            >
              {sending ? "Enviando…" : "Enviar"}
            </Button>
          </div>
        </form>
      </Modal>
      <NoticeDetail
        open={open && noticeOpen}
        onClose={() => setNoticeOpen(false)}
        variant={variant}
        backLabel="Volver a la encuesta"
        content={notice}
      />
    </>
  );
}
