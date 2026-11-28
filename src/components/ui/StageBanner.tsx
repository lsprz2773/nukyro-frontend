import Image from "next/image";
import type { ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { NukyoAvatar, type NukyoAvatarProps } from "@/components/nukyo/NukyoAvatar";

export interface StageBannerProps {
  /** Stage picture (changes per stage). Without it, the lilac placeholder of the design shows. */
  image?: string;
  /** Overlay on the picture, bottom right (for example "Ver contexto completo"). */
  action?: ReactNode;
  nukyo?: NukyoAvatarProps["state"];
}

/** Nukyo's circle in the banner: 128 px (Figma: 100 px), centred on the bottom edge of the picture. */
const NUKYO_SIZE = 128;
const PICTURE_HEIGHT = 156;

/** "Banner de etapa + Nukyo": 156 px stage picture with Nukyo overlapping its bottom edge. */
export function StageBanner({ image, action, nukyo }: StageBannerProps) {
  return (
    <div className="relative w-full shrink-0" style={{ height: PICTURE_HEIGHT + NUKYO_SIZE / 2 }}>
      <div className="absolute inset-x-0 top-0 h-[156px] overflow-hidden rounded-2xl bg-placeholder">
        {image ? (
          <Image src={image} alt="" fill sizes="808px" className="object-cover" priority />
        ) : (
          <Icon
            name="image"
            size={40}
            className="absolute top-11 left-1/2 -translate-x-1/2 text-placeholder-icon"
          />
        )}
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
