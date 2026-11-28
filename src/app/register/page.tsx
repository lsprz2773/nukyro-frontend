import type { Metadata } from "next";

import { RegisterView } from "@/features/access/RegisterView";

export const metadata: Metadata = {
  title: "Crea tu cuenta",
  description: "Regístrate con tu correo y una contraseña o participa sin crear una cuenta.",
};

export default function RegisterPage() {
  return <RegisterView />;
}
