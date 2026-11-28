import type { Metadata } from "next";

import { LoginView } from "@/features/access/LoginView";

export const metadata: Metadata = {
  title: "Inicia sesión",
  description: "Ingresa con tu correo y contraseña o participa sin crear una cuenta.",
};

export default function LoginPage() {
  return <LoginView />;
}
