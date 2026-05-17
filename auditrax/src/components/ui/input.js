import { forwardRef } from "react";

import { cn } from "@/lib/cn";

export const Input = forwardRef(function Input(
  { className, type = "text", ...props },
  ref
) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 text-sm text-[var(--color-foreground)] shadow-sm backdrop-blur-xl placeholder:text-[var(--color-muted)]/80 transition-colors focus:border-[var(--color-accent)] focus:bg-white/82 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20",
        className
      )}
      {...props}
    />
  );
});

Input.displayName = "Input";


