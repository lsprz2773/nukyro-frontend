/** Width (0–100 %) of the filled part for a stage. */
export function stagePercent(stage: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (stage / total) * 100));
}

interface StageProgressProps {
  stage: number;
  total: number;
}

/** Desktop header progress: "Etapa 2 de 12" and a 200 × 6 px bar. */
export function StageProgress({ stage, total }: StageProgressProps) {
  return (
    <div className="flex items-center gap-3">
      <p className="text-sm font-semibold whitespace-nowrap text-brand-stone">
        Etapa {stage} de {total}
      </p>
      <div
        role="progressbar"
        aria-label="Avance del recorrido"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={stage}
        className="relative h-1.5 w-[200px] overflow-hidden rounded-[3px] bg-[#e6e3fa]"
      >
        <div
          className="absolute inset-y-0 left-0 rounded-[3px] bg-brand-blue motion-ok:animate-grow motion-ok:transition-[width] motion-ok:duration-400 motion-ok:ease-soft"
          style={{ width: `${stagePercent(stage, total)}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Mobile progress ("Etapa y progreso"): "Etapa 02 de 12" and a 13 px rounded bar with the brand
 * gradient. Figma draws the bar with a fixed fill; here it follows the real stage.
 */
export function MobileStageProgress({ stage, total }: StageProgressProps) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex h-[26px] w-full items-center gap-3">
      <p className="w-[100px] shrink-0 text-xs leading-[18px] font-bold text-brand-stone">
        Etapa {pad(stage)} de {pad(total)}
      </p>
      <div
        role="progressbar"
        aria-label="Avance del recorrido"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={stage}
        className="relative h-[13px] min-w-px flex-1 overflow-hidden rounded-full bg-brand-pale"
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-brand-gradient motion-ok:animate-grow motion-ok:transition-[width] motion-ok:duration-400 motion-ok:ease-soft"
          style={{ width: `${stagePercent(stage, total)}%` }}
        />
      </div>
    </div>
  );
}
