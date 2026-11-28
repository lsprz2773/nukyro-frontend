"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode, type RefObject } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { StageBanner } from "@/components/ui/StageBanner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TextLink } from "@/components/ui/TextLink";
import { TipBubble } from "@/components/ui/TipBubble";
import { ClosingDesktopFrame, ClosingMobileFrame, CLOSING_STAGES } from "@/features/closing/ClosingLayout";
import { ROUTES, type Route } from "@/lib/routes";

import { SUMMARY, TIP, type SummaryContent, type SummaryState } from "./content";

const REVISIT = "Puedes volver a consultar este resumen desde esta sesión.";

/** "Encuesta de utilidad · Voluntaria": shown until it is skipped. */
interface Survey {
  visible: boolean;
  /** "Responder encuesta". */
  answer: () => void;
  /** "Omitir": hides the survey and moves the focus to the main action. */
  skip: () => void;
}

interface ViewProps {
  content: SummaryContent;
  survey: Survey;
  /** Main action ("Volver al inicio" / "Continuar evaluación"), focused after skipping. */
  actionRef: RefObject<HTMLAnchorElement | null>;
}

/** "Tarjeta · …" of the desktop results: icon box, title and content. */
function ResultCard({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-px flex-1 flex-col items-start gap-2 rounded-[14px] border border-line bg-white p-[18px]">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-white text-brand-blue">
        <Icon name={icon} size={20} />
      </span>
      <h3 className="w-full text-base font-semibold text-brand-deep">{title}</h3>
      {children}
    </section>
  );
}

function Score({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-px flex-1 flex-col gap-0.5 rounded-[10px] bg-page px-3 py-2.5">
      <p className="text-[13px] text-brand-stone">{label}</p>
      <p className="font-display text-[22px] leading-7 font-bold text-brand-deep">{value}</p>
    </div>
  );
}

/** Figma 280:922, 280:1082 and 280:1245 · "Vista 12 — Resumen" (desktop). */
export function SummaryDesktop({ content, survey, actionRef }: ViewProps) {
  return (
    <ClosingDesktopFrame eyebrow="CIERRE · CASO DE BECAS" title="Tu aprendizaje" stage={CLOSING_STAGES.summary}>
      <ViewCard width={920}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner image="/images/case-scholarship.png" nukyo={content.nukyo} />
        <TipBubble>{TIP}</TipBubble>
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">
            RESUMEN DE RESULTADOS · CASO DE BECAS
          </p>
          <h2 className="w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
            Tu experiencia
          </h2>
        </div>
        <Notice tone={content.notice.tone} icon={content.notice.icon} role="status">
          {content.notice.text}
        </Notice>
        <div className="flex w-full items-start gap-4">
          <ResultCard icon="case" title="Caso de becas">
            <StatusBadge tone="success" icon="check">
              Desenlace alcanzado
            </StatusBadge>
            <TextLink href={ROUTES.outcome} icon="arrow-right" iconPosition="end">
              Ver desenlace del caso
            </TextLink>
          </ResultCard>
          <ResultCard icon="chart" title="Evaluaciones · Antes y después">
            <StatusBadge tone={content.evaluations.badge.tone} icon={content.evaluations.badge.icon}>
              {content.evaluations.badge.text}
            </StatusBadge>
            <div className="flex w-full items-start gap-3">
              <Score {...content.pretest} />
              <Score {...content.posttest} />
            </div>
            <p className="w-full text-sm leading-[21px] text-body">{content.change.desktop}</p>
          </ResultCard>
        </div>
        <div className="flex w-full items-start gap-4">
          <ResultCard icon="target" title="Aplicación a situaciones nuevas">
            <p className="w-full text-[15px] leading-[22px] text-body">{content.transfer.text}</p>
            <StatusBadge tone={content.transfer.badge.tone} icon={content.transfer.badge.icon}>
              {content.transfer.badge.text}
            </StatusBadge>
          </ResultCard>
          <ResultCard icon="list" title="Decisiones y consecuencias">
            <p className="w-full text-[15px] leading-[22px] text-body">{content.causal.text}</p>
            <StatusBadge tone={content.causal.badge.tone} icon={content.causal.badge.icon}>
              {content.causal.badge.text}
            </StatusBadge>
            <TextLink href={ROUTES.journey} icon="arrow-right" iconPosition="end">
              Consultar mi recorrido
            </TextLink>
          </ResultCard>
        </div>
        {survey.visible && (
          <section
            aria-label="Encuesta de utilidad"
            className="flex w-full items-center gap-4 rounded-[14px] bg-tint py-4 pr-4 pl-5"
          >
            <Icon name="star" size={22} className="shrink-0 text-brand-blue" />
            <div className="flex min-w-px flex-1 flex-col gap-0.5">
              <h3 className="text-base font-semibold text-brand-deep">Encuesta de utilidad · Voluntaria</h3>
              <p className="text-sm text-body">Omitir no impide continuar.</p>
            </div>
            <button
              type="button"
              onClick={survey.skip}
              className="shrink-0 rounded-lg p-2 text-[15px] font-semibold text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              Omitir
            </button>
            <button
              type="button"
              onClick={survey.answer}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand-blue bg-white py-2.5 pr-4 pl-3.5 text-sm font-semibold text-brand-blue outline-none hover:bg-soft focus-visible:shadow-[inset_0_0_0_3px_#202038]"
            >
              <Icon name="arrow-right" size={20} className="shrink-0" />
              Responder encuesta
            </button>
          </section>
        )}
        <div className="flex w-full items-center justify-end">
          <ButtonLink ref={actionRef} href={content.action.href} icon={content.action.icon}>
            {content.action.label}
          </ButtonLink>
        </div>
        <p className="w-full text-center text-sm leading-[21px] text-brand-stone">{REVISIT}</p>
      </ViewCard>
    </ClosingDesktopFrame>
  );
}

/** Lilac pill of the mobile cards ("Ejemplo ilustrativo", "✓ Resultado disponible"…). */
function Pill({ children }: { children: ReactNode }) {
  return (
    <p className="w-full rounded-full bg-brand-pale p-2 text-xs leading-[17px] text-brand-deep">{children}</p>
  );
}

function MobileTitle({ children }: { children: ReactNode }) {
  return <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">{children}</h2>;
}

function MobileScore({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-px flex-1 flex-col gap-1 rounded-xl bg-brand-pale px-4 py-3 font-bold">
      <p className="text-[13px] leading-[19px] text-brand-deep">{label}</p>
      <p className="font-display text-2xl leading-[30px] text-brand-deep">{value}</p>
    </div>
  );
}

/** "Acceso · …" of "Accesos de consulta": card link with a chevron. */
function AccessLink({ href, title, text }: { href: Route; title: string; text: string }) {
  return (
    <Link
      href={href}
      className="relative flex w-full flex-col gap-1.5 rounded-xl border border-brand-pale bg-white p-3 pr-10 text-brand-deep outline-none hover:bg-page focus-visible:ring-2 focus-visible:ring-brand-blue"
    >
      <span className="font-display text-lg leading-[26px] font-bold">{title}</span>
      <span className="text-sm leading-5">{text}</span>
      <Icon name="chevron-right" size={20} className="absolute top-[15px] right-[11px]" />
    </Link>
  );
}

/** Figma 176:551, 180:4485 and 180:4590 · "Móvil · Vista 12 — Resumen". */
export function SummaryMobile({ content, survey, actionRef }: ViewProps) {
  return (
    <ClosingMobileFrame
      navigation="Cierre  /  Caso de becas"
      stage={CLOSING_STAGES.summary}
      title="Tu"
      highlight="aprendizaje"
      subtitle="Resumen de resultados · Caso de becas"
    >
      <MobileCard>
        <MobileTitle>Tu experiencia</MobileTitle>
        <div className="flex w-full flex-col gap-1.5 text-brand-deep">
          <h3 className="font-display text-lg leading-[26px] font-bold">Caso de becas</h3>
          <p className="text-sm leading-5">✓ Desenlace alcanzado</p>
        </div>
        <div className="flex w-full flex-col gap-1.5 text-brand-deep">
          <h3 className="font-display text-lg leading-[26px] font-bold">Evaluaciones</h3>
          <p className="text-sm leading-5">{content.evaluations.mobile}</p>
        </div>
        <p className="w-full text-sm leading-5 text-brand-stone">
          Los resultados se muestran según el estado de cada evaluación.
        </p>
      </MobileCard>
      <MobileCard>
        <MobileTitle>Accesos de consulta</MobileTitle>
        <AccessLink href={ROUTES.outcome} title="Ver desenlace del caso" text="Resultado del proyecto ficticio" />
        <AccessLink href={ROUTES.journey} title="Consultar mi recorrido" text="Decisiones y consecuencias" />
      </MobileCard>
      <p role="status" className="w-full rounded-xl bg-brand-pale p-3 text-sm leading-5 text-brand-deep">
        {content.notice.mobile}
      </p>
      <MobileCard>
        <div className="flex w-full flex-col gap-3">
          <MobileTitle>Antes y después</MobileTitle>
          <Pill>Ejemplo ilustrativo</Pill>
        </div>
        <div className="flex w-full items-center gap-3">
          <MobileScore {...content.pretest} />
          <MobileScore {...content.posttest} />
        </div>
        <p className="w-full rounded-lg bg-brand-pale p-2 font-display text-sm leading-5 font-bold text-indigo">
          {content.change.mobile}
        </p>
      </MobileCard>
      <MobileCard className="gap-2">
        <div className="flex w-full flex-col gap-3">
          <MobileTitle>Aplicación a situaciones nuevas</MobileTitle>
          <Pill>{content.transfer.mobile}</Pill>
        </div>
        <p className="w-full text-sm leading-5 text-brand-stone">{content.transfer.text}</p>
      </MobileCard>
      <MobileCard className="gap-1.5">
        <div className="flex w-full flex-col gap-3">
          <MobileTitle>Comprensión de tu recorrido</MobileTitle>
          <Pill>{content.causal.mobile}</Pill>
        </div>
        <p className="w-full text-sm leading-5 text-brand-stone">{content.causal.text}</p>
      </MobileCard>
      {survey.visible && (
        <MobileCard className="gap-1.5">
          <div className="flex w-full flex-col gap-3">
            <MobileTitle>Encuesta de utilidad</MobileTitle>
            <Pill>Voluntaria</Pill>
          </div>
          <div className="flex w-full flex-col items-start gap-3 text-sm leading-5">
            <button
              type="button"
              onClick={survey.answer}
              className="w-full rounded text-left font-display font-bold text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              Responder encuesta →
            </button>
            <button
              type="button"
              onClick={survey.skip}
              className="w-full rounded text-left text-brand-stone outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              Omitir · No impide continuar
            </button>
          </div>
        </MobileCard>
      )}
      <div className="flex w-full flex-col gap-3">
        <p className="w-full text-xs leading-[17px] text-brand-stone">{REVISIT}</p>
        <ButtonLink ref={actionRef} href={content.action.href} variant="gradient">
          {content.action.label}
        </ButtonLink>
      </div>
      <div className="w-full p-4">
        <NukyoTip state={content.nukyo}>{TIP}</NukyoTip>
      </div>
    </ClosingMobileFrame>
  );
}

export function SummaryView({ initialState = "available" }: { initialState?: SummaryState }) {
  // TODO(backend): the state comes from the results of the session.
  const content = SUMMARY[initialState];
  const [surveyVisible, setSurveyVisible] = useState(true);
  const desktopAction = useRef<HTMLAnchorElement>(null);
  const mobileAction = useRef<HTMLAnchorElement>(null);

  function skip() {
    // TODO(backend): record that the survey was skipped.
    setSurveyVisible(false);
    const target = desktopAction.current?.offsetParent ? desktopAction.current : mobileAction.current;
    target?.focus();
  }

  function answer() {
    // TODO(backend): open the usefulness survey (its link comes from the backend).
  }

  const survey: Survey = { visible: surveyVisible, answer, skip };
  return (
    <ResponsiveView
      desktop={<SummaryDesktop content={content} survey={survey} actionRef={desktopAction} />}
      mobile={<SummaryMobile content={content} survey={survey} actionRef={mobileAction} />}
    />
  );
}
