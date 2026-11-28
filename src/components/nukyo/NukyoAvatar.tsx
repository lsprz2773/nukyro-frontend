"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

import { Nukyo, type NukyoState } from "@/lib/nukyo";

import { useNukyoStill } from "./useNukyoStill";

export interface NukyoAvatarProps {
  /**
   * TODO(backend): the state is fixed per view for now. Once the backend exists it should follow
   * the real progress (for example `thinking` while an answer is being sent).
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
  const still = useNukyoStill(state);
  return (
    <div className={`relative ${className ?? ""}`} style={{ ...style, width: size, height: size }}>
      <Image src="/images/nukyo-halo.svg" alt="" width={size} height={size} className="absolute inset-0" />
      {/* Sized and offset so the body matches the Figma render (≈55 %, centered at 50 %, 52 %). */}
      <Nukyo
        state={state}
        still={still}
        size={92 * scale}
        className="absolute"
        style={{ top: -3 * scale, left: 4 * scale }}
      />
    </div>
  );
}
