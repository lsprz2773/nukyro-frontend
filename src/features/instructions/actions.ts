"use server";

import { redirect } from "next/navigation";

import { acceptedVersions } from "@/lib/notice";
import { ROUTES } from "@/lib/routes";
import { apiRequest } from "@/lib/server/api";
import { isBackendError, isDocumentsRequired, isUnauthorized } from "@/lib/server/backend";
import {
  ENDPOINTS,
  type AcceptanceRequest,
  type ParticipantResponse,
  type SessionRequest,
  type SessionResponse,
} from "@/lib/server/contracts";
import { getEntry, noticeContentOf } from "@/lib/server/entry";
import { listSessions, newestSession } from "@/lib/server/journey";

/**
 * "Continuar al pretest" of the instructions. With the three boxes marked it accepts the documents
 * in force (`POST /participants`, which gives a participant without an account its cookie), and
 * then starts the session (`POST /sessions`) and goes to the pretest.
 */

export interface Acceptance {
  /** "Tengo 18 años o más". */
  age: boolean;
  /** "He leído y acepto el Aviso de privacidad". */
  privacy: boolean;
  /** "Acepto los Términos y condiciones". */
  terms: boolean;
}

export interface StartJourneyInput {
  /** The three boxes, when the view showed them. */
  acceptance?: Acceptance;
  /** "Comenzar nueva sesión": start another session even if the newest one can be resumed. */
  forceNew?: boolean;
  scenarioKey?: string;
}

export interface StartJourneyResult {
  /** The backend wants the three acceptances first (new participant, or documents updated). */
  needsAcceptance?: boolean;
  formError?: string;
}

const MESSAGES = {
  acceptAll: "Marca las tres casillas para continuar.",
  documentsChanged: "Los documentos se actualizaron. Revísalos y marca las tres casillas para continuar.",
  blocked: "Tu cuenta no está disponible. Escribe al equipo de Nukyro para revisarla.",
  unavailable: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
} as const;

function isComplete(acceptance: Acceptance | undefined): acceptance is Acceptance {
  return acceptance?.age === true && acceptance.privacy === true && acceptance.terms === true;
}

function resultOf(error: unknown): StartJourneyResult {
  if (isUnauthorized(error) || isDocumentsRequired(error)) {
    return { needsAcceptance: true, formError: MESSAGES.acceptAll };
  }
  if (isBackendError(error) && error.code === "account_blocked") return { formError: MESSAGES.blocked };
  // 422 on POST /sessions: the acceptances are not the ones in force.
  if (isBackendError(error) && error.status === 422) {
    return { needsAcceptance: true, formError: MESSAGES.documentsChanged };
  }
  return { formError: MESSAGES.unavailable };
}

export async function startJourney(input: StartJourneyInput = {}): Promise<StartJourneyResult> {
  const acceptance = input?.acceptance;
  if (acceptance !== undefined && !isComplete(acceptance)) {
    return { needsAcceptance: true, formError: MESSAGES.acceptAll };
  }
  try {
    const entry = await getEntry();
    const scenario = input.scenarioKey
      ? entry.scenarios.find(({ key }) => key === input.scenarioKey)
      : entry.scenarios.length === 1 ? entry.scenarios.at(0) : undefined;
    if (!scenario) {
      return {
        formError: entry.scenarios.length === 0
          ? MESSAGES.unavailable
          : "Elige un caso publicado para continuar. Si la lista cambió, recarga la página.",
      };
    }
    if (acceptance) {
      const versions = acceptedVersions(noticeContentOf(entry));
      if (!versions) return { formError: MESSAGES.unavailable };
      await apiRequest<ParticipantResponse>(ENDPOINTS.participants, {
        method: "POST",
        body: {
          age_confirmed: true,
          privacy_notice_version: versions.privacy,
          terms_version: versions.terms,
        } satisfies AcceptanceRequest,
        canWriteCookies: true,
      });
    }

    const sessions = await listSessions({ canWriteCookies: true });
    if (!sessions) return { needsAcceptance: true, formError: MESSAGES.acceptAll };
    const newest = newestSession(sessions);
    // A session whose pretest is still pending is resumed instead of starting a twin.
    const reuse = !input.forceNew && newest?.state === "started" && newest.scenario.key === scenario.key;
    if (!reuse) {
      await apiRequest<SessionResponse>(ENDPOINTS.sessions, {
        method: "POST",
        body: {
          scenario_key: scenario.key,
          // The design has no question for it: the first session of this participant is the first.
          self_reported_first: sessions.sessions.length === 0,
        } satisfies SessionRequest,
        canWriteCookies: true,
      });
    }
  } catch (error) {
    return resultOf(error);
  }
  redirect(ROUTES.pretest);
}
