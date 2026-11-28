import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DesignSystemShowcase } from "@/components/design-system/DesignSystemShowcase";
import { isPreviewEnabled } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Sistema de diseño",
  description: "Tokens and base components of Nukyro, for development only.",
};

export default function DesignSystemPage() {
  if (!isPreviewEnabled()) notFound();
  return <DesignSystemShowcase />;
}
