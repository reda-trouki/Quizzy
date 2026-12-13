"use client";

import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> & {
  /** Tailwind classes for the filled part. Defaults to the striped primary bar. */
  indicatorClassName?: string;
};

function Progress({ className, indicatorClassName, value, ...props }: ProgressProps) {
  const percent = Math.min(100, Math.max(0, value ?? 0));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={percent}
      className={cn("relative h-5 w-full overflow-hidden rounded-full border-2 border-foreground bg-card", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn("h-full border-r-2 border-foreground bg-stripes transition-[width] duration-500", indicatorClassName)}
        style={{ width: `${percent}%`, borderRightWidth: percent === 0 || percent === 100 ? 0 : undefined }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
