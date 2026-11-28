import type { Metadata } from "next";

import { PosttestView } from "@/features/posttest/PosttestView";

export const metadata: Metadata = {
  title: "Postest",
  description: "Responde según lo aprendido durante el caso de becas.",
};

export default function PosttestPage() {
  return <PosttestView />;
}
