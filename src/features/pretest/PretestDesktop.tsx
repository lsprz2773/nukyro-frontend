"use client";

import { Icon } from "@/components/icons/Icon";
import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { ViewCard } from "@/components/layout/ViewCard";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { StageBanner } from "@/components/ui/StageBanner";
import { StageProgress } from "@/components/ui/StageProgress";
import { StepTransition, useStepDirection } from "@/components/ui/StepTransition";
import { TipBubble } from "@/components/ui/TipBubble";
import { cn } from "@/lib/cn";
import { ROUTES } from "@/lib/routes";
import { STEP_TITLE } from "@/lib/useFocusStepTitle";

import { OPTION_LETTERS, STAGE, answeredCount, optionIndex } from "./content";
import { TIPS, NO_HINTS } from "./copy";
import type { Pretest } from "./usePretest";

const BUSY = "disabled:bg-[#e4e2f0]!";

function Heading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-2 text-center">
      <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">{eyebrow}</p>
      <h2 {...STEP_TITLE} className="outline-none w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
        {title}
      </h2>
      <p className="w-full text-[17px] leading-[26px] text-body">{subtitle}</p>
    </div>
  );
}

/**
 * "Avance de preguntas": 10 px dots. Figma tells the states apart only by colour; to meet WCAG
 * 1.4.1 they also differ in shape: the current one is a wide blue pill, an answered one a filled
 * dot and a pending one a ring (both #8680C0, 3.6:1 on white).
 */
function QuestionDots({ pretest }: { pretest: Pretest }) {
  return (
    <ol aria-label="Avance de preguntas" className="flex items-center gap-2">
      {pretest.questions.map((question, i) => (
        <li
          key={question.key}
          aria-current={i === pretest.index ? "step" : undefined}
          aria-label={`Pregunta ${i + 1}${pretest.answers[i] ? ", respondida" : ""}`}
          className={cn(
            "h-2.5 rounded-full transition-[width,background-color] duration-150",
            i === pretest.index
              ? "w-6 bg-brand-blue"
              : pretest.answers[i]
                ? "w-2.5 bg-field-mobile"
                : "w-2.5 border-2 border-field-mobile bg-white",
          )}
        />
      ))}
    </ol>
  );
}

/** The chosen answer could not be saved in the backend and was undone. */
function SaveFailed({ pretest }: { pretest: Pretest }) {
  return (
    <p aria-live="polite" className="w-full text-center text-sm font-semibold text-brand-deep empty:hidden">
      {pretest.saveFailed ? "No pudimos guardar tu respuesta. Elígela de nuevo." : ""}
    </p>
  );
}

function QuestionScreen({ pretest }: { pretest: Pretest }) {
  const question = pretest.questions[pretest.index];
  const name = `pretest-desktop-${pretest.index}`;
  return (
    <>
      <Heading
        eyebrow={`ANTES DE CONOCER EL CASO · PREGUNTA ${pretest.index + 1} DE ${pretest.questions.length}`}
        title={question.title}
        subtitle="Responde según tus conocimientos actuales. Selecciona una opción."
      />
      <QuestionDots pretest={pretest} />
      <div role="radiogroup" aria-label={question.title} className="flex w-full flex-col gap-3">
        {question.options.map((option, i) => {
          const letter = OPTION_LETTERS[i];
          const selected = pretest.current === letter;
          return (
            <label
              key={letter}
              className={cn(
                "flex w-full cursor-pointer items-center gap-4 rounded-[14px] py-4 pr-[22px] pl-[18px] transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-blue has-[input:focus-visible]:ring-offset-2",
                selected
                  ? "border-2 border-brand-blue bg-tint"
                  : "border border-field bg-white hover:bg-page",
              )}
            >
              <input
                type="radio"
                name={name}
                value={letter}
                checked={selected}
                onChange={() => pretest.select(letter)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-[10px] text-base font-semibold",
                  selected ? "bg-brand-blue text-white" : "bg-[#ededf7] text-brand-deep",
                )}
              >
                {letter}
              </span>
              <span className="min-w-px flex-1 text-[17px] font-semibold text-brand-deep">
                {option.text}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-xl",
                  selected ? "bg-brand-blue text-white" : "border-2 border-field bg-white",
                )}
              >
                {selected && <Icon name="check" size={14} className="motion-ok:animate-pop" />}
              </span>
            </label>
          );
        })}
      </div>
      <SaveFailed pretest={pretest} />
      <p className="w-full text-center text-sm leading-[21px] text-brand-stone">{NO_HINTS}</p>
      <div className="flex w-full items-center justify-between">
        {pretest.index === 0 ? (
          <ButtonLink href={ROUTES.instructions} variant="outline" icon="arrow-left">
            Volver a instrucciones
          </ButtonLink>
        ) : (
          <Button variant="outline" icon="arrow-left" onClick={pretest.previous}>
            Anterior
          </Button>
        )}
        {!pretest.current ? (
          <Button disabled icon="lock" iconClassName="size-[18px]" className={BUSY}>
            Elige una opción
          </Button>
        ) : (
          <Button onClick={pretest.next}>
            {pretest.isLast ? "Revisar respuestas" : "Siguiente pregunta"}
          </Button>
        )}
      </div>
    </>
  );
}

function ReviewScreen({ pretest }: { pretest: Pretest }) {
  return (
    <>
      <Heading
        eyebrow="ANTES DE CONOCER EL CASO"
        title="Revisa tus respuestas"
        subtitle="Puedes corregir cualquier respuesta antes del envío definitivo."
      />
      <p className="flex items-center gap-1.5 rounded-[14px] bg-[#e8f6ee] py-[5px] pr-2.5 pl-2 text-[13px] font-semibold text-[#1f7a4d]">
        <Icon name="check" size={14} />
        {answeredCount(pretest.answers)} de {pretest.questions.length} respondidas{pretest.illustrative ? " · Ejemplo ilustrativo" : ""}
      </p>
      <ol className="flex w-full flex-col gap-2.5">
        {pretest.questions.map((question, i) => {
          const letter = pretest.answers[i];
          return (
            <li
              key={question.key}
              className="flex w-full items-center gap-3 rounded-xl bg-page py-3.5 pr-2.5 pl-[18px]"
            >
              <div className="flex min-w-px flex-1 flex-col gap-0.5 text-[15px]">
                <p className="font-semibold text-brand-deep">
                  {i + 1} · {question.short}
                </p>
                <p className="text-body">
                  {letter
                    ? `${letter} · ${question.options[optionIndex(letter)].short}`
                    : "Sin responder"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => pretest.edit(i)}
                aria-label={`Editar la respuesta ${i + 1}`}
                className="inline-flex items-center gap-2 rounded-lg p-2 text-[15px] font-semibold text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                <Icon name="edit" size={18} />
                Editar
              </button>
            </li>
          );
        })}
      </ol>
      <p className="w-full text-center text-sm leading-[21px] text-brand-stone">{NO_HINTS}</p>
      <div className="flex w-full items-center justify-between">
        <Button variant="outline" icon="arrow-left" onClick={pretest.backToQuestions}>
          Volver a preguntas
        </Button>
        <Button icon="send" onClick={pretest.submit}>
          Enviar evaluación
        </Button>
      </div>
    </>
  );
}

function StatusScreen({ pretest }: { pretest: Pretest }) {
  switch (pretest.screen) {
    case "sending":
      return (
        <>
          <Heading
            eyebrow="ENVÍO EN CURSO"
            title="Estamos enviando tu evaluación"
            subtitle="Espera la confirmación antes de continuar."
          />
          <Notice tone="info" icon="loader" spin title="Confirmación pendiente" role="status">
            Estamos esperando la confirmación del envío. Mantén esta página abierta. Cuando termine
            el envío podrás continuar con el caso.
          </Notice>
          <div className="flex w-full justify-end">
            <Button disabled icon="loader" iconClassName="motion-ok:animate-spin" className={BUSY}>
              Enviando…
            </Button>
          </div>
        </>
      );
    case "error":
      return (
        <>
          <Heading
            eyebrow="ENVÍO SIN CONFIRMAR"
            title="No pudimos confirmar el envío"
            subtitle="Reintenta el envío para comprobar su estado y continuar."
          />
          <Notice tone="danger" icon="alert" title="Puedes volver a intentarlo" role="alert">
            Si el envío ya se completó, al reintentar podrás continuar desde la confirmación.
          </Notice>
          <p className="w-full text-center text-sm leading-[21px] text-brand-stone">
            Si el problema continúa, podrás volver a revisar tus respuestas.
          </p>
          <div className="flex w-full items-center justify-between">
            <Button variant="outline" icon="arrow-left" onClick={pretest.backToReview}>
              Volver a revisión
            </Button>
            <Button icon="refresh" onClick={pretest.submit}>
              Reintentar envío
            </Button>
          </div>
        </>
      );
    default:
      return (
        <>
          <Heading
            eyebrow="ENVÍO CONFIRMADO"
            title="Evaluación inicial enviada"
            subtitle="Tus respuestas y el resultado quedaron asociados a esta sesión."
          />
          <Notice tone="success" icon="check" title="Listo para el caso" role="status">
            La evaluación inicial ya está registrada en esta sesión.
          </Notice>
          <Notice tone="info" icon="arrow-right" title="Siguiente paso">
            Ahora puedes conocer el contexto del caso. Las respuestas correctas no se
            muestran en esta etapa.
          </Notice>
          <div className="flex w-full justify-end">
            <ButtonLink href={ROUTES.caseIntro}>Conocer el caso</ButtonLink>
          </div>
        </>
      );
  }
}

/** Figma 277:795, 277:903, 277:1013, 277:1140, 277:1231 and 277:1316 (desktop). */
export function PretestDesktop({ pretest, image }: { pretest: Pretest; image?: string }) {
  const direction = useStepDirection(pretest.step);
  return (
    <DesktopFrame
      rail={{ active: "progress" }}
      eyebrow={pretest.scenarioTitle ?? "EVALUACIÓN INICIAL"}
      title="¿Qué sabes sobre ética?"
      aside={<StageProgress stage={STAGE.current} total={STAGE.total} />}
    >
      <ViewCard width={920}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner image={image} nukyo={pretest.nukyo} />
        <TipBubble>{TIPS[pretest.screen]}</TipBubble>
        <StepTransition
          stepKey={pretest.step}
          direction={direction}
          className="flex w-full flex-col items-center gap-5"
        >
          {pretest.screen === "question" && <QuestionScreen pretest={pretest} />}
          {pretest.screen === "review" && <ReviewScreen pretest={pretest} />}
          {["sending", "error", "sent"].includes(pretest.screen) && <StatusScreen pretest={pretest} />}
        </StepTransition>
      </ViewCard>
    </DesktopFrame>
  );
}
