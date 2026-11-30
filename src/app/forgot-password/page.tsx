import type { Metadata } from "next";

import { ForgotPasswordView } from "@/features/access/ForgotPasswordView";

export const metadata: Metadata = {
  title: "Recupera tu contraseña",
  description: "Recibe un código por correo y crea una contraseña nueva.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}
