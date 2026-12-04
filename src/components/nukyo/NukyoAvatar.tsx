"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

import { Nukyo, type NukyoState } from "@/lib/nukyo";

import { useNukyoMotion } from "./useNukyoMotion";

export interface NukyoAvatarProps {
  /**
   * State the view asks for (from src/lib/nukyo-state.ts). Reactions play once and Nukyo goes
   * back to idle in a loop (see ./useNukyoMotion.ts).
   */
  state?: NukyoState;
  /** Circle diameter in px (128 in the stage banner, 48 in the confirmation window). */
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/** "Nukyo · Área para animación": 100 px lilac circle with a white ring and Nukyo inside. */
export function NukyoAvatar({ state = "idle", size = 100, className, style }: NukyoAvatarProps) {
  const scale = size / 100;
  const motion = useNukyoMotion(state);
  return (
    <div className={`relative ${className ?? ""}`} style={{ ...style, width: size, height: size }}>
      <Image src="/images/nukyo-halo.svg" alt="" width={size} height={size} className="absolute inset-0" />
      {/* Sized and offset so the body matches the Figma render (≈55 %, centered at 50 %, 52 %). */}
      <Nukyo
        state={motion.state}
        still={motion.still}
        followPointer={motion.followPointer}
        size={92 * scale}
        className="absolute"
        style={{ top: -3 * scale, left: 4 * scale }}
      />
    </div>
  );
}
