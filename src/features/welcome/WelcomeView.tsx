"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, MobileHeading, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/Highlight";
import { Notice } from "@/components/ui/Notice";
import { StageBanner } from "@/components/ui/StageBanner";
import { TextLink } from "@/components/ui/TextLink";
import { TipBubble } from "@/components/ui/TipBubble";
import { nukyoForWelcome } from "@/lib/nukyo-state";
import { ROUTES } from "@/lib/routes";
import { useIsDesktop } from "@/lib/useIsDesktop";

import { NewSessionDialog } from "./NewSessionDialog";
import type { SessionBlock, WelcomeState } from "./session";
import { useWelcomeSession, type WelcomeSession } from "./useWelcomeSession";

const TIP = "Lee con calma y considera a las personas involucradas.";
const LIMITS = [
  "No necesitas crear una cuenta. Puedes reanudar tu progreso confirmado desde este mismo navegador mientras la sesión esté disponible.",
  "Si borras los datos del navegador o cambias de dispositivo, no podrás recuperar esa sesión.",
];

const ACTIVITIES = [
  {
    title: "Analizar situaciones",
    text: "Revisa el contexto y compara alternativas.",
    desktopIcon: "search",
    mobileIcon: { image: "/images/activity-analyze.png" },
  },
  {
    title: "Decidir y justificar",
    text: "Elige una opción y explica tus razones cuando se solicite.",
    desktopIcon: "edit",
    mobileIcon: { icon: "shield-check" },
  },
  {
    title: "Revisar lo aprendido",
    text: "Consulta el desenlace y participa en las evaluaciones.",
    desktopIcon: "flag",
    mobileIcon: { icon: "book-open" },
  },
] as const satisfies ReadonlyArray<{
  title: string;
  text: string;
  desktopIcon: IconName;
  mobileIcon: { image: string } | { icon: IconName };
}>;

/** Copy of the session block per state. */
const SESSION_COPY: Record<SessionBlock, { title: string; desktop: string; mobile: string }> = {
  none: {
    title: "Comienza una nueva experiencia.",
    desktop:
      "Primero verás las instrucciones y la información sobre el uso de tus datos. Tus decisiones pueden influir en lo que ocurra después.",
    mobile: "Primero verás las instrucciones y la información sobre el uso de tus datos.",
  },
  "in-progress": {
    title: "Encontramos una sesión en curso.",
    desktop:
      "Continúa desde tu último avance confirmado. Tus decisiones pueden influir en lo que ocurra después.",
    mobile: "Continúa desde tu último avance confirmado.",
  },
  finished: {
    title: "Hay una experiencia terminada disponible.",
    desktop:
      "Vuelve a consultar los resultados y el recorrido de esa experiencia. Tus decisiones pueden influir en lo que ocurra después.",
    mobile: "Vuelve a consultar los resultados y el recorrido de esa experiencia.",
  },
  checking: {
    title: "Comprobando si hay una sesión disponible…",
    desktop:
      "Espera un momento para ver las acciones de acceso. Tus decisiones pueden influir en lo que ocurra después.",
    mobile: "Espera un momento para ver las acciones de acceso.",
  },
  error: {
    title: "No pudimos comprobar tu sesión.",
    desktop: "Reintenta la comprobación. Aún no sabemos si hay progreso recuperable.",
    mobile: "Reintenta la comprobación. Aún no sabemos si hay progreso recuperable.",
  },
};

/** Main and secondary actions of each state (shared by both layouts). */
function sessionActions(session: WelcomeSession, mobile: boolean): ReactNode {
  const main = mobile ? "gradient" : "primary";
  const secondary = mobile ? "soft" : "outline";
  const newSession = (
    <Button variant={secondary} icon={null} onClick={session.openNewSessionDialog}>
      Comenzar nueva sesión
    </Button>
  );
  switch (session.block) {
    case "none":
      return (
        <ButtonLink href={ROUTES.instructions} variant={main}>
          Comenzar
        </ButtonLink>
      );
    case "in-progress":
      return (
        <>
          <ButtonLink href={session.resumeHref} variant={main}>
            Reanudar
          </ButtonLink>
          {newSession}
        </>
      );
    case "finished":
      return (
        <>
          <ButtonLink href={ROUTES.summary} variant={main}>
            Consultar mi resumen
          </ButtonLink>
          {newSession}
        </>
      );
    case "checking":
      return mobile ? (
        <Button variant="gradient" icon={null} disabled>
          Comprobando…
        </Button>
      ) : (
        <Button
          disabled
          icon="loader"
          iconClassName="motion-ok:animate-spin"
          className="disabled:bg-[#e4e2f0]!"
        >
          Comprobando…
        </Button>
      );
    case "error":
      return (
        <Button variant={main} icon={mobile ? undefined : "refresh"} onClick={session.retry}>
          Reintentar
        </Button>
      );
  }
}

/** Figma 276:724, 276:820, 276:918, 276:1016, 276:1118 and 276:1220 (desktop). */
export function WelcomeDesktop({
  session,
  account,
  notice,
}: {
  session: WelcomeSession;
  account?: WelcomeAccount;
  notice?: string;
}) {
  const copy = SESSION_COPY[session.block];
  return (
    <DesktopFrame
      rail={{ active: "home" }}
      eyebrow="BIENVENIDO A NUKYRO"
      title="Simulación educativa"
      aside={
        account ? (
          <p className="flex items-center gap-2 p-2 text-[15px] font-semibold text-brand-deep">
            <Icon name="user" size={18} className="shrink-0 text-brand-blue" />
            <span className="sr-only">Sesión iniciada como </span>
            {account.email}
          </p>
        ) : (
          <TextLink href={ROUTES.login} icon="user">
            Iniciar sesión
          </TextLink>
        )
      }
    >
      <ViewCard width={920}>
        {notice && (
          <Notice tone="success" icon="check" role="status">
            {notice}
          </Notice>
        )}
        <StageBanner image="/images/case-scholarship.png" nukyo={nukyoForWelcome(session.block)} />
        <TipBubble>{TIP}</TipBubble>
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">
            UN CASO, DISTINTAS DECISIONES
          </p>
          <h2 className="w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
            Cada decisión deja una huella
          </h2>
          <p className="w-full text-[17px] leading-[26px] text-body">
            Explora situaciones del desarrollo de software, toma decisiones y descubre sus
            consecuencias en la simulación.
          </p>
        </div>
        <h3 className="w-full text-lg font-semibold text-brand-deep">
          ¿Qué harás durante la experiencia?
        </h3>
        <ul className="flex w-full items-start gap-4">
          {ACTIVITIES.map((activity) => (
            <li
              key={activity.title}
              className="flex min-w-px flex-1 flex-col items-start gap-2 self-stretch rounded-[14px] bg-page p-[18px]"
            >
              <span className="flex size-10 items-center justify-center rounded-[10px] border border-line bg-white text-brand-blue">
                <Icon name={activity.desktopIcon} size={20} />
              </span>
              <span className="text-base font-semibold text-brand-deep">{activity.title}</span>
              <span className="text-[15px] leading-[22px] text-body">{activity.text}</span>
            </li>
          ))}
        </ul>
        <section
          aria-label="Estado de sesión"
          aria-live="polite"
          className="flex w-full flex-col items-start gap-3.5 rounded-2xl bg-tint px-6 py-[22px]"
        >
          {session.block === "error" ? (
            <div
              role="alert"
              className="flex w-full items-start gap-3 rounded-xl bg-[#fdecee] py-3.5 pr-[18px] pl-4 text-[#6b1420]"
            >
              <Icon name="alert" size={20} className="shrink-0 text-[#b42335]" />
              <div className="flex min-w-px flex-1 flex-col gap-0.5">
                <p className="text-base font-semibold">{copy.title}</p>
                <p className="text-[15px] leading-[22px]">{copy.desktop}</p>
              </div>
            </div>
          ) : (
            <>
              <p className="w-full text-lg font-semibold text-brand-deep">{copy.title}</p>
              <p className="w-full text-[15px] leading-[22px] text-body">{copy.desktop}</p>
            </>
          )}
          <div className="flex items-start gap-3">{sessionActions(session, false)}</div>
        </section>
        <p className="w-full text-center text-sm leading-[21px] text-brand-stone">
          {LIMITS.join(" ")}
        </p>
      </ViewCard>
    </DesktopFrame>
  );
}

/** Figma 180:695, 180:770, 180:846, 180:922, 180:997 and 180:1072 (mobile). */
export function WelcomeMobile({ session, notice }: { session: WelcomeSession; notice?: string }) {
  const copy = SESSION_COPY[session.block];
  return (
    <MobileFrame navigation="Simulación educativa">
      {notice && (
        <p role="status" className="w-full rounded-xl bg-[#e8f6ee] p-3 text-sm leading-5 text-[#174d33]">
          ✓ {notice}
        </p>
      )}
      <MobileHeading
        eyebrow="BIENVENIDO A NUKYRO"
        // Figma places the eyebrow 8 px down inside a 25 px row ("Bienvenida · Identificación").
        eyebrowClassName="pt-2 font-display"
        title={
          <>
            Cada decisión
            <br />
            deja una <Highlight>huella</Highlight>
          </>
        }
        subtitle="Explora situaciones del desarrollo de software, toma decisiones y descubre sus consecuencias en la simulación."
      />
      <div className="relative h-[120px] w-full overflow-hidden rounded-2xl">
        <Image src="/images/case-scholarship.png" alt="" fill sizes="358px" className="object-cover" />
      </div>
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          Un caso, distintas decisiones
        </h2>
        <p className="w-full text-base leading-[23px] text-brand-deep">
          Toma el papel de una persona del equipo de desarrollo y decide cómo responder a cada situación.
        </p>
        <p className="w-full text-sm leading-5 text-brand-stone">
          Tus decisiones pueden influir en lo que ocurra después.
        </p>
      </MobileCard>
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          ¿Qué harás durante la experiencia?
        </h2>
        <ul className="flex w-full flex-col gap-3">
          {ACTIVITIES.map((activity) => (
            <li key={activity.title} className="flex w-full items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-pale text-brand-blue">
                {"image" in activity.mobileIcon ? (
                  <Image src={activity.mobileIcon.image} alt="" width={24} height={24} />
                ) : (
                  <Icon name={activity.mobileIcon.icon} size={32} />
                )}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-1 text-brand-deep">
                <span className="font-display text-lg leading-[26px] font-bold">{activity.title}</span>
                <span className="text-[15px] leading-[21px]">{activity.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </MobileCard>
      <NukyoTip state={nukyoForWelcome(session.block)}>{TIP}</NukyoTip>
      <section
        aria-label="Estado de sesión"
        aria-live="polite"
        className="flex w-full flex-col items-start gap-3"
      >
        <p
          role={session.block === "error" ? "alert" : undefined}
          className="w-full font-display text-base leading-[23px] font-bold text-brand-deep"
        >
          {copy.title}
        </p>
        <div className="flex w-full flex-col gap-3">{sessionActions(session, true)}</div>
        <p className="w-full text-sm leading-5 text-brand-stone">{copy.mobile}</p>
        <div className="w-full text-xs leading-[17px] text-brand-stone">
          {LIMITS.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>
    </MobileFrame>
  );
}

/**
 * Signed-in account shown in the header (desktop). Participants without an account and visitors
 * see "Iniciar sesión".
 */
export interface WelcomeAccount {
  email: string;
}

export interface WelcomeViewProps {
  initialState?: WelcomeState;
  account?: WelcomeAccount;
  /** The state comes from the real session (not from the preview). */
  live?: boolean;
  /** Where "Reanudar" goes: the stage of the newest session (the simulator in the preview). */
  resumeHref?: string;
  /** Notice of what just happened (the data were erased). */
  notice?: string;
}

export function WelcomeView({
  initialState = "none",
  account,
  live = false,
  resumeHref = ROUTES.simulator,
  notice,
}: WelcomeViewProps) {
  const session = useWelcomeSession(initialState, { live, resumeHref });
  const isDesktop = useIsDesktop();
  return (
    <>
      <ResponsiveView
        desktop={<WelcomeDesktop session={session} account={account} notice={notice} />}
        mobile={<WelcomeMobile session={session} notice={notice} />}
      />
      <NewSessionDialog
        open={session.dialogOpen}
        onClose={session.closeDialog}
        variant={isDesktop ? "desktop" : "mobile"}
      />
    </>
  );
}
