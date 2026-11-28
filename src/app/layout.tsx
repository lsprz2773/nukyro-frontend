import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

import { HydrationMarker } from "@/components/HydrationMarker";
import { MOTION_INIT_SCRIPT } from "@/lib/motion";

import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Nukyro", template: "%s · Nukyro" },
  description: "Simulación educativa sobre decisiones éticas en el desarrollo de software.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-MX"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
      // The motion script sets data-motion before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        {/* Crossfade between pages (React view transitions, see globals.css). */}
        <ViewTransition>{children}</ViewTransition>
        <HydrationMarker />
      </body>
    </html>
  );
}
