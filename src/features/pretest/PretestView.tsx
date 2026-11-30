"use client";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { useFocusStepTitle } from "@/lib/useFocusStepTitle";

import type { AssessmentData } from "@/lib/assessment";

import type { PretestState } from "./content";
import { PretestDesktop } from "./PretestDesktop";
import { PretestMobile } from "./PretestMobile";
import { usePretest } from "./usePretest";

/**
 * Initial evaluation. `data` is the pretest of the current session (from the backend); without it
 * the view shows the sample questions of the development preview in `initialState`.
 */
export function PretestView({
  initialState = "question",
  data,
}: {
  initialState?: PretestState;
  data?: AssessmentData;
}) {
  const pretest = usePretest({ initialState, data });
  useFocusStepTitle(`${pretest.screen}-${pretest.index}`);
  return (
    <ResponsiveView
      desktop={<PretestDesktop pretest={pretest} />}
      mobile={<PretestMobile pretest={pretest} />}
    />
  );
}
