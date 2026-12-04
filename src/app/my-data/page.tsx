import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { MyDataView } from "@/features/my-data/MyDataView";
import { ROUTES } from "@/lib/routes";
import { loginPathFor } from "@/lib/safe-redirect";
import { getViewSession } from "@/lib/server/auth";
import { getEntry } from "@/lib/server/entry";
import { exportMyData } from "@/lib/server/my-data";

export const metadata: Metadata = {
  title: "Mis datos",
  description: "Descarga tus datos, oponte a su uso estadístico o bórralos.",
};

/**
 * "Mis datos" of whoever is in this browser. A participant without an account reads its own
 * export to know whether it already opposed the statistics; an account cannot download (the
 * backend answers 403), so its state is unknown and only the opposition is offered.
 */
async function LiveMyData() {
  await connection();
  const session = await getViewSession();
  if (session.status === "anonymous") redirect(loginPathFor(ROUTES.myData));
  if (session.status === "error") throw new Error("The backend did not answer.");
  // A browser or an account with no participant yet has no data: the three acceptances come first.
  if (session.status === "user" && !session.hasParticipant) redirect(ROUTES.instructions);

  const owner = session.status === "user" ? "account" : "participant";
  const [opposed, contact] = await Promise.all([
    owner === "participant"
      ? exportMyData({ canWriteCookies: false }).then(
          (data) => data.exclude_from_stats === true,
          () => null,
        )
      : Promise.resolve(null),
    getEntry().then(
      (entry) => entry.privacy_notice.contact || null,
      () => null,
    ),
  ]);
  return <MyDataView owner={owner} opposed={opposed} contact={contact} />;
}

export default function MyDataPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveMyData />
    </Suspense>
  );
}
