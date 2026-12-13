import * as React from "react";

import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-xl border-2 border-input bg-card px-4 text-base font-bold text-foreground placeholder:font-semibold placeholder:text-muted-foreground/70 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:bg-destructive/5";

function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(fieldBase, "h-12", className)} {...props} />;
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(fieldBase, "min-h-24 resize-y py-3", className)} {...props} />;
}

/** Native <select> with the same look as Input. Native keeps mobile pickers and a11y for free. */
function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select data-slot="select" className={cn(fieldBase, "h-12 cursor-pointer", className)} {...props}>
      {children}
    </select>
  );
}

export { Input, Textarea, Select };
