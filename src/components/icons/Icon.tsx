import type { SVGProps } from "react";

import { ICONS, type IconName } from "./icon-data";

export type { IconName };

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  name: IconName;
  /** Width and height in px. */
  size: number;
  /** Stroke in screen px. Defaults to the one exported from Figma. */
  strokeWidth?: number;
  /** Accessible name. Without it the icon is decorative (`aria-hidden`). */
  label?: string;
}

/**
 * Line icon exported from Figma (see `assets/icons`). It is painted with `currentColor`, so set
 * the color with a `text-*` class. The stroke keeps its Figma width at any size.
 */
export function Icon({ name, size, strokeWidth, label, ...props }: IconProps) {
  const icon = ICONS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox={icon.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth ?? icon.strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
    >
      {icon.paths.map((d) => (
        <path key={d} d={d} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
