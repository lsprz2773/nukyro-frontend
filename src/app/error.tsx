"use client";

import { PageStatus } from "@/components/feedback/PageStatus";
import { Button, ButtonLink } from "@/components/ui/Button";
import { NUKYO_ERROR } from "@/lib/nukyo-state";
import { ROUTES } from "@/lib/routes";

/**
 * Error boundary of every page: a view could not read the backend (it did not answer, or the step
 * is not available yet). "Reintentar" renders the page again.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageStatus
      nukyo={NUKYO_ERROR}
      title="No pudimos cargar esta página"
      text="Puede ser un problema de conexión con el servidor. Inténtalo de nuevo en unos momentos."
    >
      <Button icon="refresh" onClick={() => retry()}>
        Reintentar
      </Button>
      <ButtonLink href={ROUTES.welcome} variant="outline" icon="arrow-left">
        Volver al inicio
      </ButtonLink>
    </PageStatus>
  );
}
