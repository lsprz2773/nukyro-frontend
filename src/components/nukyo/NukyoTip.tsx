"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import { Nukyo, type NukyoState } from "@/lib/nukyo";

import { useNukyoMotion } from "./useNukyoMotion";

export interface NukyoTipProps {
  children: ReactNode;
  /** TODO(backend): fixed per view until the backend drives Nukyo. */
  state?: NukyoState;
}

/** "Consejo de Nukyo" of the mobile views: Nukyo on the left, titled lilac bubble on the right. */
export function NukyoTip({ children, state = "idle" }: NukyoTipProps) {
  const motion = useNukyoMotion(state);
  return (
    <aside aria-label="Consejo de Nukyo" className="flex w-full items-center gap-3">
      {/* "Nukyo · Ayuda contextual" (56 × 57), same framing as the desktop avatar. */}
      <div className="relative h-[57px] w-14 shrink-0">
        <Nukyo
          state={motion.state}
          still={motion.still}
          followPointer={motion.followPointer}
          size={61}
          className="absolute -top-[7px] -left-[3px]"
        />
      </div>
      <div className="flex min-w-px flex-1 flex-col gap-2">
        <div className="flex items-center">
          <div className="flex h-8 w-6 shrink-0 items-center">
            <Image src="/images/bulb-3d.png" alt="" width={22} height={22} />
          </div>
          <p className="text-nodi-gradient text-sm leading-5 font-medium">Consejo de Nukyo</p>
        </div>
        <div className="rounded-2xl bg-brand-pale p-4 text-sm leading-5 text-brand-deep">
          {children}
        </div>
      </div>
    </aside>
  );
}
