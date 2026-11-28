"use client";

import Image from "next/image";

import { Icon } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { StageBanner } from "@/components/ui/StageBanner";
import { StepTransition, useStepDirection } from "@/components/ui/StepTransition";
import { TipBubble } from "@/components/ui/TipBubble";
import { ClosingDesktopFrame, ClosingMobileFrame, CLOSING_STAGES } from "@/features/closing/ClosingLayout";
import { cn } from "@/lib/cn";
import { ROUTES } from "@/lib/routes";
import { STEP_TITLE, useFocusStepTitle } from "@/lib/useFocusStepTitle";

import { HINT, OPTION_LETTERS, QUESTIONS, TIP, pad, visibleQuestions } from "./content";
import { usePosttest, type Posttest } from "./usePosttest";

/** Disabled "Elige una opción" of the desktop design (#e4e2f0). */
const BUSY = "disabled:bg-[#e4e2f0]!";

/** "Tu avance": numbered pills that open an answered question. */
function ProgressNumbers({
  posttest,
  variant,
}: {
  posttest: Posttest;
  variant: "desktop" | "mobile";
}) {
  const { numbers, more } = visibleQuestions(posttest.index);
  const desktop = variant === "desktop";
  return (
    <ol aria-label="Preguntas del postest" className={cn("flex items-center", desktop ? "gap-2" : "gap-3")}>
      {numbers.map((i) => {
        const current = i === posttest.index;
        return (
          <li key={i}>
            <button
              type="button"
              onClick={() => posttest.open(i)}
              disabled={!posttest.canOpen(i)}
              aria-current={current ? "step" : undefined}
              aria-label={`Pregunta ${i + 1}${posttest.answers[i] ? ", respondida" : ""}`}
              className={cn(
                "outline-none focus-visible:ring-2 focus-visible:ring-brand-blue disabled:cursor-not-allowed",
                desktop
                  ? "rounded-[14px] px-2.5 py-[5px] text-[13px] font-semibold"
                  : "flex h-12 w-[54px] items-center justify-center rounded-xl px-2 text-base leading-[22px] font-bold",
                // Desktop: the current number also gets a blue border, not only a colour (WCAG 1.4.1).
                desktop
                  ? current
                    ? "bg-tint text-brand-blue shadow-[inset_0_0_0_1.5px_#4737ff]"
                    : "bg-page text-brand-stone hover:bg-tint"
                  : current
                    ? "bg-brand-gradient text-white"
                    : "bg-soft text-brand-deep hover:bg-brand-pale/60",
              )}
            >
              {pad(i + 1)}
            </button>
          </li>
        );
      })}
      {more && (
        <li
          aria-hidden="true"
          className={
            desktop
              ? "rounded-[14px] bg-page px-2.5 py-[5px] text-[13px] font-semibold text-brand-stone"
              : "w-[19px] text-xl leading-7 text-brand-stone"
          }
        >
          …
        </li>
      )}
    </ol>
  );
}

/** Figma 280:395 · "Vista 10 — Postest" (desktop). */
export function PosttestDesktop({ posttest }: { posttest: Posttest }) {
  const question = QUESTIONS[posttest.index];
  const direction = useStepDirection(posttest.index);
  return (
    <ClosingDesktopFrame
      eyebrow="EVALUACIÓN POSTERIOR"
      title="Revisa lo aprendido"
      stage={CLOSING_STAGES.posttest}
    >
      <ViewCard width={920}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner nukyo="idle" />
        <TipBubble>{TIP}</TipBubble>
        <StepTransition stepKey={posttest.index} direction={direction} className="flex w-full flex-col items-center gap-5">
          <div className="flex w-full flex-col items-center gap-2 text-center">
            <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">
              POSTEST · CASO DE BECAS · PREGUNTA {pad(posttest.index + 1)}
            </p>
            <h2 {...STEP_TITLE} className="outline-none w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
              {question.title}
            </h2>
            <p className="w-full text-[17px] leading-[26px] text-body">
              Responde según lo aprendido durante el caso de becas. Selecciona una alternativa.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-[13px] font-semibold text-brand-stone">Tu avance</p>
            <ProgressNumbers posttest={posttest} variant="desktop" />
          </div>
          <div role="radiogroup" aria-label={question.title} className="flex w-full flex-col gap-3">
            {question.options.map((text, i) => {
              const letter = OPTION_LETTERS[i];
              const selected = posttest.current === letter;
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
                    name={`posttest-desktop-${posttest.index}`}
                    value={letter}
                    checked={selected}
                    onChange={() => posttest.select(letter)}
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
                  <span className="min-w-px flex-1 text-[17px] font-semibold text-brand-deep">{text}</span>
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
          <p className="w-full text-center text-sm leading-[21px] text-brand-stone">{HINT}</p>
          <div className="flex w-full items-center justify-between">
            {posttest.index === 0 ? (
              <ButtonLink href={ROUTES.journey} variant="outline" icon="arrow-left">
                Anterior
              </ButtonLink>
            ) : (
              <Button variant="outline" icon="arrow-left" onClick={posttest.previous}>
                Anterior
              </Button>
            )}
            {!posttest.current ? (
              <Button disabled icon="lock" iconClassName="size-[18px]" className={BUSY}>
                Elige una opción
              </Button>
            ) : posttest.isLast ? (
              <Button icon="flag" onClick={posttest.next}>
                Finalizar postest
              </Button>
            ) : (
              <Button onClick={posttest.next}>Siguiente pregunta</Button>
            )}
          </div>
        </StepTransition>
      </ViewCard>
    </ClosingDesktopFrame>
  );
}

/** Figma 180:4082 · "Móvil · Vista 10 — Postest". */
export function PosttestMobile({ posttest }: { posttest: Posttest }) {
  const question = QUESTIONS[posttest.index];
  const direction = useStepDirection(posttest.index);
  const number = pad(posttest.index + 1);
  return (
    <ClosingMobileFrame
      navigation="Evaluación  /  Postest"
      stage={CLOSING_STAGES.posttest}
      title="Revisa lo"
      highlight="aprendido"
      subtitle="Postest · Caso de becas"
    >
      <MobileCard>
        <div className="flex w-full items-center gap-3 p-1">
          <Image src="/images/activity-analyze.png" alt="" width={32} height={32} className="shrink-0" />
          <h2 className="min-w-px flex-1 font-display text-xl leading-7 font-bold text-brand-deep">
            Sobre esta evaluación
          </h2>
        </div>
        <p className="w-full text-base leading-[23px] text-brand-deep">
          Responde según lo aprendido durante el caso de becas.
        </p>
        <p className="w-full text-[15px] leading-[21px] text-brand-stone">
          Lee cada pregunta y elige la alternativa que consideres más adecuada.
        </p>
      </MobileCard>
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">Tu avance</h2>
        <p className="w-full text-base leading-[23px] text-brand-deep">Pregunta {number}</p>
        <div
          role="progressbar"
          aria-label="Avance del postest"
          aria-valuemin={0}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={posttest.index + 1}
          className="relative h-3 w-full overflow-hidden rounded-full bg-brand-pale"
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-brand-gradient motion-ok:transition-[width] motion-ok:duration-400 motion-ok:ease-soft"
            style={{ width: `${((posttest.index + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
        <ProgressNumbers posttest={posttest} variant="mobile" />
      </MobileCard>
      <StepTransition stepKey={posttest.index} direction={direction} className="w-full">
        <MobileCard>
          <div className="flex w-full flex-col gap-2">
            <p className="text-xs leading-[17px] font-bold text-brand-blue">PREGUNTA {number}</p>
            <h2 {...STEP_TITLE} className="outline-none font-display text-xl leading-7 font-bold text-brand-deep">{question.title}</h2>
            <p className="text-base leading-[23px] text-brand-stone">Selecciona una alternativa.</p>
          </div>
          <div role="radiogroup" aria-label={question.title} className="flex w-full flex-col gap-3">
            {question.options.map((text, i) => {
              const letter = OPTION_LETTERS[i];
              const selected = posttest.current === letter;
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
                    name={`posttest-mobile-${posttest.index}`}
                    value={letter}
                    checked={selected}
                    onChange={() => posttest.select(letter)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-9 shrink-0 items-center justify-center text-xl font-bold text-brand-blue"
                  >
                    {selected ? "◉" : "◯"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex w-9 shrink-0 items-center rounded-lg bg-brand-pale font-display text-lg leading-[26px] font-bold text-indigo"
                  >
                    {letter}
                  </span>
                  <span className="min-w-px flex-1 text-base leading-[23px] text-brand-deep">{text}</span>
                </label>
              );
            })}
          </div>
          <hr className="h-px w-full border-0 bg-brand-pale" />
          <p className="flex w-full items-center gap-2 text-brand-stone">
            <span aria-hidden="true" className="w-4 shrink-0 text-base leading-[23px]">
              ⓘ
            </span>
            <span className="min-w-px flex-1 text-sm leading-5">{HINT}</span>
          </p>
          <div className="flex w-full flex-col gap-3">
            <Button
              variant="soft"
              onClick={posttest.previous}
              disabled={posttest.index === 0}
              className="rounded-xl"
            >
              Anterior
            </Button>
            <Button variant="gradient" onClick={posttest.next} disabled={!posttest.current}>
              {posttest.isLast ? "Finalizar postest" : "Siguiente pregunta"}
            </Button>
          </div>
        </MobileCard>
      </StepTransition>
      <div className="w-full p-4">
        <NukyoTip>{TIP}</NukyoTip>
      </div>
    </ClosingMobileFrame>
  );
}

export function PosttestView() {
  const posttest = usePosttest();
  useFocusStepTitle(posttest.index);
  return (
    <ResponsiveView
      desktop={<PosttestDesktop posttest={posttest} />}
      mobile={<PosttestMobile posttest={posttest} />}
    />
  );
}
