"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { signOut } from "@/features/access/actions";

function Submit({ className, children }: { className?: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {children}
    </button>
  );
}

/**
 * "Cerrar sesión": a form bound to the `signOut` Server Action, which removes the httpOnly cookies
 * on the server and goes to the login.
 */
export function SignOutButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <form action={signOut}>
      <Submit className={className}>{children}</Submit>
    </form>
  );
}
