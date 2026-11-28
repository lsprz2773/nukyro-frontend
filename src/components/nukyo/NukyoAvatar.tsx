import Image from "next/image";

import { Nukyo, type NukyoState } from "@/lib/nukyo";

export interface NukyoAvatarProps {
  /**
   * TODO(backend): the state is fixed per view for now. Once the backend exists it should follow
   * the real progress (for example `thinking` while an answer is being sent).
   */
  state?: NukyoState;
  className?: string;
}

/** "Nukyo · Área para animación": 100 px lilac circle with a white ring and Nukyo inside. */
export function NukyoAvatar({ state = "idle", className }: NukyoAvatarProps) {
  return (
    <div className={`relative size-[100px] ${className ?? ""}`}>
      <Image src="/images/nukyo-halo.svg" alt="" width={100} height={100} className="absolute inset-0" />
      {/* Sized and offset so the body matches the Figma render (≈55 px, centered at 50, 52). */}
      <Nukyo state={state} size={92} className="absolute -top-[3px] left-1" />
    </div>
  );
}
