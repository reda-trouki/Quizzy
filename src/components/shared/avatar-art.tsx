"use client";

import { useEffect, useRef } from "react";

import { avatarSpec, type AvatarSpec } from "@/lib/avatar";

const INK = "#17142B";

/* One shared pointer listener for every avatar on the page, throttled to animation frames. */
type Listener = (x: number, y: number) => void;
const listeners = new Set<Listener>();
let frame = 0;
let last = { x: 0, y: 0 };

function onPointerMove(e: PointerEvent) {
  last = { x: e.clientX, y: e.clientY };
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    listeners.forEach((fn) => fn(last.x, last.y));
  });
}

function subscribePointer(fn: Listener) {
  if (listeners.size === 0) window.addEventListener("pointermove", onPointerMove, { passive: true });
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0) window.removeEventListener("pointermove", onPointerMove);
  };
}

export type AvatarOverride = Partial<Pick<AvatarSpec, "eyes" | "mouth">>;

type Props = {
  seed: string;
  className?: string;
  /** Force the eyes shut (for example while typing a password). */
  eyesClosed?: boolean;
  override?: AvatarOverride;
  /** Pupils follow the pointer. Disabled automatically for reduced motion. */
  track?: boolean;
};

export function AvatarArt({ seed, className, eyesClosed = false, override, track = true }: Props) {
  const spec = { ...avatarSpec(seed), ...override };
  const svgRef = useRef<SVGSVGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return subscribePointer((x, y) => {
      const svg = svgRef.current;
      const pupils = pupilsRef.current;
      if (!svg || !pupils) return;
      const rect = svg.getBoundingClientRect();
      const dx = x - (rect.left + rect.width / 2);
      const dy = y - (rect.top + rect.height * 0.55);
      const dist = Math.hypot(dx, dy) || 1;
      const strength = Math.min(1, dist / 160) * 3.5;
      pupils.style.transform = `translate(${(dx / dist) * strength}px, ${(dy / dist) * strength}px)`;
    });
  }, [track]);

  const closed = eyesClosed || spec.eyes === "happy";
  const arc = { fill: "none", stroke: INK, strokeWidth: 3.5, strokeLinecap: "round" as const };

  return (
    <svg ref={svgRef} viewBox="0 -6 120 134" className={className} aria-hidden="true" focusable="false" overflow="visible">
      {/* behind-body accessories */}
      {spec.accessory === "headphones" && (
        <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <path d="M16 74 C10 30 110 30 104 74" fill="none" strokeWidth="5" />
          <rect x="4" y="66" width="16" height="28" rx="7" fill="#FF5C7A" />
          <rect x="100" y="66" width="16" height="28" rx="7" fill="#FF5C7A" />
        </g>
      )}

      {/* body */}
      <path
        d="M60 28 C94 28 112 52 110 82 C108 108 88 124 60 124 C32 124 12 108 10 82 C8 52 26 28 60 28Z"
        fill={spec.color}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse cx="32" cy="88" rx="8" ry="5" fill="#FF5C7A" opacity="0.45" />
      <ellipse cx="88" cy="88" rx="8" ry="5" fill="#FF5C7A" opacity="0.45" />

      {/* eyes */}
      {closed ? (
        <g {...arc}>
          <path d="M33 72 q9 -11 18 0" />
          <path d="M69 72 q9 -11 18 0" />
        </g>
      ) : spec.eyes === "sleepy" ? (
        <g {...arc}>
          <path d="M33 70 h18" />
          <path d="M69 70 h18" />
        </g>
      ) : (
        <>
          {spec.eyes === "big" && (
            <g fill="#fff" stroke={INK} strokeWidth="3">
              <circle cx="42" cy="70" r="12" />
              <circle cx="78" cy="70" r="12" />
            </g>
          )}
          <g ref={pupilsRef} style={{ transition: "transform 80ms linear" }} fill={INK}>
            <circle cx="42" cy="70" r={spec.eyes === "big" ? 6 : 6.5} />
            {spec.eyes === "wink" ? <path d="M70 72 q8 -10 16 0" {...arc} /> : <circle cx="78" cy="70" r={spec.eyes === "big" ? 6 : 6.5} />}
            <circle cx="44" cy="68" r="2" fill="#fff" />
            {spec.eyes !== "wink" && <circle cx="80" cy="68" r="2" fill="#fff" />}
          </g>
        </>
      )}

      {/* mouth */}
      <g {...arc} strokeLinejoin="round">
        {spec.mouth === "smile" && <path d="M46 94 q14 14 28 0" />}
        {spec.mouth === "grin" && <path d="M44 92 q16 22 32 0z" fill="#fff" />}
        {spec.mouth === "open" && <path d="M50 94 q10 18 20 0z" fill={INK} />}
        {spec.mouth === "smirk" && <path d="M48 98 q12 6 24 -6" />}
        {spec.mouth === "tongue" && (
          <>
            <path d="M46 94 q14 12 28 0" />
            <path d="M54 100 q6 14 12 0z" fill="#FF5C7A" />
          </>
        )}
        {spec.mouth === "ooh" && <ellipse cx="60" cy="100" rx="6" ry="7" fill={INK} />}
      </g>

      {/* front accessories */}
      {spec.accessory === "star" && (
        <g stroke={INK} strokeLinejoin="round" strokeLinecap="round">
          <path d="M60 30 C60 20 64 14 68 10" fill="none" strokeWidth="3" />
          <path d="M70 -4 l3.2 6.6 7.2 1 -5.2 5.1 1.2 7.2 -6.4 -3.4 -6.4 3.4 1.2 -7.2 -5.2 -5.1 7.2 -1z" fill="#FF5C7A" strokeWidth="2.5" />
        </g>
      )}
      {spec.accessory === "sprout" && (
        <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M60 30 V16" fill="none" strokeWidth="3" />
          <path d="M60 18 C46 18 44 6 44 6 C58 4 60 14 60 18Z" fill="#2EE6A6" />
          <path d="M60 18 C74 18 76 6 76 6 C62 4 60 14 60 18Z" fill="#2EE6A6" />
        </g>
      )}
      {spec.accessory === "bow" && (
        <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" fill="#FF5C7A">
          <path d="M60 34 L42 22 L42 44Z" />
          <path d="M60 34 L78 22 L78 44Z" />
          <circle cx="60" cy="34" r="6" fill="#FFD23F" />
        </g>
      )}
      {spec.accessory === "party" && (
        <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <path d="M60 -4 L44 34 H76Z" fill="#3D5AFE" />
          <path d="M52 16 h16 M48 26 h24" stroke="#FFD23F" fill="none" />
          <circle cx="60" cy="-4" r="5" fill="#FFD23F" strokeWidth="2.5" />
        </g>
      )}
      {spec.accessory === "glasses" && (
        <g fill="rgba(255,255,255,.35)" stroke={INK} strokeWidth="3">
          <circle cx="42" cy="70" r="14" />
          <circle cx="78" cy="70" r="14" />
          <path d="M56 70 h8" fill="none" />
        </g>
      )}
    </svg>
  );
}
