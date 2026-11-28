import Link from "next/link";

import { ROUTES } from "@/lib/routes";

// Placeholder until the welcome view (Vista 01) is built in its own phase.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-page p-8 text-center">
      <h1 className="font-display text-[32px] font-bold text-brand-deep">Nukyro</h1>
      <p className="text-brand-stone">Las vistas se están construyendo.</p>
      <Link href={ROUTES.designSystem} className="font-semibold text-brand-blue">
        Ver el sistema de diseño
      </Link>
    </main>
  );
}
