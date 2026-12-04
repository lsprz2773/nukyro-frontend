"use client";

import { MobileFrame } from "@/components/layout/MobileFrame";
import { MobileCard, MobileHeading } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/Highlight";
import { BannerPhoto } from "@/components/ui/StageBanner";
import { MobileStageProgress } from "@/components/ui/StageProgress";
import { StepTransition, useStepDirection } from "@/components/ui/StepTransition";
import { cn } from "@/lib/cn";
import { ROUTES } from "@/lib/routes";
import { STEP_TITLE } from "@/lib/useFocusStepTitle";

import { OPTION_LETTERS, STAGE, answeredCount, optionIndex } from "./content";
import { MOBILE_NOTE, MOBILE_STATUS, TIPS } from "./copy";
import type { Pretest } from "./usePretest";

const SOFT_LINK = "rounded-lg";

function QuestionCard({ pretest }: { pretest: Pretest }) {
  const question = pretest.questions[pretest.index];
  return (
    <MobileCard>
      <div className="flex w-full flex-col gap-3">
        <p className="w-full text-sm leading-5 font-bold text-brand-blue">
          Pregunta {pretest.index + 1} de {pretest.questions.length}
        </p>
        {pretest.illustrative && (
          <p className="w-full rounded-full bg-brand-pale p-1.5 text-xs leading-[17px] text-brand-deep">
            Contenido ilustrativo
          </p>
        )}
      </div>
      <div className="flex w-full flex-col gap-2">
        <h2 {...STEP_TITLE} className="outline-none font-display text-xl leading-7 font-bold text-brand-deep">{question.title}</h2>
        <p className="text-sm leading-5 text-brand-stone">Selecciona una opción.</p>
      </div>
      <div role="radiogroup" aria-label={question.title} className="flex w-full flex-col gap-3">
        {question.options.map((option, i) => {
          const letter = OPTION_LETTERS[i];
          const selected = pretest.current === letter;
          return (
            <label
              key={letter}
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 rounded-xl bg-white p-4 transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-blue",
                selected ? "border-2 border-brand-blue" : "border border-brand-pale hover:bg-page",
              )}
            >
              <input
                type="radio"
                name={`pretest-mobile-${pretest.index}`}
                value={letter}
                checked={selected}
                onChange={() => pretest.select(letter)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="flex h-8 w-9 shrink-0 items-center justify-center text-xl font-bold text-brand-blue"
              >
                {selected ? "◉" : "◯"}
              </span>
              {selected ? (
                <span className="min-w-px flex-1 text-[15px] leading-[21px] text-brand-deep">
                  {option.text}
                  <span className="block">Seleccionada</span>
                </span>
              ) : (
                <span className="min-w-px flex-1 text-base leading-[23px] text-brand-deep">
                  {option.text}
                </span>
              )}
            </label>
          );
        })}
      </div>
      <p aria-live="polite" className="w-full text-sm font-semibold text-brand-deep empty:hidden">
        {pretest.saveFailed ? "No pudimos guardar tu respuesta. Elígela de nuevo." : ""}
      </p>
      <p className="w-full text-sm leading-5 text-brand-stone">
        Puedes revisar tus respuestas antes de enviarlas.
      </p>
    </MobileCard>
  );
}

function ReviewCard({ pretest }: { pretest: Pretest }) {
  return (
    <MobileCard>
      <h2 {...STEP_TITLE} className="outline-none w-full font-display text-xl leading-7 font-bold text-brand-deep">
        Revisa tus respuestas
      </h2>
      <p className="w-full text-sm leading-5 text-brand-stone">
        {answeredCount(pretest.answers)} de {pretest.questions.length} respondidas{pretest.illustrative ? " · Ejemplo ilustrativo" : ""}
      </p>
      <ol className="flex w-full flex-col gap-2">
        {pretest.questions.map((question, i) => {
          const letter = pretest.answers[i];
          return (
            <li
              key={question.key}
              className="flex w-full flex-col gap-3 rounded-xl border border-brand-pale bg-white p-3"
            >
              <div className="flex w-full flex-col gap-1 text-sm leading-5">
                <p className="font-bold text-brand-deep">
                  {i + 1} · {question.short}
                </p>
                <p className="text-brand-stone">
                  {letter
                    ? `${letter} · ${question.options[optionIndex(letter)].short}`
                    : "Sin responder"}
                </p>
              </div>
              <Button
                variant="soft"
                onClick={() => pretest.edit(i)}
                aria-label={`Editar la respuesta ${i + 1}`}
              >
                Editar
              </Button>
            </li>
          );
        })}
      </ol>
    </MobileCard>
  );
}

function StatusCard({ screen }: { screen: "sending" | "error" | "sent" }) {
  const status = MOBILE_STATUS[screen];
  return (
    <MobileCard>
      <p
        role={screen === "error" ? "alert" : "status"}
        className="w-full text-sm leading-5 font-bold text-brand-blue"
      >
        {status.eyebrow}
      </p>
      <h2 {...STEP_TITLE} className="outline-none w-full font-display text-2xl leading-[30px] font-bold text-brand-deep">
        {status.title}
      </h2>
      <p className="w-full text-lg leading-[26px] text-brand-deep">{status.subtitle}</p>
      <div className="flex w-full flex-col gap-2 rounded-xl bg-[#f0efff] p-4 text-brand-deep">
        <p className="text-base leading-[23px] font-bold">{status.summary.title}</p>
        <p className="text-[15px] leading-[21px]">{status.summary.text}</p>
      </div>
    </MobileCard>
  );
}

function Actions({ pretest }: { pretest: Pretest }) {
  switch (pretest.screen) {
    case "question":
      return (
        <>
          <ButtonLink href={ROUTES.instructions} variant="soft" className={SOFT_LINK}>
            Volver a instrucciones
          </ButtonLink>
          <Button variant="gradient" onClick={pretest.next} disabled={!pretest.current}>
            {pretest.isLast ? "Revisar respuestas" : "Siguiente pregunta"}
          </Button>
        </>
      );
    case "review":
      return (
        <>
          <Button variant="soft" onClick={pretest.backToQuestions}>
            Volver a preguntas
          </Button>
          <Button variant="gradient" onClick={pretest.submit}>
            Enviar evaluación
          </Button>
        </>
      );
    case "sending":
      return (
        <Button variant="soft" disabled>
          Enviando…
        </Button>
      );
    case "error":
      return (
        <>
          <Button variant="soft" onClick={pretest.backToReview}>
            Volver a revisión
          </Button>
          <Button variant="gradient" onClick={pretest.submit}>
            Reintentar envío
          </Button>
        </>
      );
    default:
      return (
        <ButtonLink href={ROUTES.caseIntro} variant="gradient">
          Conocer el caso
        </ButtonLink>
      );
  }
}

/** Figma 180:3073, 180:3171, 180:3269, 180:3362, 180:3426 and 180:3493 (mobile). */
export function PretestMobile({ pretest, image }: { pretest: Pretest; image?: string }) {
  const note = MOBILE_NOTE[pretest.screen];
  const direction = useStepDirection(pretest.step);
  return (
    <MobileFrame navigation="Evaluación inicial">
      <div className="flex w-full flex-col gap-2">
        <MobileStageProgress stage={STAGE.current} total={STAGE.total} />
        <MobileHeading
          title={
            <>
              ¿Qué sabes sobre<Highlight> ética?</Highlight>
            </>
          }
          subtitle={pretest.scenarioTitle ? `Evaluación inicial · ${pretest.scenarioTitle}` : "Evaluación inicial"}
        />
      </div>
      <BannerPhoto image={image} />
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          Antes de conocer el caso
        </h2>
        <p className="w-full text-base leading-[23px] text-brand-stone">
          Responde según tus conocimientos actuales. Compararemos esta evaluación con la posterior.
        </p>
        {[
          ["Una pregunta a la vez", "Puedes avanzar y regresar para revisar."],
          [
            "Sin pistas sobre las respuestas",
            "No se mostrarán respuestas correctas durante esta evaluación.",
          ],
        ].map(([title, text]) => (
          <div key={title} className="flex w-full flex-col gap-1.5 text-brand-deep">
            <p className="text-base leading-[23px] font-bold">{title}</p>
            <p className="text-sm leading-5">{text}</p>
          </div>
        ))}
      </MobileCard>
      <MobileCard className="gap-2">
        <h2 className="w-full font-display text-lg leading-[26px] font-bold text-brand-deep">
          {note.title}
        </h2>
        <p className="w-full text-sm leading-5 text-brand-stone">{note.text}</p>
      </MobileCard>
      <StepTransition stepKey={pretest.step} direction={direction} className="flex w-full flex-col gap-4">
        {pretest.screen === "question" && <QuestionCard pretest={pretest} />}
        {pretest.screen === "review" && <ReviewCard pretest={pretest} />}
        {(pretest.screen === "sending" || pretest.screen === "error" || pretest.screen === "sent") && (
          <StatusCard screen={pretest.screen} />
        )}
        <div className="flex w-full flex-col gap-3">
          <Actions pretest={pretest} />
        </div>
      </StepTransition>
      <div className="w-full p-4">
        <NukyoTip state={pretest.nukyo}>{TIPS[pretest.screen]}</NukyoTip>
      </div>
    </MobileFrame>
  );
}
