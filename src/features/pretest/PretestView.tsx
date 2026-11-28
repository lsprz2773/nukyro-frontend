"use client";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { useFocusStepTitle } from "@/lib/useFocusStepTitle";

import type { PretestState } from "./content";
import { PretestDesktop } from "./PretestDesktop";
import { PretestMobile } from "./PretestMobile";
import { usePretest } from "./usePretest";

export function PretestView({ initialState = "question" }: { initialState?: PretestState }) {
  const pretest = usePretest(initialState);
  useFocusStepTitle(`${pretest.screen}-${pretest.index}`);
  return (
    <ResponsiveView
      desktop={<PretestDesktop pretest={pretest} />}
      mobile={<PretestMobile pretest={pretest} />}
    />
  );
}
