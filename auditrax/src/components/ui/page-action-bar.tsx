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
        "mb-5 rounded-[18px] border border-[rgba(148,163,184,0.28)] bg-[rgba(255,255,255,0.78)] px-4 py-3 shadow-[0_10px_24px_rgba(15,23,42,0.06)] backdrop-blur-[18px]",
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
