import type { Metadata } from "next";

import { ConfirmAccountView } from "@/features/access/ConfirmAccountView";

export const metadata: Metadata = {
  title: "Confirma tu cuenta",
  description: "Escribe el código que te enviamos por correo para activar tu cuenta.",
};

export default function ConfirmAccountPage() {
  return <ConfirmAccountView />;
}
