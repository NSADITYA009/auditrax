import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type PageTitleCardProps = {
  backHref?: string;
  icon?: ReactNode;
  title: string;
  subtitle: string;
  rightSlot?: ReactNode;
  className?: string;
};

export function PageTitleCard({
  backHref = "/app/dashboard",
  icon,
  title,
  subtitle,
  rightSlot,
  className,
}: PageTitleCardProps) {
  return (
    <section
      className={cn(
        "mb-5 rounded-[24px] border border-[rgba(186,215,247,0.14)] bg-[linear-gradient(135deg,rgba(5,6,15,0.98),rgba(6,17,31,0.96),rgba(11,27,53,0.90))] px-6 py-7 text-white shadow-[inset_0_1px_1px_rgba(216,236,248,0.16),inset_0_24px_48px_rgba(168,216,245,0.05),0_18px_42px_rgba(15,23,42,0.18)] backdrop-blur-[24px] md:px-9 md:py-8",
        className
      )}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          {/* <Link
            href={backHref}
            className="inline-flex h-[34px] items-center gap-2 rounded-full border border-[rgba(186,215,247,0.16)] bg-[rgba(255,255,255,0.06)] px-3.5 text-xs font-semibold text-[#D8ECF8] transition hover:bg-[rgba(255,255,255,0.11)] hover:text-white"
          >
            <span aria-hidden="true">←</span>
            Back
          </Link> */}

          <div className="mt-5 flex items-start gap-4">
            {icon ? (
              <span className="grid size-14 shrink-0 place-items-center rounded-[16px] border border-[rgba(96,165,250,0.26)] bg-[rgba(37,99,235,0.2)] text-[#93C5FD]">
                {icon}
              </span>
            ) : null}

            <div className="min-w-0">
              <h1 className="text-4xl font-[750] leading-[1.05] tracking-[-0.045em] text-white md:text-[46px]">
                {title}
              </h1>
              <p className="mt-2 max-w-3xl text-[15px] leading-[1.5] text-[#CBD5E1] md:text-[16px]">
                {subtitle}
              </p>
            </div>
          </div>
        </div>

        {rightSlot ? <div className="w-full lg:w-auto">{rightSlot}</div> : null}
      </div>
    </section>
  );
}
