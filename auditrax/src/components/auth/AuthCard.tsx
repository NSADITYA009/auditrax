import React, { type ReactNode } from "react";

import { cn } from "@/lib/cn";

type AuthCardProps = {
  children: ReactNode;
  className?: string;
};

export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <section
      className={cn(
        "rounded-[24px] border border-[rgba(148,163,184,0.28)] bg-[rgba(255,255,255,0.72)] px-7 py-8 shadow-[0_24px_70px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-[24px] md:rounded-[32px] md:px-14 md:py-12",
        className
      )}
    >
      {children}
    </section>
  );
}

