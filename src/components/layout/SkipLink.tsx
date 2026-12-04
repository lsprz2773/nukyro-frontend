/**
 * "Saltar al contenido" (WCAG 2.4.1): the first control of every view. Hidden until it gets the
 * keyboard focus, then it shows over the page in the top-left corner.
 */
export function SkipLink({ target }: { target: string }) {
  return (
    <a
      href={`#${target}`}
      className="sr-only rounded-xl bg-brand-deep px-4 py-3 text-base font-semibold text-white outline-none focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus-visible:shadow-[inset_0_0_0_3px_#aca5ff]"
    >
      Saltar al contenido
    </a>
  );
}

/** Ids of the <main> of each layout: both layouts are in the page, only one is shown. */
export const MAIN_ID = { desktop: "contenido", mobile: "contenido-movil" } as const;
