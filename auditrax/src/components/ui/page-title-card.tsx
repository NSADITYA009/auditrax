import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type PageTitleCardProps = {
  backHref?: string;
  title: string;
  subtitle: string;
  rightSlot?: ReactNode;
  className?: string;
  variant?: "light" | "dark";
};

export function PageTitleCard({
  backHref = "/app/dashboard",
  title,
  subtitle,
  rightSlot,
  className,
  variant = "light",
}: PageTitleCardProps) {
  const isDark = variant === "dark";

  return (
    <section
      className={cn(
        isDark
          ? "mb-5 rounded-[24px] border border-[rgba(147,197,253,0.24)] bg-[linear-gradient(135deg,#06111F,#0B1B35)] px-6 py-6 text-white shadow-[0_18px_42px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[24px] md:px-8"
          : "mb-5 rounded-[24px] border border-[rgba(148,163,184,0.28)] bg-[rgba(255,255,255,0.72)] px-6 py-6 shadow-[0_14px_34px_rgba(15,23,42,0.08)] backdrop-blur-[22px] md:px-8",
        className
      )}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <Link
            href={backHref}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm transition",
              isDark
                ? "border border-[rgba(148,163,184,0.24)] bg-[rgba(255,255,255,0.08)] text-[#E2E8F0] hover:bg-[rgba(255,255,255,0.14)] hover:text-white"
                : "border border-[rgba(148,163,184,0.25)] bg-[rgba(255,255,255,0.65)] text-[#0F172A] hover:bg-white"
            )}
          >
            <span aria-hidden="true">{"<-"}</span>
            Back
          </Link>
          <h1 className={cn("mt-4 text-4xl font-bold tracking-[-0.04em] md:text-[42px]", isDark ? "text-white" : "text-[#0F172A]")}>
            {title}
          </h1>
          <p className={cn("mt-2 max-w-3xl text-[15px] leading-6 md:text-base", isDark ? "text-[#CBD5E1]" : "text-[#64748B]")}>
            {subtitle}
          </p>
        </div>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
    </section>
  );
}
