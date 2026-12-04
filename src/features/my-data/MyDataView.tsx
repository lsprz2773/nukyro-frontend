"use client";

import { useId, useState, useTransition, type ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileHeading, ViewCard } from "@/components/layout/ViewCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";
import { useIsDesktop } from "@/lib/useIsDesktop";

import { eraseData, opposeStatisticalUse, type MyDataActionError } from "./actions";
import { ACCOUNT_NOTE, DOWNLOAD, ERASE, ERRORS, INTRO, MY_DATA_DOWNLOAD, OPPOSITION } from "./content";

/**
 * "Mis datos" (no Figma frame): the rights of the participant with the components, colours and
 * type of the other views. Without an account: download, opposition and erasure. With an account:
 * only the opposition; the download and the erasure are asked to the controller.
 */

export interface MyDataProps {
  /** `participant`: without an account; `account`: signed in. */
  owner: "participant" | "account";
  /** Whether the participant already opposed the statistics, when the backend says (`null`: unknown). */
  opposed: boolean | null;
  /** Contact of the controller, from the privacy notice in force. */
  contact: string | null;
}

type Status = { tone: "success" | "danger"; text: string } | null;

function Section({
  icon,
  title,
  danger = false,
  children,
}: {
  icon: IconName;
  title: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "flex w-full flex-col items-start gap-3 rounded-[14px] border bg-white p-[18px]",
        danger ? "border-[#f3c4cb]" : "border-line",
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-[10px] border bg-white",
            danger ? "border-[#f3c4cb] text-[#b42335]" : "border-line text-brand-blue",
          )}
        >
          <Icon name={icon} size={20} />
        </span>
        <h2 className="text-lg font-semibold text-brand-deep">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Text({ children }: { children: ReactNode }) {
  return <p className="w-full text-[15px] leading-[22px] text-body">{children}</p>;
}

function StatusLine({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <Notice tone={status.tone} icon={status.tone === "success" ? "check" : "alert"} role={status.tone === "danger" ? "alert" : "status"}>
      {status.text}
    </Notice>
  );
}

// The variants set their own colours: these win over them.
const DANGER_BUTTON = "bg-[#b42335]! hover:bg-[#8f1b2a]!";

/** Confirmation window of an action that cannot be undone. */
function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  variant,
  title,
  text,
  hint,
  confirm,
  busy,
  pending,
  error,
  danger = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  variant: "desktop" | "mobile";
  title: string;
  text: string;
  hint?: string;
  confirm: string;
  busy: string;
  pending: boolean;
  error: string | null;
  danger?: boolean;
}) {
  const titleId = useId();
  const desktop = variant === "desktop";
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      variant={variant}
      className={desktop ? undefined : "w-full max-w-[358px]"}
    >
      <div
        className={cn(
          "flex flex-col gap-4 bg-white",
          desktop
            ? "w-[560px] max-w-full rounded-[20px] px-9 py-8 drop-shadow-[0_16px_20px_rgba(51,41,153,0.2)]"
            : "w-full rounded-2xl p-4 shadow-[0_12px_40px_0_rgba(32,32,56,0.18)]",
        )}
      >
        <p className={cn("font-semibold text-brand-blue", desktop ? "text-[13px] tracking-[0.78px]" : "text-xs")}>
          MIS DATOS
        </p>
        <h2
          id={titleId}
          className={cn("font-display font-bold text-brand-deep", desktop ? "text-[28px] leading-[34px]" : "text-2xl leading-[30px]")}
        >
          {title}
        </h2>
        <p className="text-base leading-6 text-body">{text}</p>
        {hint && (
          <p className="flex items-start gap-3 rounded-xl bg-tint py-3.5 pr-[18px] pl-4 text-[15px] leading-[22px] text-brand-deep">
            <Icon name="info" size={20} className="mt-px shrink-0 text-brand-blue" />
            {hint}
          </p>
        )}
        {error && (
          <Notice tone="danger" icon="alert" role="alert">
            {error}
          </Notice>
        )}
        <div className={cn("flex gap-3 pt-2", desktop ? "justify-end" : "flex-col-reverse")}>
          <Button variant="outline" icon={null} onClick={onClose} className={desktop ? undefined : "w-full"}>
            Cancelar
          </Button>
          <Button
            icon={pending ? "loader" : null}
            iconClassName={pending ? "motion-ok:animate-spin" : undefined}
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending || undefined}
            className={cn(danger && DANGER_BUTTON, !desktop && "w-full")}
          >
            {pending ? busy : confirm}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/** Saves a Blob as a file through a temporary link. */
function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MyDataView({ owner, opposed: initiallyOpposed, contact }: MyDataProps) {
  const isDesktop = useIsDesktop();
  const anonymous = owner === "participant";
  const [opposed, setOpposed] = useState(initiallyOpposed === true);
  const [download, setDownload] = useState<{ pending: boolean; status: Status }>({ pending: false, status: null });
  const [dialog, setDialog] = useState<"oppose" | "erase" | null>(null);
  const [pending, startTransition] = useTransition();
  const [dialogError, setDialogError] = useState<string | null>(null);

  const errorText = (error: MyDataActionError | undefined) => ERRORS[error ?? "unavailable"];

  async function downloadData() {
    setDownload({ pending: true, status: null });
    try {
      const response = await fetch(MY_DATA_DOWNLOAD, { cache: "no-store" });
      if (!response.ok) {
        const error = response.status === 401 ? "session_expired" : response.status === 403 ? "account" : "unavailable";
        setDownload({ pending: false, status: { tone: "danger", text: ERRORS[error] } });
        return;
      }
      saveFile(await response.blob(), "nukyro-data.json");
      setDownload({ pending: false, status: { tone: "success", text: DOWNLOAD.done } });
    } catch {
      setDownload({ pending: false, status: { tone: "danger", text: ERRORS.unavailable } });
    }
  }

  function openDialog(which: "oppose" | "erase") {
    setDialogError(null);
    setDialog(which);
  }

  function confirm() {
    const which = dialog;
    if (!which || pending) return;
    setDialogError(null);
    startTransition(async () => {
      // On success the erasure redirects to the welcome view and returns nothing.
      const result = which === "erase" ? await eraseData() : await opposeStatisticalUse();
      if (!result) return;
      if (!result.ok) {
        setDialogError(errorText(result.error));
        return;
      }
      if (which === "oppose") {
        setOpposed(true);
        setDialog(null);
      }
    });
  }

  const desktop = isDesktop;
  const body = (
    <div className="flex w-full flex-col gap-4">
      <Text>{INTRO}</Text>
      {!anonymous && (
        <Notice tone="info" icon="info">
          {ACCOUNT_NOTE}
          {contact && (
            <>
              {" "}
              Contacto: <span className="font-semibold break-all">{contact}</span>
            </>
          )}
        </Notice>
      )}
      {anonymous && (
        <Section icon="list" title={DOWNLOAD.title}>
          <Text>{DOWNLOAD.text}</Text>
          <Button
            variant="outline"
            icon={download.pending ? "loader" : "arrow-right"}
            iconClassName={download.pending ? "motion-ok:animate-spin" : undefined}
            onClick={downloadData}
            disabled={download.pending}
            aria-busy={download.pending || undefined}
          >
            {download.pending ? DOWNLOAD.busy : DOWNLOAD.action}
          </Button>
          <StatusLine status={download.status} />
        </Section>
      )}
      <Section icon="chart" title={OPPOSITION.title}>
        {opposed ? (
          <p role="status" className="flex items-start gap-2 text-[15px] leading-[22px] text-[#174d33]">
            <Icon name="check" size={20} className="shrink-0 text-[#1f7a4d]" />
            {OPPOSITION.opposed}
          </p>
        ) : (
          <>
            <Text>{OPPOSITION.text}</Text>
            <Button variant="outline" icon="shield" aria-haspopup="dialog" onClick={() => openDialog("oppose")}>
              {OPPOSITION.action}
            </Button>
          </>
        )}
      </Section>
      {anonymous && (
        <Section icon="alert" title={ERASE.title} danger>
          <Text>{ERASE.text}</Text>
          <Button
            variant="outline"
            icon="x"
            aria-haspopup="dialog"
            onClick={() => openDialog("erase")}
            className="border-[#b42335]! text-[#b42335]! hover:bg-[#fdecee]!"
          >
            {ERASE.action}
          </Button>
        </Section>
      )}
    </div>
  );

  return (
    <>
      <ResponsiveView
        desktop={
          <DesktopFrame rail={{}} eyebrow="TU PRIVACIDAD" title="Mis datos">
            <ViewCard width={720}>{body}</ViewCard>
          </DesktopFrame>
        }
        mobile={
          <MobileFrame navigation="Mis datos">
            <MobileHeading eyebrow="TU PRIVACIDAD" title="Mis datos" />
            {body}
          </MobileFrame>
        }
      />
      <ConfirmDialog
        open={dialog === "oppose"}
        onClose={() => setDialog(null)}
        onConfirm={confirm}
        variant={desktop ? "desktop" : "mobile"}
        title={OPPOSITION.dialogTitle}
        text={OPPOSITION.dialogText}
        confirm={OPPOSITION.confirm}
        busy={OPPOSITION.busy}
        pending={pending}
        error={dialogError}
      />
      <ConfirmDialog
        open={dialog === "erase"}
        onClose={() => setDialog(null)}
        onConfirm={confirm}
        variant={desktop ? "desktop" : "mobile"}
        title={ERASE.dialogTitle}
        text={ERASE.dialogText}
        hint={ERASE.dialogHint}
        confirm={ERASE.confirm}
        busy={ERASE.busy}
        pending={pending}
        error={dialogError}
        danger
      />
    </>
  );
}
