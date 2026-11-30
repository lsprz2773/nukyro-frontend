"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { MotionSetting } from "@/components/settings/MotionSetting";
import { Modal } from "@/components/ui/Modal";
import { ROUTES, type Route } from "@/lib/routes";

import { SignOutButton } from "./SignOutButton";
import { accountDescription, useSessionSummary } from "./useSessionSummary";

const LINKS: ReadonlyArray<{ href: Route; label: string; icon: IconName }> = [
  { href: ROUTES.welcome, label: "Inicio", icon: "home" },
  { href: ROUTES.caseIntro, label: "Caso", icon: "case" },
  { href: ROUTES.summary, label: "Progreso", icon: "chart" },
  { href: ROUTES.instructions, label: "Ayuda", icon: "help" },
];

const ROW =
  "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-base font-semibold text-brand-deep outline-none transition-colors hover:bg-page focus-visible:ring-2 focus-visible:ring-brand-blue";

/**
 * Mobile menu: the rail of the desktop views (Inicio, Caso, Progreso, Ayuda), the account links
 * and the animation preference, in a window opened from the navigation tag. The account comes
 * from `/api/session` each time the window opens; a signed-in account gets "Cerrar sesión".
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const close = () => setOpen(false);
  const session = useSessionSummary(open);
  return (
    <>
      <button
        type="button"
        aria-label="Abrir menú"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-lilac outline-none transition-colors hover:bg-rail-active hover:text-white focus-visible:ring-2 focus-visible:ring-lilac"
      >
        <Icon name="list" size={22} />
      </button>
      <Modal open={open} onClose={close} labelledBy={titleId} variant="mobile" className="w-full max-w-[358px]">
        <div className="relative flex max-h-[716px] w-full flex-col gap-3 overflow-y-auto rounded-2xl bg-white p-4">
          <h2 id={titleId} className="pr-10 font-display text-2xl leading-[30px] font-bold text-brand-deep">
            Menú
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-brand-pale text-brand-blue outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            <Icon name="close" size={18} />
          </button>
          <nav aria-label="Secciones">
            <ul className="flex flex-col">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={close} className={ROW}>
                    <Icon name={link.icon} size={22} className="shrink-0 text-brand-blue" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <hr className="border-line" />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold text-brand-deep">Tu cuenta</p>
            <p aria-live="polite" className="text-[13px] break-words text-brand-stone">
              {accountDescription(session)}
            </p>
            {(session?.status === "participant" || (session?.status === "user" && session.hasParticipant)) && (
              <Link href={ROUTES.myData} onClick={close} className={ROW}>
                <Icon name="shield" size={22} className="shrink-0 text-brand-blue" />
                Mis datos
              </Link>
            )}
            {session?.status === "user" ? (
              <SignOutButton className={ROW}>
                <Icon name="user" size={22} className="shrink-0 text-brand-blue" />
                Cerrar sesión
              </SignOutButton>
            ) : (
              <Link href={ROUTES.login} onClick={close} className={ROW}>
                <Icon name="user" size={22} className="shrink-0 text-brand-blue" />
                Iniciar sesión
              </Link>
            )}
          </div>
          <hr className="border-line" />
          <MotionSetting />
        </div>
      </Modal>
    </>
  );
}
