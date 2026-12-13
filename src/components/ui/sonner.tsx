"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast:
            "!rounded-2xl !border-2 !border-foreground !bg-card !text-foreground !shadow-sticker !font-bold !font-sans",
          success: "!bg-success",
          error: "!bg-destructive !text-white",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
