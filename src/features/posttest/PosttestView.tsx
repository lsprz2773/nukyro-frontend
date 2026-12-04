"use client";

import Image from "next/image";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { BannerPhoto, StageBanner } from "@/components/ui/StageBanner";
import { StepTransition, useStepDirection } from "@/components/ui/StepTransition";
import { TipBubble } from "@/components/ui/TipBubble";
import { ClosingDesktopFrame, ClosingMobileFrame, CLOSING_STAGES } from "@/features/closing/ClosingLayout";
import { cn } from "@/lib/cn";
import { STEP_TITLE, useFocusStepTitle } from "@/lib/useFocusStepTitle";

import { EvaluationOptions } from "@/features/assessments/EvaluationOptions";
import { scenarioBanner } from "@/lib/scenario-banner";
import type { AssessmentData } from "@/lib/assessment";

import { HINT, TIP, pad, visibleQuestions, type FinalEvaluationKind } from "./content";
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
  const { numbers, more } = visibleQuestions(posttest.index, posttest.questions.length);
  const desktop = variant === "desktop";
  return (
    <ol aria-label={posttest.copy.progressLabel} className={cn("flex items-center", desktop ? "gap-2" : "gap-3")}>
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

/** Save or send error of the backend. */
function EvaluationError({ posttest }: { posttest: Posttest }) {
  return (
    <p role="alert" className="w-full text-center text-sm font-semibold text-brand-deep empty:hidden">
      {posttest.error ?? ""}
    </p>
  );
}

/** Figma 280:395 · "Vista 10 — Postest" (desktop). */
export function PosttestDesktop({ posttest, image }: { posttest: Posttest; image?: string }) {
  const question = posttest.questions[posttest.index];
  const direction = useStepDirection(posttest.index);
  return (
    <ClosingDesktopFrame eyebrow={posttest.copy.eyebrow} title={posttest.copy.title} stage={CLOSING_STAGES[posttest.kind]}>
      <ViewCard width={920}>
        <StageBanner image={image} nukyo={posttest.nukyo} />
        <TipBubble>{TIP}</TipBubble>
        <StepTransition stepKey={posttest.index} direction={direction} className="flex w-full flex-col items-center gap-5">
          <div className="flex w-full flex-col items-center gap-2 text-center">
            <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">
              {posttest.copy.questionEyebrow(pad(posttest.index + 1))}
            </p>
            <h2 {...STEP_TITLE} className="outline-none w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
              {question.title}
            </h2>
            <p className="w-full text-[17px] leading-[26px] text-body">{posttest.copy.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-[13px] font-semibold text-brand-stone">Tu avance</p>
            <ProgressNumbers posttest={posttest} variant="desktop" />
          </div>
          <EvaluationOptions
            question={question}
            selected={posttest.current}
            onSelect={posttest.select}
            name={`${posttest.kind}-desktop-${posttest.index}`}
            variant="desktop"
          />
          <EvaluationError posttest={posttest} />
          <p className="w-full text-center text-sm leading-[21px] text-brand-stone">{HINT}</p>
          <div className="flex w-full items-center justify-between">
            {posttest.index === 0 ? (
              <ButtonLink href={posttest.copy.back} variant="outline" icon="arrow-left">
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
              <Button icon="flag" onClick={posttest.next} disabled={posttest.sending} aria-busy={posttest.sending}>
                {posttest.sending ? "Enviando…" : posttest.copy.finishLabel}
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
export function PosttestMobile({ posttest, image }: { posttest: Posttest; image?: string }) {
  const question = posttest.questions[posttest.index];
  const direction = useStepDirection(posttest.index);
  const number = pad(posttest.index + 1);
  return (
    <ClosingMobileFrame
      navigation={posttest.copy.mobile.navigation}
      stage={CLOSING_STAGES[posttest.kind]}
      title={posttest.copy.mobile.title}
      highlight={posttest.copy.mobile.highlight}
      subtitle={posttest.copy.mobile.subtitle}
    >
      <BannerPhoto image={image} />
      <MobileCard>
        <div className="flex w-full items-center gap-3 p-1">
          <Image src="/images/activity-analyze.png" alt="" width={32} height={32} className="shrink-0" />
          <h2 className="min-w-px flex-1 font-display text-xl leading-7 font-bold text-brand-deep">
            Sobre esta evaluación
          </h2>
        </div>
        <p className="w-full text-base leading-[23px] text-brand-deep">{posttest.copy.mobile.about}</p>
        <p className="w-full text-[15px] leading-[21px] text-brand-stone">
          Lee cada pregunta y elige la alternativa que consideres más adecuada.
        </p>
      </MobileCard>
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">Tu avance</h2>
        <p className="w-full text-base leading-[23px] text-brand-deep">Pregunta {number}</p>
        <div
          role="progressbar"
          aria-label={`Avance: ${posttest.copy.progressLabel.toLowerCase()}`}
          aria-valuemin={0}
          aria-valuemax={posttest.questions.length}
          aria-valuenow={posttest.index + 1}
          className="relative h-3 w-full overflow-hidden rounded-full bg-brand-pale"
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-brand-gradient motion-ok:transition-[width] motion-ok:duration-400 motion-ok:ease-soft"
            style={{ width: `${((posttest.index + 1) / posttest.questions.length) * 100}%` }}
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
          <EvaluationOptions
            question={question}
            selected={posttest.current}
            onSelect={posttest.select}
            name={`${posttest.kind}-mobile-${posttest.index}`}
            variant="mobile"
          />
          <EvaluationError posttest={posttest} />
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
            <Button variant="gradient" onClick={posttest.next} disabled={!posttest.current || posttest.sending}>
              {posttest.isLast ? (posttest.sending ? "Enviando…" : posttest.copy.finishLabel) : "Siguiente pregunta"}
            </Button>
          </div>
        </MobileCard>
      </StepTransition>
      <div className="w-full p-4">
        <NukyoTip state={posttest.nukyo}>{TIP}</NukyoTip>
      </div>
    </ClosingMobileFrame>
  );
}

/**
 * Postest, and the causal understanding evaluation with the same design (`kind`). `data` is the
 * evaluation of the current session (from the backend); without it, the preview's sample questions.
 */
export function PosttestView({ kind = "posttest", data }: { kind?: FinalEvaluationKind; data?: AssessmentData }) {
  const image = scenarioBanner(data?.scenarioKey);
  const posttest = usePosttest({ kind, data });
  useFocusStepTitle(posttest.index);
  return (
    <ResponsiveView
      desktop={<PosttestDesktop posttest={posttest} image={image} />}
      mobile={<PosttestMobile posttest={posttest} image={image} />}
    />
  );
}
