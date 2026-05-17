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
        "rounded-[24px] border border-[rgba(186,215,247,0.14)] bg-[linear-gradient(135deg,rgba(15,23,42,0.54),rgba(6,17,31,0.42))] px-7 py-8 text-white shadow-[0_24px_70px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.08),inset_0_24px_48px_rgba(168,216,245,0.035)] backdrop-blur-[24px] md:rounded-[28px] md:px-14 md:py-12",
        className
      )}
    >
      {children}
    </section>
  );
}

