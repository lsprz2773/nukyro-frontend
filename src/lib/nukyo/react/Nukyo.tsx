"use client";

import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";

import { CENTER as C, RADIUS as R, VIEWBOX } from "../engine/geometry";
import { clamp } from "../engine/math";
import { createMixer, stateFrame, type Mixer } from "../engine/mixer";
import type { NukyoState } from "../engine/states";
import {
  HTML_KEYS,
  PART_KEYS,
  frameAttributes,
  type FrameAttributes,
  type Gaze,
  type HtmlKey,
  type PartKey,
} from "../render/attributes";

export interface NukyoHandle {
  /** Switches state imperatively (useful when you don't want to re-render the parent). */
  setState(state: NukyoState): void;
  getState(): NukyoState;
}

export interface NukyoProps {
  /** State to show. Changing it blends smoothly, at any moment. Defaults to "idle". */
  state?: NukyoState;
  /** Width and height (number = px). Defaults to 200. */
  size?: number | string;
  /** Eyes follow the pointer while the state allows it (idle). */
  followPointer?: boolean;
  /** Stops the animation loop (the current frame stays on screen). */
  paused?: boolean;
  /**
   * Shows the still pose of the state instead of animating it, as with `prefers-reduced-motion`
   * (which is always honoured). The app sets it from its animation preference.
   */
  still?: boolean;
  /** Accessible name. Defaults to "Nukyo". */
  label?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<NukyoHandle>;
}

type ElementKey = PartKey | HtmlKey;

const now = () => performance.now() / 1000;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function Nukyo({
  state = "idle",
  size = 200,
  followPointer = false,
  paused = false,
  still = false,
  label = "Nukyo",
  className,
  style,
  ref,
}: NukyoProps) {
  // SVG ids must be unique per instance and valid inside url(#...).
  const uid = `nukyo-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  // First frame: identical on the server and on the client, so hydration matches.
  // Kept constant afterwards: the animation loop owns these attributes.
  const [initial] = useState<FrameAttributes>(() => frameAttributes(stateFrame(state, 0), 0));

  const svgRef = useRef<SVGSVGElement>(null);
  const mixer = useRef<Mixer | null>(null);
  const lastHtml = useRef<Partial<Record<HtmlKey, string>>>({});
  const pointer = useRef<Gaze>({ x: 0, y: 0 });
  const gaze = useRef<Gaze>({ x: 0, y: 0 });
  const reducedMotion = usePrefersReducedMotion() || still;

  // Animated elements, found once by their data-part attribute.
  const elements = useRef<Partial<Record<ElementKey, Element>> | null>(null);

  const apply = useCallback((attrs: FrameAttributes) => {
    const svg = svgRef.current;
    if (!svg) return;
    if (!elements.current) {
      elements.current = {};
      for (const key of [...PART_KEYS, ...HTML_KEYS]) {
        const el = svg.querySelector(`[data-part="${key}"]`);
        if (el) elements.current[key] = el;
      }
    }
    for (const key of PART_KEYS) {
      const el = elements.current[key];
      if (!el) continue;
      for (const [name, value] of Object.entries(attrs.parts[key])) el.setAttribute(name, value);
    }
    for (const key of HTML_KEYS) {
      const el = elements.current[key];
      const html = attrs.html[key];
      if (el && lastHtml.current[key] !== html) {
        el.innerHTML = html; // engine-generated markup only, never user input
        lastHtml.current[key] = html;
      }
    }
  }, []);

  const getMixer = useCallback(() => {
    mixer.current ??= createMixer(state, now());
    return mixer.current;
    // The mixer is created once; later state changes go through setState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderStatic = useCallback(() => {
    apply(frameAttributes(stateFrame(getMixer().state, 0), 0));
  }, [apply, getMixer]);

  useImperativeHandle(
    ref,
    () => ({
      setState(next) {
        getMixer().setState(next, now());
        if (reducedMotion) renderStatic();
      },
      getState: () => getMixer().state,
    }),
    [getMixer, reducedMotion, renderStatic],
  );

  // The `state` prop drives the mixer; asking for the current state is a no-op.
  useEffect(() => {
    getMixer().setState(state, now());
    if (reducedMotion) renderStatic();
  }, [state, reducedMotion, getMixer, renderStatic]);

  // Animation loop.
  useEffect(() => {
    if (paused || reducedMotion) return;
    let frameId = 0;
    const tick = () => {
      const t = now();
      gaze.current.x += (pointer.current.x - gaze.current.x) * 0.12;
      gaze.current.y += (pointer.current.y - gaze.current.y) * 0.12;
      apply(frameAttributes(getMixer().frame(t), t, gaze.current));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [paused, reducedMotion, apply, getMixer]);

  // Pointer tracking.
  useEffect(() => {
    if (!followPointer) {
      pointer.current = { x: 0, y: 0 };
      return;
    }
    const onMove = (event: PointerEvent) => {
      const box = svgRef.current?.getBoundingClientRect();
      if (!box) return;
      pointer.current = {
        x: clamp((event.clientX - (box.left + box.width / 2)) / (window.innerWidth / 2), -1, 1),
        y: clamp((event.clientY - (box.top + box.height / 2)) / (window.innerHeight / 2), -1, 1),
      };
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [followPointer]);

  const p = initial.parts;
  const dimension = typeof size === "number" ? `${size}px` : size;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
      role="img"
      aria-label={label}
      className={className}
      style={{ width: dimension, height: dimension, overflow: "visible", ...style }}
    >
      <defs>
        <radialGradient id={id("body")} cx="38%" cy="28%" r="85%">
          <stop offset="0" stopColor="#8777ff" />
          <stop offset=".45" stopColor="#4b3bf0" />
          <stop offset="1" stopColor="#2c25b0" />
        </radialGradient>
        <radialGradient id={id("highlight")}>
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("tip")} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#8fc3ff" />
        </radialGradient>
        <linearGradient id={id("fuse")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f7bff" />
          <stop offset=".5" stopColor="#5a48ee" />
          <stop offset="1" stopColor="#3d2fd0" />
        </linearGradient>
        <radialGradient id={id("dome")} cx="35%" cy="20%" r="90%">
          <stop offset="0" stopColor="#cfc4ff" />
          <stop offset=".5" stopColor="#9a87ff" />
          <stop offset="1" stopColor="#6c55f0" />
        </radialGradient>
        <radialGradient id={id("inner")} cx="50%" cy="65%" r="60%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#f1edff" />
          <stop offset="1" stopColor="#c9bcff" />
        </radialGradient>
        <linearGradient id={id("lip")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b77fb" />
          <stop offset="1" stopColor="#b6a8ff" />
        </linearGradient>
        <filter id={id("soft")}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={id("glow")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="1 0 0 0 .55  0 1 0 0 .5  0 0 1 0 .9  0 0 0 1.1 0"
            result="tint"
          />
          <feMerge>
            <feMergeNode in="tint" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={id("shadow-blur")}>
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id={id("clip")}>
          <path data-part="clip" {...p.clip} />
        </clipPath>
      </defs>

      <ellipse
        data-part="shadow"
        cx={C.x}
        cy={C.y + R + 22}
        rx={R * 0.85}
        ry={12}
        fill="#2a2470"
        filter={url("shadow-blur")}
        {...p.shadow}
      />
      <g data-part="decorBack" dangerouslySetInnerHTML={{ __html: initial.html.decorBack }} />

      <g data-part="rig" {...p.rig}>
        {/* Cap: an upside-down bowl floating over the body, glowing inside. Drawn behind the body so the body pokes into it. */}
        <g data-part="cap" {...p.cap}>
          <g data-part="fuse" {...p.fuse}>
            <path d="M0 -20 Q8 -50 28 -64" stroke={url("fuse")} strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d="M-2 -24 Q5 -50 25 -66" stroke="#d9d0ff" strokeOpacity={0.7} strokeWidth={2.6} fill="none" strokeLinecap="round" />
            <g data-part="sparks" dangerouslySetInnerHTML={{ __html: initial.html.sparks }} />
            <circle cx={30} cy={-68} r={24} fill="#bfe0ff" opacity={0.35} filter={url("soft")} />
            <circle data-part="tip" cx={30} cy={-68} r={16} fill={url("tip")} {...p.tip} />
          </g>
          <path d="M-47 0 C-47 -34 47 -34 47 0 A47 13 0 0 1 -47 0Z" fill={url("dome")} />
          <path d="M-47 0 C-47 -30 47 -30 47 0" fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={1.5} />
          <path d="M-36 -11 C-32 -19 -14 -23 4 -23" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.45} filter={url("soft")} />
          <path d="M30 -6 C38 -12 42 -18 42 -10" fill="none" stroke="#4a36d8" strokeWidth={6} strokeLinecap="round" opacity={0.25} filter={url("soft")} />
          <ellipse cx={0} cy={0} rx={44} ry={12} fill={url("inner")} />
          <path d="M-43 0 A44 12 0 0 1 43 0" fill="none" stroke="#b3a5ff" strokeWidth={3} opacity={0.7} />
          <path d="M-45 0 A45 13 0 0 1 45 0" fill="none" stroke={url("lip")} strokeWidth={4.5} />
        </g>

        <path data-part="body" fill={url("body")} {...p.body} />
        <ellipse cx={-38} cy={-70} rx={46} ry={26} fill={url("highlight")} transform="rotate(-30 -38 -70)" />

        <g clipPath={url("clip")}>
          <g data-part="face" filter={url("glow")} {...p.face}>
            <g data-part="cheeks" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" {...p.cheeks}>
              <path data-part="cheekLeft" d="M-11 0 H11" {...p.cheekLeft} />
              <path data-part="cheekRight" d="M-11 0 H11" {...p.cheekRight} />
            </g>
            <g data-part="eyeLeft" {...p.eyeLeft}>
              <rect data-part="eyeLeftCapsule" fill="#fff" {...p.eyeLeftCapsule} />
              <path data-part="eyeLeftCaret" fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" {...p.eyeLeftCaret} />
            </g>
            <g data-part="eyeRight" {...p.eyeRight}>
              <rect data-part="eyeRightCapsule" fill="#fff" {...p.eyeRightCapsule} />
              <path data-part="eyeRightCaret" fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" {...p.eyeRightCaret} />
            </g>
          </g>
        </g>
      </g>

      <g data-part="decorFront" dangerouslySetInnerHTML={{ __html: initial.html.decorFront }} />
    </svg>
  );
}
