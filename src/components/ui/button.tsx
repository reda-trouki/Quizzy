import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-foreground font-display font-semibold",
    "shadow-sticker transition-[transform,box-shadow] duration-150 motion-reduce:transition-none",
    "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-sticker-lg",
    "active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        accent: "bg-accent text-accent-foreground",
        success: "bg-success text-success-foreground",
        outline: "bg-card text-card-foreground",
        ink: "bg-foreground text-background shadow-[4px_4px_0_0_var(--accent)] hover:shadow-[6px_6px_0_0_var(--accent)]",
        destructive: "bg-destructive text-white",
        ghost:
          "border-transparent bg-transparent shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-muted hover:shadow-none active:translate-x-0 active:translate-y-0",
      },
      size: {
        default: "h-12 px-6 text-lg",
        sm: "h-10 px-4 text-base",
        lg: "h-14 px-8 text-xl",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (for example a Next.js Link) with button styles. */
    asChild?: boolean;
  };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
