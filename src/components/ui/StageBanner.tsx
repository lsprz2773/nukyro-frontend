import Image from "next/image";
import type { ReactNode } from "react";

import { NukyoAvatar, type NukyoAvatarProps } from "@/components/nukyo/NukyoAvatar";
import { START_BANNER } from "@/lib/scenario-banner";

export interface StageBannerProps {
  /** Foto del caso. Las pantallas previas a la selección usan la foto de inicio. */
  image?: string;
  /** Overlay on the picture, bottom right (for example "Ver contexto completo"). */
  action?: ReactNode;
  nukyo?: NukyoAvatarProps["state"];
}

/** Nukyo's circle in the banner: 128 px (Figma: 100 px), centred on the bottom edge of the picture. */
const NUKYO_SIZE = 128;
const PICTURE_HEIGHT = 156;

/** "Banner de etapa + Nukyo": 156 px stage picture with Nukyo overlapping its bottom edge. */
export function StageBanner({ image = START_BANNER, action, nukyo }: StageBannerProps) {
  return (
    <div className="relative w-full shrink-0" style={{ height: PICTURE_HEIGHT + NUKYO_SIZE / 2 }}>
      <div className="absolute inset-x-0 top-0 h-[156px] overflow-hidden rounded-2xl bg-placeholder">
        <Image src={image} alt="" fill sizes="808px" className="object-cover" loading="eager" />
        {action && <div className="absolute right-3 bottom-3">{action}</div>}
      </div>
      <NukyoAvatar
        state={nukyo}
        size={NUKYO_SIZE}
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: PICTURE_HEIGHT - NUKYO_SIZE / 2 }}
      />
    </div>
  );
}

/** Versión móvil de la foto del banner. */
export function BannerPhoto({ image = START_BANNER }: Pick<StageBannerProps, "image">) {
  return (
    <div className="relative h-[120px] w-full overflow-hidden rounded-2xl">
      <Image src={image} alt="" fill sizes="(max-width: 384px) 100vw, 384px" className="object-cover" />
    </div>
  );
}
