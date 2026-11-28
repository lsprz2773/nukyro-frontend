import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NukyoPlayground } from "@/components/playground/NukyoPlayground";

export const metadata: Metadata = {
  title: "Nukyo playground",
  description: "Test bench for the Nukyo animations and state transitions.",
};

export default function PlaygroundPage() {
  if (process.env.NUKYO_PLAYGROUND_ENABLED === "false") notFound();
  return <NukyoPlayground />;
}
