import type { Metadata } from "next";
import { Suspense } from "react";

import { WELCOME_STATES, welcomeStateOf, type WelcomeState } from "@/features/welcome/session";
import { WelcomeView } from "@/features/welcome/WelcomeView";
import { isPreviewEnabled } from "@/lib/preview";
import { ROUTES } from "@/lib/routes";
import { getViewSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: { absolute: "Nukyro · Simulación educativa" },
  description:
    "Explora situaciones del desarrollo de software, toma decisiones y descubre sus consecuencias en el caso de becas.",
};

/** `?state=<name>` of the development preview, when it is on and the name is valid. */
async function previewState(
  searchParams: PageProps<"/">["searchParams"],
): Promise<WelcomeState | undefined> {
  if (!isPreviewEnabled()) return undefined;
  const { state } = await searchParams;
  const value = Array.isArray(state) ? state[0] : state;
  return WELCOME_STATES.find((name) => name === value);
}

/** Reads the session (cookies, so it streams behind `<Suspense>`) or the preview state. */
async function SessionWelcome({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const preview = await previewState(searchParams);
  if (preview) return <WelcomeView key={preview} initialState={preview} />;

  const session = await getViewSession(ROUTES.welcome);
  const initial = welcomeStateOf(session);
  return (
    <WelcomeView
      key={initial}
      initialState={initial}
      account={session.status === "user" ? { email: session.email } : undefined}
      live
    />
  );
}

export default function WelcomePage({ searchParams }: PageProps<"/">) {
  return (
    // While the session is read the static shell shows "Comprobando sesión".
    <Suspense fallback={<WelcomeView initialState="checking" />}>
      <SessionWelcome searchParams={searchParams} />
    </Suspense>
  );
}
