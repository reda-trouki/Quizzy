import { cn } from "@/lib/utils";

export type BloopMood = "happy" | "cheer" | "oops" | "confused" | "waiting";

/** Quizzy's mascot. Decorative by default; pass `title` to expose it to assistive tech. */
export function Bloop({ mood = "happy", className, title }: { mood?: BloopMood; className?: string; title?: string }) {
  const ink = "stroke-foreground";
  return (
    <svg
      viewBox="0 0 120 128"
      className={cn("h-auto w-28 overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* antenna */}
      <path d="M60 30 C60 20 64 14 68 10" className={cn("fill-none", ink)} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M70 0 l3.2 6.6 7.2 1 -5.2 5.1 1.2 7.2 -6.4 -3.4 -6.4 3.4 1.2 -7.2 -5.2 -5.1 7.2 -1z"
        className={cn("fill-accent", ink)}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* body */}
      <path
        d="M60 28 C94 28 112 52 110 82 C108 108 88 124 60 124 C32 124 12 108 10 82 C8 52 26 28 60 28Z"
        className={cn("fill-secondary", ink)}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse cx="34" cy="86" rx="8" ry="5" className="fill-accent/60" />
      <ellipse cx="86" cy="86" rx="8" ry="5" className="fill-accent/60" />
      {/* eyes */}
      {mood === "cheer" ? (
        <g className={cn("fill-none", ink)} strokeWidth="3.5" strokeLinecap="round">
          <path d="M34 70 q8 -10 16 0" />
          <path d="M70 70 q8 -10 16 0" />
        </g>
      ) : mood === "oops" ? (
        <g className={cn("fill-none", ink)} strokeWidth="3.5" strokeLinecap="round">
          <path d="M34 64 l14 12 M48 64 l-14 12" />
          <path d="M72 64 l14 12 M86 64 l-14 12" />
        </g>
      ) : (
        <g className="fill-foreground">
          <circle cx="42" cy="70" r={mood === "waiting" ? 5 : 6.5} />
          <circle cx="78" cy="70" r={mood === "waiting" ? 5 : 6.5} />
          <circle cx="44" cy="68" r="2" className="fill-card" />
          <circle cx="80" cy="68" r="2" className="fill-card" />
        </g>
      )}
      {/* mouth */}
      <g className={cn("fill-none", ink)} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        {mood === "happy" && <path d="M46 92 q14 14 28 0" />}
        {mood === "cheer" && <path d="M44 90 q16 22 32 0z" className="fill-card" />}
        {mood === "oops" && <path d="M48 102 q12 -12 24 0" />}
        {mood === "confused" && <path d="M46 98 q7 -6 14 0 t14 0" />}
        {mood === "waiting" && <path d="M50 98 h20" />}
      </g>
    </svg>
  );
}
