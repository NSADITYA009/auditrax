import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type PageActionBarProps = {
  leftActions?: ReactNode;
  rightActions?: ReactNode;
  className?: string;
};

export function PageActionBar({ leftActions, rightActions, className }: PageActionBarProps) {
  if (!leftActions && !rightActions) return null;

  return (
    <section
      className={cn(
        "app-action-bar mb-5 rounded-[18px] border border-[rgba(148,163,184,0.26)] bg-[rgba(255,255,255,0.80)] px-4 py-3.5 shadow-[0_12px_28px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.72)] backdrop-blur-[18px]",
        className
      )}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">{leftActions}</div>
        <div className="flex flex-wrap items-center gap-2">{rightActions}</div>
      </div>
    </section>
  );
}
