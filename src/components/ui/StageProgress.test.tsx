import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MobileStageProgress, StageProgress, stagePercent } from "./StageProgress";

describe("StageProgress", () => {
  it("computes the filled share of the bar", () => {
    expect(stagePercent(2, 12)).toBeCloseTo(16.67, 1);
    expect(stagePercent(12, 12)).toBe(100);
    expect(stagePercent(20, 12)).toBe(100);
    expect(stagePercent(1, 0)).toBe(0);
  });

  it("writes the stage as in each design", () => {
    render(
      <>
        <StageProgress stage={5} total={12} />
        <MobileStageProgress stage={5} total={12} />
      </>,
    );
    expect(screen.getByText("Etapa 5 de 12")).toBeInTheDocument();
    expect(screen.getByText("Etapa 05 de 12")).toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")[0]).toHaveAttribute("aria-valuemax", "12");
  });
});
